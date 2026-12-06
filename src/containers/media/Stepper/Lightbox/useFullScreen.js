import { useCallback, useEffect, useState } from 'react';

// The picture alone over the whole screen, on a desktop, by the browser's
// own full-screen mode (asked for by the user on 2026-12-06, row 197): the
// pane that holds it is what goes full screen, so the arrows and the zoom
// over it go too. Esc, the browser's own, comes back.
//
// `ref` is the pane's. Where the browser has no full-screen mode for an
// element (Safari on an iPhone), `canFullScreen` is false and there is no
// button: on a mobile the lightbox has the screen already.
const useFullScreen = (ref) => {
  const [isFullScreen, setIsFullScreen] = useState(false);
  const canFullScreen = typeof document !== 'undefined' &&
    Boolean(document.fullscreenEnabled);

  useEffect(() => {
    const onChange = () => {
      setIsFullScreen(Boolean(ref.current) && document.fullscreenElement === ref.current);
    };
    document.addEventListener('fullscreenchange', onChange);
    return () => {
      document.removeEventListener('fullscreenchange', onChange);
      // Closed while full screen: the screen is given back with it.
      if (ref.current && document.fullscreenElement === ref.current) {
        document.exitFullscreen().catch(() => {});
      }
    };
  }, [ref]);

  const toggleFullScreen = useCallback(() => {
    const pane = ref.current;
    if (!pane) return;
    if (document.fullscreenElement === pane) {
      document.exitFullscreen().catch(() => {});
      return;
    }
    if (pane.requestFullscreen) {
      pane.requestFullscreen().catch(() => {});
    }
  }, [ref]);

  return { canFullScreen, isFullScreen, toggleFullScreen };
};

// A tooltip over something full screen is drawn inside it, where it can be
// seen, and in the page otherwise: the browser shows nothing of the page
// outside the element that has the screen.
export const tooltipInFullScreen = {
  popper: {
    container: () => {
      return document.fullscreenElement || document.body;
    },
  },
};

export default useFullScreen;
