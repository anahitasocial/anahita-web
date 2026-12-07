import { useEffect, useRef, useState } from 'react';
import { useDispatch } from 'react-redux';
import { arrayMove } from '@dnd-kit/sortable';

import actions from '../../actions';
import apis from '../../api';
import i18n from '../../languages';
import photoCamera from '../../utils/photoCamera';
import { fitPhoto, PHOTO_TYPES } from '../../utils/preparePhoto';
import { announceItemsChanged } from './itemsChanged';

// Said on the window by Add photos in an album's header, and by a drop on
// its page: the files to put up into it. { detail: { id, files } }.
export const ADD_PHOTOS = 'anahita:album-add-photos';

export const addPhotos = (id, files) => {
  window.dispatchEvent(new CustomEvent(ADD_PHOTOS, { detail: { id, files } }));
};

// The files that are photos, of those picked or dropped, in their order.
export const photosOf = (files) => {
  return Array.from(files || []).filter((file) => {
    return PHOTO_TYPES.includes(file.type) || /\.(heic|heif)$/i.test(file.name || '');
  });
};

// How often the album is read again while photos go in: every few, and at
// the end, not after each one.
const SHOW_EVERY = 4;

// One photo put up into an album (roadmap row 66): made ready as the
// composer makes one (utils/preparePhoto, utils/photoCamera), made lighter
// still where it is too heavy to send (fitPhoto), uploaded for
// the album's profile, made a quiet photo post of its own there, with the
// album's audience, and put in the album at its end. A quiet post is in the
// profile's Photos tab and its album, in no feed, and nobody is told of it:
// the album is what people see. `onProgress` is told how far the upload
// has got, from 0 to 100.
export const putUp = (album, file, onProgress = null) => {
  const { owner } = album;
  return fitPhoto(file).then((prepared) => {
    if (prepared === file) {
      return [prepared, ''];
    }
    return photoCamera.read(file).then((camera) => { return [prepared, camera]; });
  }).then(([prepared, camera]) => {
    return apis.photos.upload(owner, prepared, onProgress, camera);
  }).then((uploaded) => {
    return apis.photos.add({
      title: '',
      content: '',
      access: album.access,
      quiet: true,
      uploads: [{ uploadId: uploaded.data.uploadId, altText: '' }],
    }, owner);
  })
    .then((made) => {
      return apis.albums.putItem(album.id, made.data.id);
    });
};

// Why one did not go in, where it stops the rest: the album is full, or
// too many were put in within the hour.
const stops = (error) => {
  const response = error && error.response;
  return Boolean(response && (response.status === 429 ||
    (response.data && response.data.error === 'collection_full')));
};

// Where each photo picked is: picked, its order still to be chosen;
// waiting its turn; going up; done; or failed.
export const PICKED = 'picked';
export const WAITING = 'waiting';
export const GOING = 'going';
export const DONE = 'done';
export const FAILED = 'failed';

// Why the server, or the browser before it, would not take a photo, where
// trying again would not change it: too large, of a kind it does not take,
// or not a picture it can read. Nothing for a failure worth trying again.
export const reasonOf = (error) => {
  const response = (error && error.response) || {};
  const code = (response.data && response.data.error) ||
    (response.status === 413 ? 'file_too_large' : '');
  return {
    file_too_large: 'tooLarge',
    file_unsupported: 'unsupported',
    file_unreadable: 'unreadable',
  }[code] || '';
};

// Those failed that may be tried again: not those refused for what they are.
export const retryable = (photos) => {
  return photos.filter((photo) => { return photo.state === FAILED && !photo.reason; });
};

// The photos in a new order, or as they were when nothing moved.
export const reorder = (photos, activeKey, overKey) => {
  const keys = photos.map((photo) => { return photo.key; });
  if (!overKey || activeKey === overKey || !keys.includes(overKey)) {
    return photos;
  }
  return arrayMove(photos, keys.indexOf(activeKey), keys.indexOf(overKey));
};

// How far the photos sent have got, all told: those done or failed of
// those sent, the ones still being ordered left out.
export const tallyOf = (photos) => {
  const sent = photos.filter((photo) => { return photo.state !== PICKED; });
  const over = sent.filter((photo) => { return photo.state === DONE || photo.state === FAILED; });
  return { done: over.length, total: sent.length };
};

// The upload's share of a photo's bar: the rest is the post being made
// and put in the album, after it.
const UPLOAD_SHARE = 0.9;

let made = 0;
const keyOf = () => {
  made += 1;
  return `album-photo-${made}`;
};

// A picture of the file, drawn by the browser before it is sent; none for
// one it cannot draw, as a HEIC in most.
const previewOf = (file) => {
  try {
    return window.URL.createObjectURL(file);
  } catch (e) {
    return '';
  }
};

const forget = (photos) => {
  photos.forEach((photo) => {
    if (photo.src) {
      try {
        window.URL.revokeObjectURL(photo.src);
      } catch (e) {
        // Gone with the page.
      }
    }
  });
};

