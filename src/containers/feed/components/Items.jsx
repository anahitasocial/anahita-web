import React, { useMemo } from 'react';
import PropTypes from 'prop-types';

import ControlLike from '../../likes/controls/LikeFeed';
import ControlRepost from '../../controls/Repost';
import { ShareAction, ofNode } from '../../controls/Share';
import LikesStats from '../../likes';
import FeedMenu from '../Menu';

import Masonry from '../../../components/BreakpointMasonry';
import FeedCardDefault from './Default';
import FeedCardRepost from './Repost';
import FeedReplyButton from './ReplyButton';
import useFeedStepper from './useFeedStepper';
import postCounts from '../../../components/PostCounts';
import NodesType from '../../../proptypes/Nodes';
import PersonType from '../../../proptypes/Person';
import utils from '../../../utils';

const {
  isPerson,
  isRepost,
} = utils.node;

// The cards of a feed: a post, or a repost of one, each with its menu, its
// counts and its buttons. Every feed is drawn with this, the one of people
// the viewer follows and the ones they build, so a post looks and works the
// same in all of them.
//
// `namespace` is the feed's place in the store, which is where liking a post
// writes its answer back to.
const FeedItems = ({
  items,
  namespace,
  isAuthenticated,
  viewer,
  columns = false,
}) => {
  const Like = useMemo(() => {
    return ControlLike(namespace);
  }, [namespace]);
  const { openerFor, stepper } = useFeedStepper(items, namespace);

  const cards = items.allIds.map((itemId) => {
    const node = items.byId[itemId];
    const key = `feed_nodes_${node.id}`;

    if (isRepost(node)) {
      return (
        <FeedCardRepost
          node={node}
          key={key}
          onOpen={openerFor(node)}
          menu={isAuthenticated &&
          <FeedMenu
            node={node.parent}
            viewer={viewer}
          />}
          stats={[
            <LikesStats
              key={`node-like-stat-${node.parent.id}`}
              node={node.parent}
            />,
          ]}
          actions={!isAuthenticated ? [
            ...postCounts(node.parent),
            <ShareAction
              key={`node-share-${node.id}`}
              what={ofNode(node.parent)}
            />,
          ] : [
            <Like
              node={node.parent}
              repostNode={node}
              key={`node-like-${node.id}`}
            />,
            <FeedReplyButton
              key={`node-reply-${node.id}`}
              post={node.parent}
            />,
            <ControlRepost
              key={`node-repost-${node.id}`}
              parent={node.parent}
            />,
            // Share is last, after whatever else there is: it is the one
            // that leads away from the post. Download is in the post's
            // menu: a card in a list is narrow, and one more button did
            // not fit on a mobile.
            <ShareAction
              key={`node-share-${node.id}`}
              what={ofNode(node.parent)}
            />,
          ]}
          showOwner={node.parent && node.parent.owner && !isPerson(node.parent.owner)}
        />
      );
    }

    return (
      <FeedCardDefault
        node={node}
        key={key}
        onOpen={openerFor(node)}
        menu={isAuthenticated &&
        <FeedMenu
          node={node}
          viewer={viewer}
        />}
        stats={[
          <LikesStats
            key={`node-like-stat-${node.id}`}
            node={node}
          />,
        ]}
        actions={!isAuthenticated ? [
          ...postCounts(node),
          <ShareAction
            key={`node-share-${node.id}`}
            what={ofNode(node)}
          />,
        ] : [
          <Like
            node={node}
            repostNode={null}
            key={`node-like-${node.id}`}
          />,
          <FeedReplyButton
            key={`node-reply-${node.id}`}
            post={node}
          />,
          <ControlRepost
            key={`node-repost-${node.id}`}
            parent={node}
          />,
          <ShareAction
            key={`node-share-${node.id}`}
            what={ofNode(node)}
          />,
        ]}
        // Left out by the card when it is the author (MediumOwnerCardHeader).
        showOwner={Boolean(node.owner)}
      />
    );
  });

  // In columns, each card takes the width of its column and the cards run
  // across them in order.
  return (
    <>
      {stepper}
      {columns ? <Masonry>{cards}</Masonry> : cards}
    </>
  );
};

FeedItems.propTypes = {
  items: NodesType.isRequired,
  namespace: PropTypes.string.isRequired,
  isAuthenticated: PropTypes.bool.isRequired,
  viewer: PersonType.isRequired,
  // Laid out in columns across the page, and not one under another.
  columns: PropTypes.bool,
};

export default FeedItems;
