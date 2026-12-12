import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { Navigate, useParams } from 'react-router-dom';

import utils from '../../utils';

// Where the Feeds page and its pages were, before a person's feeds were a
// tab of their profile (roadmap row 207). /feeds leads to the viewer's
// Feeds tab, /feeds/add there with the form open, and /feeds/12/edit to
// the feed, with its form open for whoever may edit it.
const FeedsMoved = ({ viewer, adding = false }) => {
  const { id } = useParams();

  if (id) {
    return <Navigate to={`/feeds/${id}`} replace state={{ edit: true }} />;
  }

  return (
    <Navigate
      to={`${utils.node.getURL(viewer)}feeds`}
      replace
      state={adding ? { addFeed: true } : undefined}
    />
  );
};

FeedsMoved.propTypes = {
  viewer: PropTypes.object.isRequired,
  // From /feeds/add: the form open on arriving.
  adding: PropTypes.bool,
};

const mapStateToProps = (state) => {
  return {
    viewer: state.session.viewer,
  };
};

export default connect(mapStateToProps)(FeedsMoved);
