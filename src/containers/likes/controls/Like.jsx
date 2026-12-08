import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import Button from '@mui/material/Button';

import LikeIcon from '@mui/icons-material/FavoriteBorder';
import UnlikeIcon from '@mui/icons-material/Favorite';

import actions from '../../../actions';
import NodeType from '../../../proptypes/Node';
import i18n from '../../../languages';
import likePerms from '../../../permissions/like';

const LikesActionLike = React.forwardRef(({
  node,
  likeNode,
  unlikeNode,
  size = 'medium',
}, ref) => {
  const { isLikedByViewer: liked } = node;

  const handleLike = () => {
    likeNode(node);
  };

  const handleUnlike = () => {
    unlikeNode(node);
  };

  const label = liked ? i18n.t('actions:unlike') : i18n.t('actions:like');
  const onClick = liked ? handleUnlike : handleLike;
  const color = liked ? 'primary' : 'inherit';
  // Unliking is always allowed; liking only when the server says so.
  const disabled = !liked && !likePerms.canLike(node);

  return (
    <Button
      onClick={onClick}
      disabled={disabled}
      color={color}
      aria-label={label}
      ref={ref}
      startIcon={
        <>
          {liked && <UnlikeIcon fontSize={size} />}
          {!liked && <LikeIcon fontSize={size} />}
        </>
      }
      fullWidth
    >
      {node.likesCount > 0 && node.likesCount}
    </Button>
  );
});

LikesActionLike.propTypes = {
  likeNode: PropTypes.func.isRequired,
  unlikeNode: PropTypes.func.isRequired,
  node: NodeType.isRequired,
  size: PropTypes.oneOf(['small', 'medium', 'large', 'inherit']),
};

const mapStateToProps = () => {
  return () => {
    return {};
  };
};

const mapDispatchToProps = (namespace) => {
  return (dispatch) => {
    return {
      likeNode: (node) => {
        return dispatch(actions[namespace].likes.add({ node }));
      },
      unlikeNode: (node) => {
        return dispatch(actions[namespace].likes.deleteItem({ node }));
      },
    };
  };
};

// The button alone, for a list that keeps its posts itself (MediumNode).
export { LikesActionLike as LikeButton };

export default (namespace) => {
  return connect(
    mapStateToProps(namespace),
    mapDispatchToProps(namespace),
  )(LikesActionLike);
};
