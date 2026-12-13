import React from 'react';
import PropTypes from 'prop-types';

import { makeStyles } from 'tss-react/mui';
import InfiniteScroll from 'react-infinite-scroll-component';

import tabIcon from '../../actors/Read/tabIcons';
import EmptyList from '../../../components/EmptyList';
import Masonry from '../../../components/BreakpointMasonry';
import MediaListItem from './ListItem';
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

  const pinnedIds = pinned.map((node) => { return node.id; });
  const rest = items.allIds.filter((id) => { return !pinnedIds.includes(id); });
  const cards = [
    // The viewer's drafts, first: in no list but theirs.
    ...drafts.map((node) => { return { node, isPinned: false }; }),
    // As the store has it once the list has read it too, so a like or an
    // edit shows on it.
    ...pinned.map((node) => { return { node: items.byId[node.id] || node, isPinned: true }; }),
    ...rest.map((id) => { return { node: items.byId[id], isPinned: false }; }),
  ];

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
