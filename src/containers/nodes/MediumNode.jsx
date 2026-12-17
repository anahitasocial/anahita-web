import React from 'react';
import PropTypes from 'prop-types';

import LikeAnywhere from '../likes/controls/LikeAnywhere';
import MediaListItem from '../media/Browse/ListItem';

import MediumType from '../../proptypes/Medium';

// A post in a list of found or tagged things (search, a hashtag, a
// location), drawn as in any other list of posts: Like, Reply, Repost and
// Share under it, and its Interactions. The list holds every kind of node,
// not this post's kind's, so its like is told to every list on the page
// (LikeAnywhere). Given `handleView`, its title, its words and its pictures
// open it in the light box over the list (usePostStepper).
const MediumNode = ({
  medium,
  handleView = null,
}) => {
  return (
    <MediaListItem
      medium={medium}
      handleView={handleView}
      opensInView={Boolean(handleView)}
      like={<LikeAnywhere node={medium} key={`medium-like-${medium.id}`} />}
    />
  );
};

MediumNode.propTypes = {
  medium: MediumType.isRequired,
  handleView: PropTypes.func,
};

export default MediumNode;
