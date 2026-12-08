import React, { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { useDispatch } from 'react-redux';

import actions from '../../actions';
import api from '../../api';
import i18n from '../../languages';
import { LikeButton } from '../likes/controls/Like';
import MediaListItem from '../media/Browse/ListItem';

import MediumType from '../../proptypes/Medium';

// A post in a list of found or tagged things (search, a hashtag, a
// location), drawn as in any other list of posts: Like, Reply, Repost and
// Share under it, and its Interactions. The list holds every kind of node,
// not this post's kind's, so the post is kept here, and a like changes it
// here, as a reply's does in its thread (replies/useThread).
const MediumNode = ({
  medium,
  handleView = null,
}) => {
  const dispatch = useDispatch();
  const [post, setPost] = useState(medium);

  useEffect(() => {
    setPost(medium);
  }, [medium]);

  const toggleLike = () => {
    const liked = Boolean(post.isLikedByViewer);
    const call = liked ? api.likes.deleteItem : api.likes.add;

    return call(post).then((result) => {
      const { likesCount } = (result && result.data) || {};
      setPost((was) => {
        return {
          ...was,
          isLikedByViewer: !liked,
          likesCount: typeof likesCount === 'number' ?
            likesCount :
            Math.max((was.likesCount || 0) + (liked ? -1 : 1), 0),
        };
      });
    }).catch(() => {
      dispatch(actions.app.alert.error(i18n.t('prompts:updated.error')));
    });
  };

  return (
    <MediaListItem
      medium={post}
      handleView={handleView}
      like={
        <LikeButton
          node={post}
          likeNode={toggleLike}
          unlikeNode={toggleLike}
          key={`medium-like-${post.id}`}
        />
      }
    />
  );
};

MediumNode.propTypes = {
  medium: MediumType.isRequired,
  handleView: PropTypes.func,
};

export default MediumNode;
