// Said on the window by Slide show in an album's view switcher: open its
// slide show (Slideshow.jsx), which its page does (Items.jsx).
// { detail: { id } }
export const PLAY_ALBUM = 'anahita:album-play';

export const playAlbum = (id) => {
  window.dispatchEvent(new CustomEvent(PLAY_ALBUM, { detail: { id } }));
};

// Whether an album has a slide show to play: more than one picture the
// viewer may see.
export const canPlay = (count) => {
  return Boolean(count && count > 1);
};
