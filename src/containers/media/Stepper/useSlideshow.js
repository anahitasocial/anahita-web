import { useCallback, useEffect, useState } from 'react';

// How long each picture stays before the next, in a slide show.
export const SLIDE_MS = 4000;

// An album's slide show (roadmap row 66): Play steps to the next picture
// every few seconds, through each photo of a post and then the next post,
// and stops at the last, or when the viewer edits. Stepping by hand while
// it plays starts the wait again from that picture.
const useSlideshow = ({
  enabled,
  hasNext,
  handleNext,
  editing = false,
}) => {
  const [playing, setPlaying] = useState(false);
  const running = enabled && playing && hasNext && !editing;

  useEffect(() => {
    if (playing && (!hasNext || editing)) {
      setPlaying(false);
    }
  }, [playing, hasNext, editing]);

  useEffect(() => {
    if (!running) {
      return undefined;
    }
    const timer = window.setTimeout(handleNext, SLIDE_MS);
    return () => { window.clearTimeout(timer); };
  }, [running, handleNext]);

  const toggle = useCallback(() => {
    setPlaying((before) => { return !before; });
  }, []);

  return {
    // Offered where there is more than one picture to step to.
    canPlay: enabled && (hasNext || playing),
    playing: running,
    toggle,
  };
};

export default useSlideshow;
