// A swipe across a list, to open the next tab or the one before it: Home's
// feeds on a mobile (the user, 2026-12-05). Only a quick, mostly sideways
// movement counts, and never one that something under the finger needs for
// itself.

// How far, how straight and how quick a swipe is, and how near the edges of
// the screen one may not begin: there, the phone's own Back is swiped.
export const SWIPE = {
  min: 64,
  ratio: 1.5,
  maxMs: 600,
  edge: 24,
};

// 1 for the next tab (the finger moved left), -1 for the one before (it
// moved right), 0 for no swipe. `start` and `end` are { x, y, t }; `width` is
// the screen's.
export const swipeDirection = (start, end, width) => {
  if (!start || !end) {
    return 0;
  }
  if (start.x < SWIPE.edge || start.x > width - SWIPE.edge) {
    return 0;
  }
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  if (Math.abs(dx) < SWIPE.min || Math.abs(dx) < SWIPE.ratio * Math.abs(dy)) {
    return 0;
  }
  if (end.t - start.t > SWIPE.maxMs) {
    return 0;
  }
  return dx < 0 ? 1 : -1;
};

const KEPT = 'input, textarea, select, video, audio, [contenteditable="true"], [role="slider"], [data-no-swipe]';

// Whether a touch that begins at `target` belongs to something under it:
// a field, a player, a slider, or anything that scrolls sideways itself (a
// row of photos, a row of tabs). Looked for up to `root`, the list.
export const keepsTheTouch = (target, root) => {
  let el = target;
  while (el && el !== root && el.nodeType === 1) {
    if (el.matches(KEPT)) {
      return true;
    }
    if (el.scrollWidth > el.clientWidth + 1) {
      const { overflowX } = window.getComputedStyle(el);
      if (overflowX === 'auto' || overflowX === 'scroll') {
        return true;
      }
    }
    el = el.parentElement;
  }
  return false;
};

// Listens on `element` itself, not through React, so that a touch in a
// dialog opened from the list (a photo, a menu), which React would pass up
// to it, is not taken for a swipe across the list.
export const listenForSwipes = (element, onSwipe) => {
  let start = null;
  const begin = (event) => {
    const touch = event.touches[0];
    start = event.touches.length === 1 && !keepsTheTouch(event.target, element) ?
      { x: touch.clientX, y: touch.clientY, t: Date.now() } :
      null;
  };
  const finish = (event) => {
    const touch = event.changedTouches[0];
    const direction = swipeDirection(
      start,
      touch && { x: touch.clientX, y: touch.clientY, t: Date.now() },
      window.innerWidth,
    );
    start = null;
    if (direction) {
      onSwipe(direction);
    }
  };
  const cancel = () => { start = null; };
  element.addEventListener('touchstart', begin, { passive: true });
  element.addEventListener('touchend', finish, { passive: true });
  element.addEventListener('touchcancel', cancel, { passive: true });
  return () => {
    element.removeEventListener('touchstart', begin);
    element.removeEventListener('touchend', finish);
    element.removeEventListener('touchcancel', cancel);
  };
};
