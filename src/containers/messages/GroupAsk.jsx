import React, { useState } from 'react';
import PropTypes from 'prop-types';
import { useDispatch } from 'react-redux';

import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import FormControlLabel from '@mui/material/FormControlLabel';
import Radio from '@mui/material/Radio';
import RadioGroup from '@mui/material/RadioGroup';
import Typography from '@mui/material/Typography';

import actions from '../../actions';
import api from '../../api';
import i18n from '../../languages';

// An admin asks to make a chat a group, and says there, before anybody is
// asked, whether its messages are kept (Part 3, item 17, step 1).
const GroupAsk = ({
  chat, open, onClose, onAsked,
}) => {
  const dispatch = useDispatch();
  const [keep, setKeep] = useState('keep');
  const [isBusy, setIsBusy] = useState(false);

  const ask = () => {
    setIsBusy(true);
    api.messages.askGroup(chat.id, keep === 'keep').then(({ data }) => {
      dispatch(actions.app.alert.success(i18n.t('messages:group.asked')));
      onAsked(data);
      onClose();
    }).catch(() => {
      dispatch(actions.app.alert.error(i18n.t('messages:group.failed')));
    }).finally(() => {
      setIsBusy(false);
    });
  };

  const choice = (value, label, about) => {
    return (
      <FormControlLabel
        value={value}
        control={<Radio />}
        sx={{
          alignItems: 'flex-start', mt: 1, mr: 0, '& .MuiRadio-root': { mt: -1 },
        }}
        label={
          <>
            <Typography variant="body1">{label}</Typography>
            <Typography variant="body2" color="textSecondary">{about}</Typography>
          </>
        }
      />
    );
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="xs" aria-labelledby="group-ask-title">
      <DialogTitle id="group-ask-title">{i18n.t('messages:group.askTitle')}</DialogTitle>
      <DialogContent>
        <Typography variant="body2" color="textSecondary">
          {i18n.t('messages:group.askAbout')}
        </Typography>
        <RadioGroup
          value={keep}
          onChange={(event) => { setKeep(event.target.value); }}
          sx={{ mt: 1 }}
        >
          {choice('keep', i18n.t('messages:group.keep'), i18n.t('messages:group.keepAbout'))}
          {choice('delete', i18n.t('messages:group.delete'), i18n.t('messages:group.deleteAbout'))}
        </RadioGroup>
      </DialogContent>
      <DialogActions>
        <Button fullWidth onClick={onClose} disabled={isBusy}>
          {i18n.t('actions:cancel')}
        </Button>
        <Button fullWidth variant="contained" onClick={ask} disabled={isBusy}>
          {i18n.t('messages:group.ask')}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

GroupAsk.propTypes = {
  chat: PropTypes.object.isRequired,
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onAsked: PropTypes.func.isRequired,
};

export default GroupAsk;
