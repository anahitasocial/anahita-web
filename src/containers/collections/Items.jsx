import React, { useEffect, useMemo, useState } from 'react';
import PropTypes from 'prop-types';
import { useSelector } from 'react-redux';

import Box from '@mui/material/Box';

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
import AlbumPictures from './AlbumPictures';
import InCollection from './inCollection';
import { ITEMS_CHANGED, announceItemsCounted } from './itemsChanged';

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
const CollectionItems = ({ collection, columns = 3 }) => {
  // Its kind's address and words: /collections, /albums.
  const ns = utils.node.getNamespace(collection);
  const isAlbum = ns === 'albums';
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
        announceItemsCounted(collection.id, read.length);
      }
    }).catch(() => {
      // Nothing to say where the collection itself is shown: its posts are
      // left out, as they would be with none.
      if (current) {
        setItems([]);
      }
    });
    return () => { current = false; };
  }, [ns, collection.id, collection.updatedAt, changes]);

  // Opened from a card's picture, the light box steps through the
  // collection's pictures and videos, in its order, whoever posted them.
  const [viewing, setViewing] = useState(null);
  const Stepper = useMemo(() => { return MediumStepper(ns); }, [ns]);
  const given = useMemo(() => {
    const list = viewable(items);
    return {
      allIds: list.map((item) => { return item.id; }),
      byId: Object.fromEntries(list.map((item) => { return [item.id, item]; })),
    };
  }, [items]);

  // A post taken out while the light box shows it closes the light box.
  useEffect(() => {
    if (viewing && !given.byId[viewing]) {
      setViewing(null);
    }
  }, [viewing, given]);

  if (!items) {
    return <Progress />;
  }

  if (items.length === 0) {
    return (
      <EmptyList icon={tabIcon(ns)} compact>
        {i18n.t(`${ns}:items.empty`)}
      </EmptyList>
    );
  }

  return (
    <InCollection.Provider value={collection}>
      <Box component="section" aria-label={collection.title || i18n.t(`${ns}:mTitle`)}>
        {viewing &&
          <Stepper
            mediumId={viewing}
            items={given}
            open
            // An album's light box plays as a slide show too.
            slideshow={isAlbum}
            handleClose={() => { setViewing(null); }}
          />}
        {isAlbum ?
          <AlbumPictures
            items={given.allIds.map((id) => { return given.byId[id]; })}
            columns={Math.max(columns, 2)}
            onView={setViewing}
          /> :
          <FixedColumns count={columns}>
            <Masonry>
              {items.map((item) => {
                return (
                  <Box key={`collection-${collection.id}-item-${item.id}`} sx={{ mb: { xs: 0, sm: 2 } }}>
                    <MediaListItem medium={item} viewer={viewer} handleView={setViewing} />
                  </Box>
                );
              })}
            </Masonry>
          </FixedColumns>}
      </Box>
    </InCollection.Provider>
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
};

export default CollectionItems;
