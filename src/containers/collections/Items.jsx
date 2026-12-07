import React, { useEffect, useMemo, useState } from 'react';
import PropTypes from 'prop-types';
import { useSelector } from 'react-redux';

import Box from '@mui/material/Box';
import LinearProgress from '@mui/material/LinearProgress';
import Typography from '@mui/material/Typography';
import useMediaQuery from '@mui/material/useMediaQuery';

import apis from '../../api';
import i18n from '../../languages';
import tabIcon from '../actors/Read/tabIcons';
import EmptyList from '../../components/EmptyList';
import Masonry, { FixedColumns } from '../../components/BreakpointMasonry';
import MediaListItem from '../media/Browse/ListItem';
import MediumStepper from '../media/Stepper';
import Progress from '../../components/Progress';
import photoFiles from '../../utils/photoFiles';
import utils from '../../utils';
import { canAddPhotos } from './AddPhotos';
import AlbumPictures, { picturesIn } from './AlbumPictures';
import AddPhotosDialog from './AddPhotosDialog';
import useAlbumUpload, { addPhotos } from './useAlbumUpload';
import InCollection from './inCollection';
import { PLAY_ALBUM } from './playAlbum';
import Slideshow from './Slideshow';
import { ITEMS_CHANGED, announceItemsChanged, announceItemsCounted } from './itemsChanged';

// What the light box shows: a post with pictures or a video. A note or an
// article opens its own page, and is passed over in stepping.
export const viewable = (items) => {
  return (items || []).filter((item) => {
    return photoFiles.countOf(item) > 0 || Boolean(item.video) ||
      Boolean(utils.node.getPortraitURL(item));
  });
};

