import React, { useEffect, useState } from 'react';
import PropTypes from 'prop-types';

import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';

import i18n from '../../languages';
import { EMPTY } from '../../utils/moderation';
import ModerationWhy from '../moderation/ModerationWhy';

// The question asked before something in a thread that cannot be taken
// back, or takes more with it than it seems: deleting a reply, hiding one,
// blocking its writer. `asking` is what useThread holds, or null while
// nothing is asked. A moderator deleting what is not theirs is asked why
// too (roadmap row 158), and it goes with the yes.
const ConfirmDialog = ({ asking = null, onCancel, onConfirm }) => {
  const [why, setWhy] = useState(EMPTY);
  const moderating = Boolean(asking && asking.moderating);

  useEffect(() => {
    if (asking) {
      setWhy(EMPTY);
    }
  }, [asking]);

  return (
    <Dialog
      open={Boolean(asking)}
      onClose={onCancel}
      aria-describedby="reply-confirm-message"
      fullWidth
      maxWidth="xs"
    >
      <DialogContent>
        <DialogContentText id="reply-confirm-message" sx={moderating ? { mb: 2 } : {}}>
          {asking && asking.message}
        </DialogContentText>
        {moderating && <ModerationWhy value={why} onChange={setWhy} />}
      </DialogContent>
      <DialogActions>
        <Button fullWidth onClick={onCancel}>
          {i18n.t('actions:cancel')}
        </Button>
        <Button
          fullWidth
          variant="contained"
          color="primary"
          onClick={() => { onConfirm(moderating ? why : null); }}
        >
          {asking && asking.confirm}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

ConfirmDialog.propTypes = {
  // What is asked, and the label of the button that says yes.
  asking: PropTypes.shape({
    message: PropTypes.string,
    confirm: PropTypes.string,
    // Asks why too: a moderator deleting what is not theirs.
    moderating: PropTypes.bool,
  }),
  onCancel: PropTypes.func.isRequired,
  onConfirm: PropTypes.func.isRequired,
};

export default ConfirmDialog;
