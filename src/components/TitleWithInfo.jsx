import React, { useState } from 'react';
import PropTypes from 'prop-types';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import InfoIcon from '@mui/icons-material/InfoOutlined';

import i18n from '../languages';

// A card's title with an (i) beside it, which opens what the card is about
// in a dialog. The subheader under the title stays one short line that
// does not wrap, on a mobile too; the explanation is here (the user,
// 2026-12-19).
const TitleWithInfo = ({
  title, points, small = false, component = 'span',
}) => {
  const [open, setOpen] = useState(false);
  const label = i18n.t('commons:howItWorks');
  return (
    <>
      <Box sx={{ display: 'flex', alignItems: 'center' }}>
        <Typography
          variant={small ? 'subtitle1' : 'h6'}
          component={component}
          sx={{ minWidth: 0, fontWeight: small ? 500 : undefined }}
        >
          {title}
        </Typography>
        <Tooltip title={label}>
          <IconButton
            aria-label={label}
            aria-haspopup="dialog"
            size="small"
            onClick={() => {
              setOpen(true);
            }}
          >
            <InfoIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      </Box>
      <Dialog
        open={open}
        onClose={() => {
          setOpen(false);
        }}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle>{title}</DialogTitle>
        <DialogContent>
          {points.map((point) => {
            return (
              <Typography
                key={point}
                variant="body2"
                color="textSecondary"
                sx={{ '&:not(:last-of-type)': { mb: 2 } }}
              >
                {point}
              </Typography>
            );
          })}
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => {
              setOpen(false);
            }}
          >
            {i18n.t('commons:close')}
          </Button>
        </DialogActions>
      </Dialog>
    </>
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