// The posts in a collection, in its order (roadmap row 66), each as its own
// card, in the masonry the other lists use. Each is shown only to somebody
// who could see it anyway: the server leaves the rest out. A collection
// holds at most 100, read in one page. An album's are its photos alone, in
// an image list, two columns at least.
const CollectionItems = ({ collection, columns = 3, square = false }) => {
  // Its kind's address and words: /collections, /albums.
  const ns = utils.node.getNamespace(collection);
  const isAlbum = ns === 'albums';
  const mobile = useMediaQuery((theme) => { return theme.breakpoints.down('sm'); });
  const viewer = useSelector((state) => { return state.session.viewer; });
  const [items, setItems] = useState(null);
  // Counted up when its posts change here, such as their order, to read
  // them again.
  const [changes, setChanges] = useState(0);

  useEffect(() => {
    const onChanged = (event) => {
      if (event.detail && event.detail.id === collection.id) {
        setChanges((n) => { return n + 1; });
      }
    };
    window.addEventListener(ITEMS_CHANGED, onChanged);
    return () => { window.removeEventListener(ITEMS_CHANGED, onChanged); };
  }, [collection.id]);

  useEffect(() => {
    let current = true;
    apis[ns].browseItems(collection.id).then((response) => {
      if (current) {
        const read = response.data.data || [];
        setItems(read);
        // An album counts its pictures, a post of four photos four, as
        // its tiles are; a collection its posts.
        announceItemsCounted(collection.id, isAlbum ? picturesIn(read) : read.length);
      }
    }).catch(() => {
      // Nothing to say where the collection itself is shown: its posts are
      // left out, as they would be with none.
      if (current) {
        setItems([]);
      }
    });
    return () => { current = false; };
  }, [ns, isAlbum, collection.id, collection.updatedAt, changes]);

  // Opened from a card's picture, the light box steps through the
  // collection's pictures and videos, in its order, whoever posted them.
  // Which post, and which of its pictures: an album's tiles are one to a
  // picture. { id, file }
  const [viewing, setViewing] = useState(null);
  const view = (id, file = 0) => { setViewing({ id, file }); };
  const Stepper = useMemo(() => { return MediumStepper(ns); }, [ns]);
  const given = useMemo(() => {
    const list = viewable(items);
    return {
      allIds: list.map((item) => { return item.id; }),
      byId: Object.fromEntries(list.map((item) => { return [item.id, item]; })),
    };
  }, [items]);

  // Slide show in an album's header: its pictures alone, over the whole
  // screen (Slideshow.jsx).
  const [showing, setShowing] = useState(false);
  useEffect(() => {
    const onPlay = (event) => {
      if (event.detail && event.detail.id === collection.id && given.allIds.length > 0) {
        setViewing(null);
        setShowing(true);
      }
    };
    window.addEventListener(PLAY_ALBUM, onPlay);
    return () => { window.removeEventListener(PLAY_ALBUM, onPlay); };
  }, [collection.id, given]);

  // A post taken out while the light box shows it closes the light box.
  useEffect(() => {
    if (viewing && !given.byId[viewing.id]) {
      setViewing(null);
    }
  }, [viewing, given]);

  // Photos put up into an album from its page: picked with the + in its
  // header, or dropped on it, by whoever may change it (useAlbumUpload).
  const upload = useAlbumUpload(collection);
  const { progress } = upload;
  const mayAdd = isAlbum && canAddPhotos(viewer, collection);
  const [over, setOver] = useState(false);
  const hasFiles = (event) => {
    return Array.from(event.dataTransfer.types || []).includes('Files');
  };
  const dropping = mayAdd ? {
    onDragOver: (event) => {
      if (hasFiles(event)) {
        event.preventDefault();
        setOver(true);
      }
    },
    onDragLeave: () => { setOver(false); },
    onDrop: (event) => {
      event.preventDefault();
      setOver(false);
      addPhotos(collection.id, event.dataTransfer.files);
    },
  } : {};
  const uploading = progress.total > 0 && (
    <Box sx={{ mb: 2 }} role="status">
      <LinearProgress
        variant="determinate"
        value={(progress.done / progress.total) * 100}
        aria-label={i18n.t('albums:upload.progress', progress)}
      />
      <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
        {i18n.t('albums:upload.progress', progress)}
      </Typography>
    </Box>
  );
  const dropArea = (body) => {
    return (
      <Box
        {...dropping}
        sx={over ? {
          outline: 2, outlineColor: 'primary.main', outlineOffset: 4, borderRadius: 1,
        } : undefined}
      >
        {upload.open && <AddPhotosDialog album={collection} upload={upload} />}
        {uploading}
        {body}
      </Box>
    );
  };

  if (!items) {
    return <Progress />;
  }

  if (items.length === 0) {
    return dropArea(
      <EmptyList icon={tabIcon(ns)} compact>
        {mayAdd ? i18n.t(`albums:upload.${mobile ? 'emptyMobile' : 'empty'}`) : i18n.t(`${ns}:items.empty`)}
      </EmptyList>,
    );
  }

  return dropArea(
    <InCollection.Provider value={collection}>
      <Box component="section" aria-label={collection.title || i18n.t(`${ns}:mTitle`)}>
        {viewing &&
          <Stepper
            mediumId={viewing.id}
            startFile={viewing.file}
            items={given}
            // Edit in its ⋮ saves the post through its own kind, then the
            // collection's posts are read again.
            onEdited={() => { announceItemsChanged(collection.id); }}
            open
            handleClose={() => { setViewing(null); }}
          />}
        {showing &&
          <Slideshow
            posts={given.allIds.map((id) => { return given.byId[id]; })}
            label={collection.title}
            onClose={() => { setShowing(false); }}
          />}
        {isAlbum ?
          <AlbumPictures
            items={given.allIds.map((id) => { return given.byId[id]; })}
            // A masonry has two columns at least; squares on a narrow
            // screen (one column) choose their own.
            columns={square ? columns : Math.max(columns, 2)}
            square={square}
            onView={view}
          /> :
          <FixedColumns count={columns}>
            <Masonry>
              {items.map((item) => {
                return (
                  <Box key={`collection-${collection.id}-item-${item.id}`} sx={{ mb: { xs: 0, sm: 2 } }}>
                    <MediaListItem
                      medium={item}
                      viewer={viewer}
                      handleView={(id) => { view(id); }}
                    />
                  </Box>
                );
              })}
            </Masonry>
          </FixedColumns>}
      </Box>
    </InCollection.Provider>,
  );
};

CollectionItems.propTypes = {
  collection: PropTypes.shape({
    id: PropTypes.number.isRequired,
    title: PropTypes.string,
    updatedAt: PropTypes.string,
  }).isRequired,
  // How many columns, where it is wide enough for more than one.
  columns: PropTypes.number,
  // An album's pictures as a grid of squares, on a narrow screen.
  square: PropTypes.bool,
};

export default CollectionItems;
