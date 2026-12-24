import { useEffect, useState } from 'react';

// A sheet over the light box (the replies, a playlist's Up next), open or
// not, with a step in the history of its own: the back gesture closes it
// first, then the lightbox. `postId` closes it when another post is
// stepped to, for replies that are not that post's; none keeps it open.
const useSheet = (postId = null) => {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (!isOpen) return undefined;
    window.history.pushState({ ...(window.history.state || {}), sheet: true }, '');
    let popped = false;
    const onPop = () => {
      if (window.history.state && window.history.state.sheet) return;
      popped = true;
      setIsOpen(false);
    };
    window.addEventListener('popstate', onPop);
    return () => {
      window.removeEventListener('popstate', onPop);
      if (!popped && window.history.state && window.history.state.sheet) window.history.back();
    };
  }, [isOpen]);

  // Another post stepped to: its replies are not these.
  useEffect(() => {
    if (postId !== null) setIsOpen(false);
  }, [postId]);

  return [isOpen, setIsOpen];
};

export default useSheet;
