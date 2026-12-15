/* global globalThis */
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';

import api from '../../../../api';
import usePersonRefresh, { PERSON_READ_AGAIN, forgetAsked } from '../usePersonRefresh';
import personTabs from '../personTabs';

vi.mock('../../../../api', () => {
  return { default: { federation: { refreshPerson: vi.fn() } } };
});

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const fromMastodon = {
  id: 41,
  type: 'node.actor.activitypub-service.person.v1',
  uri: 'https://social.example/users/amos',
  alias: 'amos@social.example',
};
const fromBluesky = {
  id: 42,
  type: 'node.actor.atproto-service.person.v1',
  uri: 'at://did:plc:naomi',
  alias: 'naomi.bsky.social',
};
const here = { id: 43, type: 'node.actor.person', alias: 'moss' };

// What the hook gives, and how often it asked for the profile again.
const mount = (actor, options) => {
  const seen = { postsRead: [], profile: 0 };
  // eslint-disable-next-line react/prop-types
  const Probe = ({ who }) => {
    const postsRead = usePersonRefresh(who, {
      isAuthenticated: true,
      isAsked: true,
      onProfile: () => { seen.profile += 1; },
      ...options,
    });
    seen.postsRead.push(postsRead);
    return null;
  };
  const root = createRoot(document.createElement('div'));
  act(() => { root.render(<Probe who={actor} />); });
  return { seen, root, rerender: (who) => { act(() => { root.render(<Probe who={who} />); }); } };
};

const settle = async () => {
  await act(async () => { await Promise.resolve(); });
};

describe('usePersonRefresh', () => {
  beforeEach(() => {
    api.federation.refreshPerson.mockReset();
    forgetAsked();
  });

  it('reads their posts again when any of their latest was kept', async () => {
    api.federation.refreshPerson
      .mockResolvedValue({ data: { refreshed: true, kept: 3, done: true } });
    const { seen, root } = mount(fromMastodon);
    await settle();
    expect(api.federation.refreshPerson).toHaveBeenCalledWith(fromMastodon);
    expect(seen.profile).toBe(1);
    expect(seen.postsRead[seen.postsRead.length - 1]).toBe(1);
    act(() => { root.unmount(); });
  });

  it('asks of Bluesky too, and once each time the page is opened', async () => {
    api.federation.refreshPerson
      .mockResolvedValue({ data: { refreshed: false, kept: 0, done: true } });
    const { seen, rerender, root } = mount(fromBluesky);
    await settle();
    rerender({ ...fromBluesky });
    await settle();
    expect(api.federation.refreshPerson).toHaveBeenCalledTimes(1);
    expect(seen.profile).toBe(0);
    expect(seen.postsRead[seen.postsRead.length - 1]).toBe(0);
    act(() => { root.unmount(); });
  });

  it('gives a page drawn again what the first one asked', async () => {
    api.federation.refreshPerson
      .mockResolvedValue({ data: { refreshed: false, kept: 2, done: true } });
    const first = mount(fromMastodon);
    act(() => { first.root.unmount(); });
    const again = mount(fromMastodon);
    await settle();
    expect(api.federation.refreshPerson).toHaveBeenCalledTimes(1);
    expect(again.seen.postsRead[again.seen.postsRead.length - 1]).toBe(1);
    act(() => { again.root.unmount(); });
  });

  it('reads them once more when the reading goes on', async () => {
    vi.useFakeTimers();
    api.federation.refreshPerson
      .mockResolvedValue({ data: { refreshed: false, kept: 1, done: false } });
    const { seen, root } = mount(fromMastodon);
    await settle();
    expect(seen.postsRead[seen.postsRead.length - 1]).toBe(1);
    act(() => { vi.advanceTimersByTime(PERSON_READ_AGAIN); });
    expect(seen.postsRead[seen.postsRead.length - 1]).toBe(2);
    act(() => { root.unmount(); });
    vi.useRealTimers();
  });

  it('asks nothing for somebody here, or of a visitor', async () => {
    const { root } = mount(here);
    const visitor = mount(fromMastodon, { isAuthenticated: false });
    await settle();
    expect(api.federation.refreshPerson).not.toHaveBeenCalled();
    act(() => { root.unmount(); visitor.root.unmount(); });
  });
});

describe('personTabs', () => {
  it('gives somebody on another server their reposts, and nothing more', () => {
    expect(personTabs(fromMastodon, ['feed', 'photos'], true)).toEqual(['feed', 'reposts', 'photos']);
    expect(personTabs(fromBluesky, ['feed'])).toEqual(['feed', 'reposts']);
  });

  it('gives somebody here all their own', () => {
    expect(personTabs(here, ['feed'], true))
      .toEqual(['feed', 'reposts', 'feeds', 'replies', 'tagged', 'likes']);
    expect(personTabs(here, ['feed'])).toEqual(['feed', 'reposts', 'feeds', 'replies', 'tagged']);
  });

  it('leaves a group with its own', () => {
    const group = { id: 44, type: 'node.actor.activitypub-service.group.v1', uri: 'https://social.example/c/rocinante' };
    expect(personTabs(group, ['feed'])).toEqual(['feed']);
  });
});
