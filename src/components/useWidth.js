import { useEffect, useState } from 'react';

// How wide an element is, in pixels, as it changes: for what is drawn to
// its width, as a waveform's bars are. The ref is a function, so that an
// element shown later, as the line a voice note is recorded in, is
// measured too. 0 until it is measured, and where the browser cannot
// measure it.
const useWidth = () => {
  const [element, setElement] = useState(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    if (!element || typeof window.ResizeObserver === 'undefined') {
      setWidth(0);
      return undefined;
    }
    const observer = new window.ResizeObserver(([entry]) => {
      setWidth(Math.floor(entry.contentRect.width));
    });
    observer.observe(element);
    return () => { observer.disconnect(); };
  }, [element]);
  return [setElement, width];
};

export default useWidth;
