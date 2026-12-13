import { useEffect, useState } from 'react';

// The first of these addresses that loads, or '' until one does (or none
// does). A size the API lists is not necessarily a size it stored: a
// photo from before this platform may have no 'large' (the user,
// 2026-12-13), so a picture is given its sizes from the one wanted down,
// and each is tried in turn.
//
// Tried out of band, with an Image of its own, not by pointing the
// visible <img> at each: that blanks it once for each one missing, so a
// photo whose 'large' was never made would flicker before it appeared.
// The <img> is handed only an address that has loaded, and paints it from
// the cache, in one step. The light box (Stepper/Lightbox/usePortrait.js)
// and the slide show (components/PhotoSlideshow.jsx) both use it.
const useFirstLoaded = (urls) => {
  const [resolved, setResolved] = useState('');
  const key = urls.join('\n');

  useEffect(() => {
    let isCurrent = true;
    setResolved('');

    const attempt = (index) => {
      const candidate = urls[index];
      if (!isCurrent || !candidate) return;

      const probe = new window.Image();
      probe.onload = () => {
        if (isCurrent) setResolved(candidate);
      };
      probe.onerror = () => {
        attempt(index + 1);
      };
      probe.src = candidate;
    };

    attempt(0);

    return () => {
      isCurrent = false;
    };
  }, [key]);

  return resolved;
};

export default useFirstLoaded;
