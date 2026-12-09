import {
  createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef,
} from 'react';

// Going from one post to another in the lightbox moves as going from one
// photo of a post to the next does (the user, 2026-12-09): the post on show
// slides away and fades toward the side it is left by, and the next comes
// in from the other side, together about the pace of the browser's smooth
// scroll, which moves the photos. The browser's own animation, and nothing
// for whoever asks their system for less motion.
export const LEAVE_MS = 160;
export const ENTER_MS = 260;
const GLIDE_PX = 64;

const still = () => {
  return typeof window === 'undefined' || !window.matchMedia ||
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
};

// What is on show and moves when a post is left: each part registers how it
// leaves. The stepper holds it (useStepLeaving), the parts join it.
export const StepGlide = createContext(null);

// For the stepper: `leave(direction, step)` lets every part slide away,
// then steps; a second step asked for meanwhile is let go.
export const useStepLeaving = () => {
  const parts = useRef(new Set());
  const busy = useRef(false);
  const leave = useCallback((direction, step) => {
    if (busy.current) {
      return;
    }
    const going = [...parts.current]
      .map((part) => { return part(direction); })
      .filter(Boolean);
    if (going.length === 0) {
      step();
      return;
    }
    busy.current = true;
    Promise.all(going.map((animation) => {
      return animation.finished.catch(() => {});
    })).then(() => {
      busy.current = false;
      step();
    });
  }, []);
  return useMemo(() => { return { parts, leave }; }, [leave]);
};

// For a part of the lightbox: it leaves when told, and comes in from the
// side it is on when the post changes. `fade` alone, for what is not to
// move, as the words under a picture.
const useStepGlide = (ref, id, index, { fade = false } = {}) => {
  const glide = useContext(StepGlide);
  const last = useRef({ id, index });
  const leaving = useRef(null);

  useEffect(() => {
    if (!glide) {
      return undefined;
    }
    const part = (direction) => {
      const element = ref.current;
      if (!element || typeof element.animate !== 'function' || still()) {
        return null;
      }
      const to = direction > 0 ? -GLIDE_PX : GLIDE_PX;
      leaving.current = element.animate([
        { opacity: 1, transform: 'none' },
        { opacity: 0, transform: fade ? 'none' : `translateX(${to}px)` },
      ], { duration: LEAVE_MS, easing: 'cubic-bezier(0.4, 0, 1, 1)', fill: 'forwards' });
      return leaving.current;
    };
    glide.parts.current.add(part);
    return () => {
      glide.parts.current.delete(part);
    };
  }, [glide, fade]);

  useLayoutEffect(() => {
    const was = last.current;
    last.current = { id, index };
    const element = ref.current;
    if (was.id === id) {
      return;
    }
    // What held it hidden as it left goes, now that another post is here.
    if (leaving.current) {
      leaving.current.cancel();
      leaving.current = null;
    }
    if (!element || typeof element.animate !== 'function' || still()) {
      return;
    }
    const from = index < was.index ? -GLIDE_PX : GLIDE_PX;
    element.animate([
      { opacity: 0, transform: fade ? 'none' : `translateX(${from}px)` },
      { opacity: 1, transform: 'none' },
    ], { duration: ENTER_MS, easing: 'cubic-bezier(0, 0, 0.2, 1)' });
  }, [id]);
};

export default useStepGlide;
