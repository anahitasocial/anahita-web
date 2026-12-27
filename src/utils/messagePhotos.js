// The photos of a message (roadmap row 250): where each size is, what
// shape it is, and how it is drawn in a bubble and the slide show.
//
// Plain functions, with nothing from React, so the rules can be tested on
// their own.

// The most a message holds (message-service, MaxPhotos).
export const MAX_PHOTOS = 4;

// The longest description of one (message-service, MaxPhotoDescription).
export const DESCRIPTION_MAX = 1500;

// The sizes kept, largest first, as a post's are.
const SIZES = ['original', 'xxlarge', 'xlarge', 'large', 'medium', 'small'];

// Where the API's own paths begin, in an address the server gives: a
// message's photo, or a reported one's copy.
const PATHS = ['/messages/chats/', '/abuse-reports/'];

const base = () => {
  return (process.env.REACT_APP_API_BASE_URL || '').replace(/\/+$/, '');
};

// An address the server gives, made one at the app's own API base. The
// server names its public address, which on a development stack is
// another site than the app, so the browser would not send the sign-in
// that opens a photo; at the base the app talks to, it does, everywhere.
const local = (address) => {
  if (!address) {
    return '';
  }
  const at = PATHS.reduce((found, path) => {
    const index = address.indexOf(path);
    return found < 0 || (index >= 0 && index < found) ? index : found;
  }, -1);
  return at < 0 ? address : `${base()}${address.slice(at)}`;
};

// The address of one size of a photo, or '' when it is not there. A photo
// still being sent shows the browser's own copy.
const urlOf = (photo, size = 'medium') => {
  if (!photo) {
    return '';
  }
  if (photo.previewUrl) {
    return photo.previewUrl;
  }
  return local(photo.urls && photo.urls[size]);
};

// Its sizes from the one wanted down, for the first that loads.
const urlsFrom = (photo, size = 'large') => {
  const from = Math.max(SIZES.indexOf(size), 0);
  return SIZES.slice(from).map((name) => {
    return urlOf(photo, name);
  }).filter((url, index, all) => {
    return url && all.indexOf(url) === index;
  });
};

// How wide it is for how high, kept between a tall 3 by 4 and a wide 2
// by 1, as a bubble draws one alone; square when that is not known.
const ratioOf = (photo) => {
  const width = Number(photo && photo.width);
  const height = Number(photo && photo.height);
  if (!(width > 0) || !(height > 0)) {
    return 1;
  }
  return Math.min(Math.max(width / height, 3 / 4), 2);
};

// Where each photo of a message sits in its grid of two columns: alone,
// as wide as the grid, at its own shape; of two, side by side; of three,
// the first across the top, the other two under it; of four, two by two.
// Each is { column, ratio }: how many columns it spans, and its shape.
const layoutOf = (count) => {
  if (count <= 1) {
    return [{ column: 2, ratio: null }];
  }
  return Array.from({ length: count }, (unused, index) => {
    if (count === 3 && index === 0) {
      return { column: 2, ratio: 2 };
    }
    return { column: 1, ratio: 1 };
  });
};

// The photos as the slide show takes them: each as large as there is, and
// what its sender said it shows.
const slidesOf = (photos, key = 'message') => {
  return (photos || []).map((photo, index) => {
    const srcs = urlsFrom(photo, 'large');
    return {
      key: `${key}-${photo.id || index}`,
      src: srcs[0] || '',
      srcs,
      alt: photo.description || '',
      title: '',
      description: (photo.description || '').trim(),
      date: '',
    };
  }).filter((slide) => { return slide.src; });
};

// The name a photo is saved under: its id, and what it is.
const fileNameOf = (photo, type = '') => {
  const extension = /png/.test(type) ? 'png' : 'jpg';
  return `photo-${(photo && photo.id) || 'message'}.${extension}`;
};

export default {
  MAX_PHOTOS,
  DESCRIPTION_MAX,
  local,
  urlOf,
  urlsFrom,
  ratioOf,
  layoutOf,
  slidesOf,
  fileNameOf,
};
