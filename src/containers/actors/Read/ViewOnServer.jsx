import React from 'react';
import PropTypes from 'prop-types';
import Box from '@mui/material/Box';
import Link from '@mui/material/Link';

import i18n from '../../../languages';

// One quiet line under the posts of somebody on another server: the way
// to their own page there, where there is more of them than is kept here
// (roadmap row 218). In the words a post's menu uses.
const ViewOnServer = ({ href, domain }) => {
  return (
    <Box sx={{ py: 2, textAlign: 'center' }}>
      <Link
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        variant="body2"
        color="text.secondary"
        underline="hover"
      >
        {i18n.t('federation:remote.viewOriginal', { domain })}
      </Link>
    </Box>
  );
};

ViewOnServer.propTypes = {
  href: PropTypes.string.isRequired,
  domain: PropTypes.string.isRequired,
};

export default ViewOnServer;
