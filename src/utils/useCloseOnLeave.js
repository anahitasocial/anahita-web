import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';

// Closes a dialog when the page under it changes: a link in it, to a
// profile or a post, is followed by the app's own router (LinkBehavior),
// and the page it leads to must not open with the dialog still over it,
// even where it is the same page with another address (one profile to
// another). A change of the query alone, as the light box's steps, is not
// leaving.
const useCloseOnLeave = (open, onClose) => {
  const { pathname } = useLocation();
  const was = useRef(pathname);
  useEffect(() => {
    if (pathname === was.current) {
      return;
    }
    was.current = pathname;
    if (open) {
      onClose();
    }
  }, [pathname]);
};

export default useCloseOnLeave;
