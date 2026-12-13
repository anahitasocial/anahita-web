import React, { useEffect, useMemo } from 'react';
import PropTypes from 'prop-types';
import { useSelector } from 'react-redux';

import Box from '@mui/material/Box';

import i18n from '../../languages';
import tabIcon from '../actors/Read/tabIcons';
import EmptyList from '../../components/EmptyList';
import Masonry, { FixedColumns } from '../../components/BreakpointMasonry';
import MediaListItem from '../media/Browse/ListItem';
import MediumStepper from '../media/Stepper';
import Progress from '../../components/Progress';
import utils from '../../utils';
import collectionKinds from '../../utils/collectionKinds';
import TimelineList from './TimelineList';
import TimelineViewer from './TimelineViewer';
import InCollection from './inCollection';
import { announceItemsChanged } from './itemsChanged';

// The posts in a collection, in its order (roadmap row 66), each as its own
// card, in the masonry the other lists use. Each is shown only to somebody
// who could see it anyway: the server leaves the rest out. A collection
// holds at most 100, read in one page by its page (useCollectionPosts),
// which gives here those that stay when it is narrowed by the Narrow card
// under the collection (roadmap row 204). A timeline's are down a line
// of dates instead (TimelineList).
const CollectionItems = ({ collection, posts = null, columns = 3 }) => {
  // Its kind's address and words: /collections.
  const ns = utils.node.getNamespace(collection);
  const viewer = useSelector((state) => { return state.session.viewer; });
  const items = posts ? posts.items : null;
  const shown = posts ? posts.shown : [];

  // Opened from a card, its picture or its words, or from the collection's
  // card (Lightbox), the light box steps through every post
  // that stays, of every kind, in the collection's order, whoever posted
  // them (the user, 2026-12-08). Which is open is the page's
  // (useCollectionPosts), so that the collection's card can open it.
  const viewing = posts ? posts.viewing : null;
  const viewingPhoto = posts ? posts.viewingPhoto : 0;
  const setViewing = posts ? posts.setViewing : () => {};
  const Stepper = useMemo(() => { return MediumStepper(ns); }, [ns]);
  const given = useMemo(() => {
    const list = shown;
    return {
      allIds: list.map((item) => { return item.id; }),
      byId: Object.fromEntries(list.map((item) => { return [item.id, item]; })),
    };
  }, [shown]);

  // A post taken out, or narrowed away, while the light box shows it closes
  // the light box; not before the posts are read, for an address that
  // opens it on one.
  useEffect(() => {
    if (items && viewing && !given.byId[viewing]) {
      setViewing(null);
    }
  }, [items, viewing, given]);

  // A post's own card, opening the light box.
  const card = (item) => {
    return (
      <MediaListItem
        medium={item}
        viewer={viewer}
        handleView={(id) => { setViewing(id); }}
        // Its words open the light box too, not the post's page: a
        // collection is read one post after another.
        opensInView
      />
    );
  };
  // A timeline's posts down its line of dates; a collection's in masonry.
  const dated = Boolean(collectionKinds.of(collection)?.dated);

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
        {viewing && given.byId[viewing] && dated &&
          <TimelineViewer
            title={collection.title || ''}
            posts={shown}
            viewing={viewing}
            onView={(id) => { setViewing(id); }}
            onClose={() => { setViewing(null); }}
          />}
        {viewing && given.byId[viewing] && !dated &&
          <Stepper
            mediumId={viewing}
            startFile={viewingPhoto}
            onStep={(id, at) => { setViewing(id, at); }}
            items={given}
            origin={collection.title || ''}
            // Edit in its ⋮ saves the post through its own kind, then the
            // collection's posts are read again.
            onEdited={() => { announceItemsChanged(collection.id); }}
            open
            handleClose={() => { setViewing(null); }}
          />}
        {dated &&
          <TimelineList
            posts={shown}
            wide={columns > 1}
            onOpen={(id) => { setViewing(id); }}
            // Each card's ⋮ and its caption, for whoever may change it.
            timeline={collection}
          />}
        {!dated &&
          <FixedColumns count={columns}>
            <Masonry>
              {shown.map((item) => {
                return (
                  <Box key={`collection-${collection.id}-item-${item.id}`} sx={{ mb: { xs: 0, sm: 2 } }}>
                    {card(item)}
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
    type: PropTypes.string,
    title: PropTypes.string,
    updatedAt: PropTypes.string,
  }).isRequired,
  // Its posts and those that stay (useCollectionPosts), given by its page.
  posts: PropTypes.shape({
    items: PropTypes.arrayOf(PropTypes.object),
    shown: PropTypes.arrayOf(PropTypes.object).isRequired,
    viewing: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
    setViewing: PropTypes.func,
  }),
  // How many columns, where it is wide enough for more than one.
  columns: PropTypes.number,
};

export default CollectionItems;
