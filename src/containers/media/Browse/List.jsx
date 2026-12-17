import React from 'react';
import PropTypes from 'prop-types';

import { makeStyles } from 'tss-react/mui';
import InfiniteScroll from 'react-infinite-scroll-component';

import tabIcon from '../../actors/Read/tabIcons';
import EmptyList from '../../../components/EmptyList';
import Masonry from '../../../components/BreakpointMasonry';
import MediaListItem from './ListItem';
import collectionKinds from '../../../utils/collectionKinds';
import Progress from '../../../components/Progress';
import PersonType from '../../../proptypes/Person';
import MediaType from '../../../proptypes/Media';

const useStyles = makeStyles()((theme) => {
  return {
    // On a mobile no gap between them, only the cards' own lines, as the
    // feed has them (the user, 2026-11-21).
    card: {
      marginBottom: theme.spacing(2),
      [theme.breakpoints.down('sm')]: {
        marginBottom: 0,
      },
    },
  };
});

// The cards of a list, each once, where it is first: the viewer's drafts,
// in no list but theirs; then the pinned, as the store has them once the
// list has read them too, so a like or an edit shows on them; then the
// rest. A pinned draft is in the drafts and in the pinned, and was drawn
// twice (banu.io, 2026-12-14).
export const cardsOf = (items, pinned, drafts) => {
  const pinnedIds = pinned.map((node) => { return node.id; });
  const draftIds = drafts.map((node) => { return node.id; });
  const rest = items.allIds.filter((id) => {
    return !pinnedIds.includes(id) && !draftIds.includes(id);
  });
  return [
    ...drafts.map((node) => { return { node, isPinned: pinnedIds.includes(node.id) }; }),
    ...pinned.filter((node) => { return !draftIds.includes(node.id); })
      .map((node) => { return { node: items.byId[node.id] || node, isPinned: true }; }),
    ...rest.map((id) => { return { node: items.byId[id], isPinned: false }; }),
  ];
};

const MediaList = ({
  items,
  pinned = [],
  drafts = [],
  namespace,
  tab = '',
  viewer,
  hasMore,
  fetchList,
  handleView,
  isEmpty = false,
}) => {
  const { classes } = useStyles();

  if (isEmpty) {
    return <EmptyList icon={tabIcon(tab || namespace)} />;
  }

  // Waiting for the pinned ones, so that the list does not move under
  // the reader when they come.
  if (pinned === null) {
    return <Progress />;
  }

  const cards = cardsOf(items, pinned, drafts);
  // A post's title and words open it in the light box too, as its
  // pictures do, and the list stays where it was left (the user,
  // 2026-12-17). A collection or a timeline opens its own page.
  const opensInView = !collectionKinds.isKind(namespace);

  return (
    <InfiniteScroll
      dataLength={items.allIds.length}
      next={fetchList}
      hasMore={hasMore}
      loader={<Progress key={`${namespace}-progress`} />}
    >
      <Masonry>
        {cards.map(({ node, isPinned }) => {
          const key = `${namespace}_node_list_item${node.id}`;
          return (
            <div
              className={classes.card}
              key={key}
            >
              <MediaListItem
                medium={node}
                viewer={viewer}
                handleView={handleView}
                opensInView={opensInView}
                pinned={isPinned}
              />
            </div>
          );
        })}
      </Masonry>
    </InfiniteScroll>
  );
};

MediaList.propTypes = {
  items: MediaType.isRequired,
  // Shown first and marked, as a profile's pinned collections are; null
  // while they are read.
  pinned: PropTypes.arrayOf(PropTypes.object),
  // The viewer's own drafts, first of all, each with its Draft chip.
  drafts: PropTypes.arrayOf(PropTypes.object),
  namespace: PropTypes.string.isRequired,
  // The profile's tab, where it is not the namespace's (`audio`).
  tab: PropTypes.string,
  viewer: PersonType.isRequired,
  // Whether there is more to read: useBrowse's answer, which counts the
  // posts a word filter hid as read.
  hasMore: PropTypes.bool.isRequired,
  fetchList: PropTypes.func.isRequired,
  handleView: PropTypes.func.isRequired,
  isEmpty: PropTypes.bool,
};

export default MediaList;
