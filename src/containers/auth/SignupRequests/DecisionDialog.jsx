import React, { useEffect, useState } from 'react';
import PropTypes from 'prop-types';

import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import TextField from '@mui/material/TextField';

import i18n from '../../../languages';
import SignupRequestType from '../../../proptypes/SignupRequest';

// Confirms an approval or a rejection, and collects the note that goes
// with it.
//
// Both decisions are final — neither endpoint has an undo, and each one
// sends the applicant mail — so both are confirmed rather than only the
// rejection. Approving also creates a real account with a real
// username, which is not something to do on a stray click in a table.
//
// The note is optional and is stored against the decision for the
// record. It is NOT shown to the applicant: the mail they receive says
// they were approved or refused and nothing more, so an administrator
// can write plainly here without composing a message.
const DecisionDialog = ({
  deciding = null,
  submitting = false,
  onClose,
  onConfirm,
}) => {
  const [note, setNote] = useState('');

  // Cleared whenever the dialog opens on a different request, so a note
  // typed for one applicant is never carried onto another's decision.
  useEffect(() => {
    setNote('');
  }, [deciding]);

  if (!deciding) {
    return null;
  }

  const { requests, decision } = deciding;
  const approving = decision === 'approve';
  const count = requests.length;
  const [first] = requests;
  const about = count === 1 ?
    { count, username: first.username, email: first.email } :
    { count };

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="xs">
      <DialogTitle>
        {approving ?
          i18n.t('signupRequests:confirmApprove.cTitle', { count }) :
          i18n.t('signupRequests:confirmReject.cTitle', { count })}
      </DialogTitle>
      <DialogContent>
        <DialogContentText variant="body2">
          {approving ?
            i18n.t('signupRequests:confirmApprove.cDescription', about) :
            i18n.t('signupRequests:confirmReject.cDescription', about)}
        </DialogContentText>
        <TextField
          variant="standard"
          name="note"
          label={i18n.t('signupRequests:fields.note')}
          helperText={i18n.t('signupRequests:form.noteHint')}
          value={note}
          onChange={(event) => {
            setNote(event.target.value);
          }}
          fullWidth
          multiline
          minRows={2}
        />
      </DialogContent>
      <DialogActions>
        <Button fullWidth variant="outlined" onClick={onClose} disabled={submitting}>
          {i18n.t('actions:cancel')}
        </Button>
        <Button
          fullWidth
          color="secondary"
          variant="contained"
          disabled={submitting}
          onClick={() => {
            onConfirm(note);
          }}
        >
          {approving ?
            i18n.t('signupRequests:actions.approve') :
            i18n.t('signupRequests:actions.reject')}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

DecisionDialog.propTypes = {
  deciding: PropTypes.shape({
    // One request, or many answered together.
    requests: PropTypes.arrayOf(SignupRequestType).isRequired,
    decision: PropTypes.oneOf(['approve', 'reject']).isRequired,
  }),
  submitting: PropTypes.bool,
  onClose: PropTypes.func.isRequired,
  onConfirm: PropTypes.func.isRequired,
};

export default DecisionDialog;
