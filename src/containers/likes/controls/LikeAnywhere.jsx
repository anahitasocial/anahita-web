import React from 'react';
import PropTypes from 'prop-types';
import { useDispatch } from 'react-redux';

import actions from '../../../actions';
import api from '../../../api';
import i18n from '../../../languages';
import NodeType from '../../../proptypes/Node';
import { LikeButton } from './Like';

// Like, for a post in a list that holds every kind of node and not this
// post's kind's (search, a hashtag's, a location's, Saved), and in the
// light box over it. The like is told to every list on the page
// (`POST_LIKE_CHANGED`), so the card behind the light box shows it too,
// and to `onLiked`, for a list kept outside the store (Saved).
const LikeAnywhere = ({ node, onLiked = null }) => {
  const dispatch = useDispatch();

  const toggle = () => {
    const liked = Boolean(node.isLikedByViewer);
    const call = liked ? api.likes.deleteItem : api.likes.add;

    return call(node).then((result) => {
      const { likesCount } = (result && result.data) || {};
      const marks = {
        id: node.id,
        isLikedByViewer: !liked,
        likesCount: typeof likesCount === 'number' ?
          likesCount :
          Math.max((node.likesCount || 0) + (liked ? -1 : 1), 0),
      };
      dispatch({ type: 'POST_LIKE_CHANGED', node: marks });
      if (onLiked) {
        onLiked(marks);
      }
    }).catch(() => {
      dispatch(actions.app.alert.error(i18n.t('prompts:updated.error')));
    });
  };

  return <LikeButton node={node} likeNode={toggle} unlikeNode={toggle} />;
};

LikeAnywhere.propTypes = {
  node: NodeType.isRequired,
  onLiked: PropTypes.func,
};

export default LikeAnywhere;
