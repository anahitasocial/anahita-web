import { useCallback, useEffect, useRef } from 'react';

// The light box takes a step in the browser's history on a mobile, so that
// the back gesture closes it, as it closes a photo in any app, and leaves
// the page where it was. Closing it any other way takes that step back.
// One step for the whole light box, whatever its posts are laid out as, a
// picture over the screen or a post with none read as a card: taken by a
// part of it, the step came and went as it stepped from one to the other,
// and Close then went a page too far back (the user, 2026-12-14).
//
// The step is marked in the router's own state (`usr`), which the address
// carries on as it changes, stepping from post to post (useLightboxParam):
// marked beside it, the mark was gone at the first step.
const isOurs = (state) => {
  return Boolean(state && state.usr && state.usr.lightbox);
};

const useBackToClose = (onClose, enabled = true) => {
  const pushed = useRef(false);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    if (!enabled) return undefined;
    const state = window.history.state || {};
    window.history.pushState({ ...state, usr: { ...(state.usr || {}), lightbox: true } }, '');
    pushed.current = true;
    const onPop = () => {
      // Back from the replies over it (useSheet) lands here still.
      if (isOurs(window.history.state)) return;
      if (!pushed.current) return;
      pushed.current = false;
      closeRef.current();
    };
    window.addEventListener('popstate', onPop);
    return () => {
      window.removeEventListener('popstate', onPop);
      if (pushed.current) {
        pushed.current = false;
        window.history.back();
      }
    };
  }, [enabled]);

  return useCallback(() => {
    if (pushed.current) {
      window.history.back();
    } else {
      closeRef.current();
    }
  }, []);
};

export default useBackToClose;
