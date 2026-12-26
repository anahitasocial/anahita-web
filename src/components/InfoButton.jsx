import React, { useState } from 'react';
import PropTypes from 'prop-types';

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

// An (i) that opens what takes longer to say than a line, in a dialog:
// beside a card's title (TitleWithInfo.jsx), or at the end of a line of
// text (the user, 2026-12-19).
const InfoButton = ({ title, points, label = '' }) => {
  const [open, setOpen] = useState(false);
  const named = label || i18n.t('commons:howItWorks');
  return (
    <>
      <Tooltip title={named}>
        <IconButton
          aria-label={named}
          aria-haspopup="dialog"
          size="small"
          onClick={() => { setOpen(true); }}
        >
          <InfoIcon fontSize="small" />
        </IconButton>
      </Tooltip>
      <Dialog open={open} onClose={() => { setOpen(false); }} maxWidth="xs" fullWidth>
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
          <Button onClick={() => { setOpen(false); }}>{i18n.t('commons:close')}</Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

InfoButton.propTypes = {
  // The dialog's title.
  title: PropTypes.string.isRequired,
  // What it says, a paragraph each.
  points: PropTypes.arrayOf(PropTypes.string).isRequired,
  // The button's accessible name and tooltip; "How it works" when left out.
  label: PropTypes.string,
};

export default InfoButton;
