import { useEffect, useRef, useState } from 'react';
import { useDispatch } from 'react-redux';

import actions from '../../actions';
import apis from '../../api';
import i18n from '../../languages';
import photoCamera from '../../utils/photoCamera';
import { preparePhoto, PHOTO_TYPES } from '../../utils/preparePhoto';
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
// composer makes one (utils/preparePhoto, utils/photoCamera), uploaded for
// the album's profile, made a quiet photo post of its own there, with the
// album's audience, and put in the album at its end. A quiet post is in the
// profile's Photos tab and its album, in no feed, and nobody is told of it:
// the album is what people see.
export const putUp = (album, file) => {
  const { owner } = album;
  return preparePhoto(file).then((prepared) => {
    if (prepared === file) {
      return [prepared, ''];
    }
    return photoCamera.read(file).then((camera) => { return [prepared, camera]; });
  }).then(([prepared, camera]) => {
    return apis.photos.upload(owner, prepared, null, camera);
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

// The photos put up into an album from its page, one after another so that
// they go in in the order chosen; how far it has got, for the bar over the
// album; and what was done, said once at the end.
const useAlbumUpload = (album) => {
  const dispatch = useDispatch();
  const queue = useRef([]);
  const running = useRef(false);
  const [progress, setProgress] = useState({ done: 0, total: 0 });

  const run = () => {
    if (running.current) {
      return;
    }
    running.current = true;
    let added = 0;
    let failed = 0;
    let stopped = null;
    const next = () => {
      const file = queue.current.shift();
      if (!file || stopped) {
        failed += stopped ? queue.current.length : 0;
        queue.current = [];
        running.current = false;
        setProgress({ done: 0, total: 0 });
        announceItemsChanged(album.id);
        if (stopped) {
          dispatch(actions.app.alert.error(i18n.t(stopped)));
        } else if (failed > 0) {
          dispatch(actions.app.alert.error(i18n.t('albums:upload.some', { count: failed })));
        } else {
          dispatch(actions.app.alert.success(i18n.t('albums:upload.done', { count: added })));
        }
        return;
      }
      putUp(album, file).then(() => {
        added += 1;
        if (added % SHOW_EVERY === 0) {
          announceItemsChanged(album.id);
        }
      }).catch((error) => {
        if (stops(error)) {
          stopped = error.response.status === 429 ? 'albums:add.tooMany' : 'albums:add.full';
          failed += 1;
          return;
        }
        failed += 1;
      }).finally(() => {
        setProgress((before) => { return { ...before, done: before.done + 1 }; });
        next();
      });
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
      queue.current.push(...files);
      setProgress((before) => {
        return { done: before.done, total: before.total + files.length };
      });
      run();
    };
    window.addEventListener(ADD_PHOTOS, onAdd);
    return () => { window.removeEventListener(ADD_PHOTOS, onAdd); };
  }, [album.id]);

  return progress;
};

export default useAlbumUpload;
