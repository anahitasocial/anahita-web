import React, { cloneElement, useState } from 'react';
import PropTypes from 'prop-types';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import i18n from '../languages';

const DialogConfirm = (props) => {
  const {
    children,
    title = i18n.t('prompts:confirm.title'),
    message = i18n.t('prompts:confirm.message'),
    confirm = i18n.t('actions:confirm'),
    dismiss = i18n.t('actions:cancel'),
    // What else is asked, under the message: a moderator's why.
    content = null,
    // Opened from outside, as from a menu, which unmounts what is in it
    // when it closes: `open` and `onClose` say whether it shows, and
    // `onConfirm` is what is confirmed. Without them, the child opens it.
    open: openFromOutside = null,
    onClose = null,
    onConfirm = null,
  } = props;

  const [openHere, setOpenHere] = useState(false);
  const controlled = openFromOutside !== null;
  const open = controlled ? openFromOutside : openHere;
  const setOpen = (value) => {
    if (controlled) {
      if (!value && onClose) {
        onClose();
      }
      return;
    }
    setOpenHere(value);
  };

  const childrenWithProps = controlled ? children : React.Children.map(children, (child) => {
    return cloneElement(child, {
      onClick: (e) => {
        e.preventDefault();
        setOpen(true);
      },
    });
  });

  const handleClose = () => {
    return setOpen(false);
  };

  const handleConfirm = () => {
    if (onConfirm) {
      onConfirm();
    } else {
      children.props.onClick();
    }
    setOpen(false);
  };

  return (
    <>
      <Dialog
        open={open}
        onClose={handleClose}
        aria-labelledby="confirm-dialog-title"
        aria-describedby="confirm-description"
        fullWidth
      >
        <DialogTitle id="alert-dialog-title">
          {title}
        </DialogTitle>
        <DialogContent>
          <DialogContentText sx={content ? { mb: 2 } : {}}>
            {message}
          </DialogContentText>
          {content}
        </DialogContent>
        <DialogActions>
          <Button
            fullWidth
            onClick={handleClose}
          >
            {dismiss}
          </Button>
          <Button
            fullWidth
            color="secondary"
            variant="contained"
            onClick={handleConfirm}
          >
            {confirm}
          </Button>
        </DialogActions>
      </Dialog>
      {childrenWithProps}
    </>
  );
};

DialogConfirm.propTypes = {
  children: PropTypes.node,
  open: PropTypes.bool,
  onClose: PropTypes.func,
  onConfirm: PropTypes.func,
  title: PropTypes.string,
  message: PropTypes.string,
  confirm: PropTypes.string,
  dismiss: PropTypes.string,
  content: PropTypes.node,
};

export default DialogConfirm;