// The photos put up into an album from its page (the user, 2026-12-07):
// picked or dropped, they open a dialog where they are put in order,
// taken out or added to; then sent one after another, so that they go in
// in that order, each with its own bar. The dialog may be closed while
// they go: the bar over the album shows how far they have got. What was
// done is said once at the end; the dialog closes itself when all went
// in, and stays with the ones that failed, to try them again.
const useAlbumUpload = (album) => {
  const dispatch = useDispatch();
  const photosRef = useRef([]);
  const [photos, setPhotos] = useState([]);
  const [open, setOpen] = useState(false);
  const openRef = useRef(false);
  const show = (value) => {
    openRef.current = value;
    setOpen(value);
  };
  const [running, setRunning] = useState(false);
  const runningRef = useRef(false);

  const change = (how) => {
    photosRef.current = how(photosRef.current);
    setPhotos(photosRef.current);
  };
  const patch = (key, values) => {
    change((list) => {
      return list.map((photo) => { return photo.key === key ? { ...photo, ...values } : photo; });
    });
  };
  const clear = () => {
    forget(photosRef.current);
    change(() => { return []; });
  };

  const finish = (added, stopped) => {
    if (stopped) {
      change((list) => {
        return list.map((photo) => {
          return photo.state === WAITING ? { ...photo, state: FAILED, percent: 0 } : photo;
        });
      });
    }
    runningRef.current = false;
    setRunning(false);
    announceItemsChanged(album.id);
    const failed = photosRef.current.filter((photo) => { return photo.state === FAILED; }).length;
    const again = retryable(photosRef.current).length;
    // Why it stopped is said always; a failure otherwise in the dialog,
    // where it is open, not twice.
    if (stopped) {
      dispatch(actions.app.alert.error(i18n.t(stopped)));
    } else if (failed > 0 && openRef.current) {
      return;
    } else if (again > 0) {
      dispatch(actions.app.alert.error(i18n.t('albums:upload.some', { count: again })));
    } else if (failed > 0) {
      dispatch(actions.app.alert.error(i18n.t('albums:upload.refused', { count: failed })));
    } else {
      dispatch(actions.app.alert.success(i18n.t('albums:upload.done', { count: added })));
    }
    if (failed === 0) {
      show(false);
      clear();
    }
  };

  const run = () => {
    if (runningRef.current) {
      return;
    }
    runningRef.current = true;
    setRunning(true);
    let added = 0;
    let stopped = null;
    const next = () => {
      const photo = photosRef.current.find((each) => { return each.state === WAITING; });
      if (!photo || stopped) {
        finish(added, stopped);
        return;
      }
      patch(photo.key, { state: GOING, percent: 0 });
      putUp(album, photo.file, (percent) => {
        patch(photo.key, { percent: Math.round(percent * UPLOAD_SHARE) });
      }).then(() => {
        added += 1;
        patch(photo.key, { state: DONE, percent: 100 });
        if (added % SHOW_EVERY === 0) {
          announceItemsChanged(album.id);
        }
      }).catch((error) => {
        if (stops(error)) {
          stopped = error.response.status === 429 ? 'albums:add.tooMany' : 'albums:add.full';
        }
        patch(photo.key, { state: FAILED, percent: 0, reason: reasonOf(error) });
      }).finally(next);
    };
    next();
  };

  useEffect(() => {
    const onAdd = (event) => {
      const { detail } = event;
      if (!detail || detail.id !== album.id) {
        return;
      }
      const files = photosOf(detail.files);
      if (files.length === 0) {
        return;
      }
      // While some go up, more picked wait their turn after them; else
      // they join those being put in order, after what is left of the
      // last time.
      const state = runningRef.current ? WAITING : PICKED;
      if (!runningRef.current) {
        const left = photosRef.current.filter((photo) => { return photo.state !== PICKED; });
        forget(left);
        change((list) => { return list.filter((photo) => { return photo.state === PICKED; }); });
      }
      change((list) => {
        return list.concat(files.map((file) => {
          return {
            key: keyOf(), file, src: previewOf(file), state, percent: 0,
          };
        }));
      });
      show(true);
    };
    window.addEventListener(ADD_PHOTOS, onAdd);
    return () => { window.removeEventListener(ADD_PHOTOS, onAdd); };
  }, [album.id]);

  useEffect(() => {
    return () => { forget(photosRef.current); };
  }, []);

  const ordering = !running && photos.every((photo) => { return photo.state === PICKED; });
  return {
    photos,
    open,
    running,
    // Still being put in order: nothing sent yet.
    ordering,
    progress: running ? tallyOf(photos) : { done: 0, total: 0 },
    failed: photos.filter((photo) => { return photo.state === FAILED; }).length,
    // Of those, the ones worth trying again.
    retryable: retryable(photos).length,
    move: (activeKey, overKey) => {
      change((list) => { return reorder(list, activeKey, overKey); });
    },
    remove: (key) => {
      forget(photosRef.current.filter((photo) => { return photo.key === key; }));
      change((list) => { return list.filter((photo) => { return photo.key !== key; }); });
    },
    // Upload: those picked, in their order.
    start: () => {
      change((list) => {
        return list.map((photo) => { return { ...photo, state: WAITING }; });
      });
      run();
    },
    // Try again: those that failed for a reason that may pass, in their
    // places; not those refused for what they are.
    retry: () => {
      change((list) => {
        return list.map((photo) => {
          return photo.state === FAILED && !photo.reason ?
            { ...photo, state: WAITING, percent: 0 } :
            photo;
        });
      });
      run();
    },
    // Cancel, or Close: those not sent are let go; those going keep going.
    close: () => {
      show(false);
      if (!runningRef.current) {
        clear();
      }
    },
  };
};

export default useAlbumUpload;
