import React from 'react';
import PropTypes from 'prop-types';

import CardHeader from '@mui/material/CardHeader';
import Typography from '@mui/material/Typography';

// The title of a card beside a profile or a post: Locations, About, Admins,
// Photos, Cited by. A small icon goes before it, in the quieter text colour,
// the same one the app shows for that thing elsewhere, so the cards are
// told apart at a glance and the title still leads (the user, 2026-12-07:
// bare titles looked too plain).
const GadgetHeader = ({ icon: Icon, title, action = null }) => {
  return (
    <CardHeader
      avatar={<Icon aria-hidden sx={{ display: 'block', fontSize: 20, color: 'text.secondary' }} />}
      title={
        <Typography variant="subtitle1" component="h3" sx={{ fontWeight: 500 }}>
          {title}
        </Typography>
      }
      action={action}
    />
  );
};

GadgetHeader.propTypes = {
  // An icon from @mui/icons-material, outlined.
  icon: PropTypes.elementType.isRequired,
  title: PropTypes.node.isRequired,
  action: PropTypes.node,
};

export default GadgetHeader;
