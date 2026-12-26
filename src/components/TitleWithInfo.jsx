import React from 'react';
import PropTypes from 'prop-types';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

import InfoButton from './InfoButton';

// A card's title with an (i) beside it, which opens what the card is about
// in a dialog. The subheader under the title stays one short line that
// does not wrap, on a mobile too; the explanation is here (the user,
// 2026-12-19).
const TitleWithInfo = ({
  title, points, small = false, component = 'span',
}) => {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center' }}>
      <Typography
        variant={small ? 'subtitle1' : 'h6'}
        component={component}
        sx={{ minWidth: 0, fontWeight: small ? 500 : undefined }}
      >
        {title}
      </Typography>
      <InfoButton title={title} points={points} />
    </Box>
  );
};

TitleWithInfo.propTypes = {
  title: PropTypes.string.isRequired,
  // What the card is about, a paragraph each.
  points: PropTypes.arrayOf(PropTypes.string).isRequired,
  // A settings card's smaller title, subtitle1, in place of h6.
  small: PropTypes.bool,
  // The title's element: h1 when it is the page's heading.
  component: PropTypes.string,
};

export default TitleWithInfo;
