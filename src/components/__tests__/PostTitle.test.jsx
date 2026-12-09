/* global globalThis, MouseEvent */
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { vi } from 'vitest';

import PostTitle from '../PostTitle';

describe('a post\'s title on a card', () => {
  let box;
  let root;

  beforeEach(() => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
    box = document.createElement('div');
    document.body.appendChild(box);
    root = createRoot(box);
  });

  afterEach(() => {
    act(() => { root.unmount(); });
    box.remove();
  });

  const click = (options = {}) => {
    const event = new MouseEvent('click', {
      bubbles: true, cancelable: true, button: 0, ...options,
    });
    act(() => { box.querySelector('a').dispatchEvent(event); });
    return event;
  };

  it('is a link to its page', () => {
    act(() => { root.render(<PostTitle href="/notes/1-tycho/">Tycho</PostTitle>); });
    expect(box.querySelector('a').getAttribute('href')).toBe('/notes/1-tycho/');
    expect(click().defaultPrevented).toBe(false);
  });

  it('opens the post in the light box when told to, and its page in a new tab with Ctrl or ⌘', () => {
    const onOpen = vi.fn();
    act(() => { root.render(<PostTitle href="/notes/1-tycho/" onOpen={onOpen}>Tycho</PostTitle>); });
    expect(click().defaultPrevented).toBe(true);
    expect(onOpen).toHaveBeenCalledTimes(1);

    expect(click({ metaKey: true }).defaultPrevented).toBe(false);
    expect(click({ ctrlKey: true }).defaultPrevented).toBe(false);
    expect(onOpen).toHaveBeenCalledTimes(1);
  });
});
