/* global globalThis */
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';

import NewPosts, { SHOWN_FOR } from '../NewPosts';

describe('NewPosts', () => {
  let box;
  let root;

  const draw = (count) => {
    act(() => { root.render(<NewPosts count={count} onShow={vi.fn()} />); });
  };
  const button = () => { return box.querySelector('button'); };
  const wait = (ms) => { act(() => { vi.advanceTimersByTime(ms); }); };
  // Its time, then its slide out, which starts only once it is told to go.
  const gone = () => { wait(SHOWN_FOR); wait(1000); };

  beforeEach(() => {
    vi.useFakeTimers();
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
    box = document.createElement('div');
    document.body.appendChild(box);
    root = createRoot(box);
  });

  afterEach(() => {
    act(() => { root.unmount(); });
    box.remove();
    vi.useRealTimers();
  });

  it('draws nothing when nothing waits', () => {
    draw(0);
    expect(button()).toBeNull();
  });

  // THE RULE THIS GUARDS: it goes by itself after a few seconds, so that
  // it does not sit over the posts being read (the user, 2026-12-14).
  it('slides away after a few seconds', () => {
    draw(3);
    expect(button()).not.toBeNull();
    wait(SHOWN_FOR - 100);
    expect(button()).not.toBeNull();
    wait(100);
    wait(1000);
    expect(button()).toBeNull();
  });

  it('comes back for more posts, not for the same ones', () => {
    draw(3);
    gone();
    draw(3);
    expect(button()).toBeNull();
    draw(5);
    expect(button().textContent).toContain('5');
    gone();
    expect(button()).toBeNull();
  });

  it('starts again once the posts were shown', () => {
    draw(3);
    gone();
    draw(0);
    draw(2);
    expect(button()).not.toBeNull();
  });
});
