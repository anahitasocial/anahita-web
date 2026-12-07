/* global globalThis */
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { vi } from 'vitest';

import useSlideshow, { SLIDE_MS } from '../useSlideshow';

describe('an album’s slide show', () => {
  let box;
  let root;
  let seen;

  // eslint-disable-next-line react/prop-types
  const Show = (props) => {
    seen = useSlideshow(props);
    return null;
  };

  const draw = (props) => {
    act(() => { root.render(<Show {...props} />); });
  };

  beforeEach(() => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
    vi.useFakeTimers();
    box = document.createElement('div');
    root = createRoot(box);
  });

  afterEach(() => {
    act(() => { root.unmount(); });
    vi.useRealTimers();
  });

  it('is not offered outside an album, nor with nothing to step to', () => {
    draw({ enabled: false, hasNext: true, handleNext: vi.fn() });
    expect(seen.canPlay).toBe(false);
    draw({ enabled: true, hasNext: false, handleNext: vi.fn() });
    expect(seen.canPlay).toBe(false);
  });

  it('steps on by itself once played, and not before', () => {
    const handleNext = vi.fn();
    draw({ enabled: true, hasNext: true, handleNext });
    expect(seen.canPlay).toBe(true);
    act(() => { vi.advanceTimersByTime(SLIDE_MS * 2); });
    expect(handleNext).not.toHaveBeenCalled();

    act(() => { seen.toggle(); });
    expect(seen.playing).toBe(true);
    act(() => { vi.advanceTimersByTime(SLIDE_MS); });
    expect(handleNext).toHaveBeenCalledTimes(1);
  });

  it('pauses when asked, stops at the last picture and while editing', () => {
    const handleNext = vi.fn();
    draw({ enabled: true, hasNext: true, handleNext });
    act(() => { seen.toggle(); });
    act(() => { seen.toggle(); });
    act(() => { vi.advanceTimersByTime(SLIDE_MS); });
    expect(handleNext).not.toHaveBeenCalled();

    act(() => { seen.toggle(); });
    draw({ enabled: true, hasNext: false, handleNext });
    expect(seen.playing).toBe(false);
    draw({ enabled: true, hasNext: true, handleNext });
    expect(seen.playing).toBe(false);

    act(() => { seen.toggle(); });
    draw({
      enabled: true, hasNext: true, handleNext, editing: true,
    });
    act(() => { vi.advanceTimersByTime(SLIDE_MS); });
    expect(handleNext).not.toHaveBeenCalled();
  });
});
