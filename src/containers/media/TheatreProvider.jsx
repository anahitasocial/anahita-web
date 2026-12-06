import React, { useCallback, useState } from 'react';
import PropTypes from 'prop-types';

import TheatreContext from '../../components/TheatreContext';
import Theatre from './Theatre';

// The theatre for a post's pictures opened from anywhere in the app, one at
// a time: what TheatreContext gives is the way to open it (row 197).
const TheatreProvider = ({ children }) => {
  const [open, setOpen] = useState(null);

  const openTheatre = useCallback((post, at = 0) => {
    setOpen({ post, at });
  }, []);

  return (
    <TheatreContext.Provider value={openTheatre}>
      {children}
      {open &&
        <Theatre
          post={open.post}
          at={open.at}
          onClose={() => { setOpen(null); }}
        />}
    </TheatreContext.Provider>
  );
};

TheatreProvider.propTypes = {
  children: PropTypes.node.isRequired,
};

export default TheatreProvider;
