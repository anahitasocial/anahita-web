import React, { useEffect } from 'react';
import PropTypes from 'prop-types';

import CustomFeedForm from './Form';
import useFeed from './useFeed';

// A feed being changed: read first, with the profiles and places it names,
// which the form shows by name. Nothing is drawn until it is read; one that
// cannot be read closes again.
const EditFeed = ({ feedId, onClose, onSaved }) => {
  const { feed, isMissing } = useFeed(feedId);

  useEffect(() => {
    if (isMissing) {
      onClose();
    }
  }, [isMissing]);

  if (!feed) {
    return null;
  }

  return <CustomFeedForm key={feed.id} feed={feed} onClose={onClose} onSaved={onSaved} />;
};

EditFeed.propTypes = {
  feedId: PropTypes.number.isRequired,
  onClose: PropTypes.func.isRequired,
  onSaved: PropTypes.func.isRequired,
};

// Adding a feed, or editing one, in the form's dialog (roadmap row 207):
// a new one with no `feedId`.
const FeedDialog = ({ feedId = 0, onClose, onSaved }) => {
  if (!feedId) {
    return <CustomFeedForm onClose={onClose} onSaved={onSaved} />;
  }
  return <EditFeed feedId={feedId} onClose={onClose} onSaved={onSaved} />;
};

FeedDialog.propTypes = {
  feedId: PropTypes.number,
  onClose: PropTypes.func.isRequired,
  // With the feed as saved.
  onSaved: PropTypes.func.isRequired,
};

export default FeedDialog;
