import { useSearchParams } from 'react-router-dom';

// A photo post's slide show, in the address: `?slideshow=3` while it shows
// the post's third photo, counted from 1. Who opens an address with one
// sees the slide show playing from that photo, as its sender did; opening,
// sliding on and closing it change the address without a step in the
// history, as the lightbox does (useLightboxParam.js; the user, 2026-12-12).
export const SLIDESHOW_PARAM = 'slideshow';

const useSlideshowParam = () => {
  const [params, setParams] = useSearchParams();
  const word = params.get(SLIDESHOW_PARAM);
  const isOpen = word !== null;
  // Counted from 1 in the address, from 0 here.
  const photo = Math.max((Number(word) || 1) - 1, 0);

  const put = (at) => {
    setParams((current) => {
      const next = new URLSearchParams(current);
      if (at === null) {
        next.delete(SLIDESHOW_PARAM);
      } else {
        next.set(SLIDESHOW_PARAM, String(at + 1));
      }
      return next;
    }, { replace: true });
  };

  return {
    isOpen,
    // Which photo it shows.
    photo,
    open: (at = 0) => { put(at); },
    // Says where it has slid to.
    step: (at) => { put(at); },
    close: () => { put(null); },
  };
};

export default useSlideshowParam;
