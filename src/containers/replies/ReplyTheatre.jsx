import React from 'react';
import PropTypes from 'prop-types';

import Theatre from '../media/Theatre';
import ReplyActions from './ReplyActions';

// A reply's pictures in the theatre, as a photo post's are: full screen, to
// be seen larger, zoomed into, and stepped or swiped through, its writer and
// words beside them, with its heart (the user, 2026-11-22). It steps through
// this reply's pictures only, and has no tabs: the thread it is in is the
// post's, behind it.
const ReplyTheatre = ({
  reply,
  at = 0,
  authorized,
  onLike,
  onClose,
}) => {
  return (
    <Theatre
      post={reply}
      at={at}
      onClose={onClose}
      actions={
        <ReplyActions
          reply={reply}
          authorized={authorized}
          isReplying={false}
          onLike={onLike}
        />
      }
    />
  );
};

ReplyTheatre.propTypes = {
  reply: PropTypes.object.isRequired,
  // Which of its pictures it opens on.
  at: PropTypes.number,
  // What the viewer may do with it, from the server.
  authorized: PropTypes.object.isRequired,
  onLike: PropTypes.func.isRequired,
  onClose: PropTypes.func.isRequired,
};

export default ReplyTheatre;
