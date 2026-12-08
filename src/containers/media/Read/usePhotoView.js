import { useState } from 'react';

// How a post of several photos is shown on its own page (roadmap row 66;
// the user, 2026-12-07): in the carousel, as everywhere else, as a
// Masonry, each whole in its own shape, or as a Grid of squares. One
// choice for every photo post, kept in the viewer's browser; the carousel
// until they make one. Feeds keep the carousel.
export const CAROUSEL = 'carousel';
export const MASONRY = 'masonry';
export const GRID = 'grid';
// No Stacked: one under another, the whole width, a photo was too large
// to be seen whole on the screen (the user, 2026-12-07). Somebody who chose
// it is back in the carousel.
export const PHOTO_VIEWS = [CAROUSEL, MASONRY, GRID];

const KEY = 'photo.view';

const remembered = () => {
  try {
    const kept = window.localStorage.getItem(KEY);
    return PHOTO_VIEWS.includes(kept) ? kept : CAROUSEL;
  } catch (e) {
    return CAROUSEL;
  }
};

const usePhotoView = () => {
  const [view, setView] = useState(remembered);

  return {
    view,
    chooseView: (chosen) => {
      setView(chosen);
      try {
        window.localStorage.setItem(KEY, chosen);
      } catch (e) {
        // Not kept, and chosen again next time.
      }
    },
  };
};

export default usePhotoView;
