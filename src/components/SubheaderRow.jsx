import React from 'react';
import PropTypes from 'prop-types';
import Box from '@mui/material/Box';

// The line under a post's author: when, and who may see it, in one row that
// wraps, so that on a mobile the audience starts its own line in line with
// the time and the name above them (the user, 2026-11-29). Its gap is the
// air between them.
const SubheaderRow = ({ children }) => {
  return (
    <Box
      component="span"
      sx={{
        display: 'flex', flexWrap: 'wrap', alignItems: 'center', columnGap: 1,
      }}
    >
      {children}
    </Box>
  );
};

SubheaderRow.propTypes = {
  children: PropTypes.node.isRequired,
};

export default SubheaderRow;
