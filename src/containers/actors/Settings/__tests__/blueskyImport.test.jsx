/* eslint-env jest */
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { vi } from 'vitest';

import i18n from '../../../../languages';
import {
  FOLLOWERS, FOLLOWS, ImportChoices, canImport, endedMessage, progressLine,
} from '../Bluesky';
import { anyRunning, endedBetween } from '../useImportProgress';

window.IS_REACT_ACT_ENVIRONMENT = true;

let container;
let root;

beforeEach(() => {
  container = document.createElement('div');
  document.body.appendChild(container);
  root = createRoot(container);
});

afterEach(() => {
  act(() => { root.unmount(); });
  container.remove();
});

const show = (props) => {
  const all = {
    isChannel: false,
    howMany: 25,
    onHowMany: vi.fn(),
    ...props,
  };
  act(() => { root.render(<ImportChoices {...all} />); });
  return all;
};

// Each import is its own button and its own dialog, which says what it
// brings and nothing of the other (the user, 2026-12-12).
describe('importing from Bluesky', () => {
  it('says how many followers come, and how', () => {
    show({ part: FOLLOWERS, preview: { followers: 626, following: 312, most: 1000 } });
    const text = container.textContent;
    expect(text).toContain(i18n.t('federation:bluesky.import.followers', { count: 626, formatted: '626' }));
    expect(text).toContain(i18n.t('federation:bluesky.import.followersWhat'));
    expect(text).not.toContain(i18n.t('federation:bluesky.import.followersMost', { count: 1000, formatted: (1000).toLocaleString(i18n.language) }));
    expect(text).not.toContain(i18n.t('federation:bluesky.import.following', { count: 312, formatted: '312' }));
  });

  it('says when only the latest of them come', () => {
    const most = { count: 1000, formatted: (1000).toLocaleString(i18n.language) };
    show({ part: FOLLOWERS, preview: { followers: 1000, more: true, counted: 36143942, most: 1000 } });
    const text = container.textContent;
    expect(text).toContain(i18n.t('federation:bluesky.import.followersMore', most));
    expect(text).toContain(i18n.t('federation:bluesky.import.followersMost', most));
    expect(text).not.toContain(i18n.t('federation:bluesky.import.followersCounted', { count: 36143942, formatted: (36143942).toLocaleString(i18n.language) }));
  });

  // Bluesky counts accounts it no longer lists: the number said is who
  // can come, with its count beside it (the user, 2026-12-12).
  it('says the active followers, and Bluesky\'s own count beside them', () => {
    show({ part: FOLLOWERS, preview: { followers: 315, counted: 626, most: 1000 } });
    const text = container.textContent;
    expect(text).toContain(i18n.t('federation:bluesky.import.followers', { count: 315, formatted: '315' }));
    expect(text).toContain(i18n.t('federation:bluesky.import.followersCounted', { count: 626, formatted: '626' }));
  });

  it('says a channel\'s followers are its own', () => {
    show({ part: FOLLOWERS, preview: { followers: 40 }, isChannel: true });
    expect(container.textContent).toContain(
      i18n.t('federation:bluesky.import.followersChannel', { count: 40, formatted: '40' }),
    );
  });

  it('offers how many of the accounts followed', () => {
    show({ part: FOLLOWS, preview: { followers: 626, following: 312, posts_of_each: 20 } });
    const text = container.textContent;
    expect(text).toContain(i18n.t('federation:bluesky.import.following', { count: 312, formatted: '312' }));
    expect(text).toContain(i18n.t('federation:bluesky.import.howMany'));
    expect(text).not.toContain(i18n.t('federation:bluesky.import.followersWhat'));
  });

  it('says so when there is nobody to bring', () => {
    show({ part: FOLLOWERS, preview: { followers: 0 } });
    expect(container.textContent).toBe(i18n.t('federation:bluesky.import.nothing'));
  });

  it('imports only when there is somebody', () => {
    expect(canImport(FOLLOWERS, null, 25)).toBe(false);
    expect(canImport(FOLLOWERS, { followers: 626 }, 0)).toBe(true);
    expect(canImport(FOLLOWERS, { followers: 0, following: 9 }, 9)).toBe(false);
    expect(canImport(FOLLOWS, { following: 312 }, 25)).toBe(true);
    expect(canImport(FOLLOWS, { following: 312 }, 0)).toBe(false);
    expect(canImport(FOLLOWS, { followers: 626, following: 0 }, 25)).toBe(false);
  });

  it('shows how far a run has got, and one that stopped early', () => {
    expect(progressLine(FOLLOWERS, null)).toBe(null);
    expect(progressLine(FOLLOWERS, { state: 'done', done: 626, total: 626 })).toBe(null);

    const going = progressLine(FOLLOWERS, { state: 'running', done: 312, total: 626 });
    expect(going.text).toBe(i18n.t('federation:bluesky.import.followersRunning', { done: '312', total: '626' }));
    expect(going.value).toBe(50);
    expect(going.stopped).toBe(false);

    // The count not known: a bar that moves, and no numbers.
    const unknown = progressLine(FOLLOWS, { state: 'running', done: 3, total: 0 });
    expect(unknown.value).toBe(null);
    expect(unknown.text).toBe(i18n.t('federation:bluesky.import.followsRunningStarted'));

    const stopped = progressLine(FOLLOWERS, { state: 'stopped', done: 312, total: 626 });
    expect(stopped.stopped).toBe(true);
    expect(stopped.text).toBe(i18n.t('federation:bluesky.import.stopped', { done: '312', total: '626' }));
  });

  it('says how many came when a run ends', () => {
    expect(endedMessage(FOLLOWERS, { added: 612 })).toBe(
      i18n.t('federation:bluesky.import.followersDone', { count: 612, formatted: (612).toLocaleString(i18n.language) }),
    );
    expect(endedMessage(FOLLOWERS, { added: 0 })).toBe(i18n.t('federation:bluesky.import.followersNone'));
    expect(endedMessage(FOLLOWS, { added: 0 })).toBe(i18n.t('federation:bluesky.import.followsNone'));
  });

  it('asks again only while a run goes, and tells of each that ended once', () => {
    const going = { followers: { state: 'running', done: 1, total: 2 }, follows: null };
    const ended = { followers: { state: 'done', done: 2, total: 2, added: 2 }, follows: null };
    expect(anyRunning(going)).toBe(true);
    expect(anyRunning(ended)).toBe(false);
    expect(anyRunning(null)).toBe(false);
    expect(endedBetween(going, ended)).toEqual([{ part: 'followers', progress: ended.followers }]);
    // Opening the page on one that ended earlier says nothing of it.
    expect(endedBetween(null, ended)).toEqual([]);
    expect(endedBetween(ended, ended)).toEqual([]);
  });
});
