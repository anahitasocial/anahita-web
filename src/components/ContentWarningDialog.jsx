import React, { useEffect, useState } from 'react';
import PropTypes from 'prop-types';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Dialog from '@mui/material/Dialog';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import FormControl from '@mui/material/FormControl';
import FormControlLabel from '@mui/material/FormControlLabel';
import Radio from '@mui/material/Radio';
import RadioGroup from '@mui/material/RadioGroup';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

import ModerationWhy from '../containers/moderation/ModerationWhy';
import i18n from '../languages';
import { EMPTY } from '../utils/moderation';
import warnings from '../utils/warnings';

// A post's content warning (anahita-services row 122): none, or one of the
// six kinds, each with a line saying what it is for; Other asks for the
// author's words, right under it.
//
// Used for a post being written, where Save only hands the warning back,
// and for one that exists, where the caller saves it and says so with
// `saving`. Nothing changes until Save either way.
const ContentWarningDialog = ({
  open,
  value,
  onClose,
  onSave,
  saving = false,
  moderator = false,
  initialWhy = EMPTY,
}) => {
  const [kind, setKind] = useState(value.kind || '');
  const [text, setText] = useState(value.text || '');
  const [tried, setTried] = useState(false);
  const [why, setWhy] = useState(initialWhy);

  // Each time it is opened it starts from what is set now.
  useEffect(() => {
    if (open) {
      setKind(value.kind || '');
      setText(value.text || '');
      setTried(false);
      setWhy(initialWhy);
    }
  }, [open, value.kind, value.text, initialWhy]);

  const chosen = { kind, text };
  const complete = warnings.isComplete(chosen);
  const isOther = kind === warnings.OTHER;
  // The line under the words is kept even when empty, so nothing moves as
  // somebody types (AGENTS.md, rule 11).
  let helper = `${Array.from(text).length}/${warnings.TEXT_MAX}`;
  if (tried && !complete) {
    helper = i18n.t('warnings:wordsNeeded');
  }

  const option = (each, label, line) => {
    return (
      <FormControlLabel
        key={each || 'none'}
        value={each}
        control={<Radio />}
        sx={{ alignItems: 'flex-start', '& .MuiRadio-root': { mt: -1 } }}
        label={
          <Box sx={{ minWidth: 0 }}>
            <Typography variant="body1">{label}</Typography>
            {line &&
              <Typography variant="body2" color="textSecondary">{line}</Typography>}
          </Box>
        }
      />
    );
  };

  return (
    <Dialog
      open={open}
      onClose={saving ? undefined : onClose}
      fullWidth
      maxWidth="xs"
      aria-labelledby="content-warning-title"
    >
      <DialogTitle id="content-warning-title">
        {i18n.t('warnings:title')}
      </DialogTitle>
      <DialogContent>
        <Stack spacing={2}>
          <FormControl disabled={saving}>
            <RadioGroup
              aria-labelledby="content-warning-title"
              name="content-warning-kind"
              value={kind}
              onChange={(event) => {
                setKind(event.target.value);
              }}
            >
              <Stack spacing={1}>
                {option('', i18n.t('warnings:none'), '')}
                {warnings.KINDS.map((each) => {
                  return option(
                    each,
                    i18n.t(`warnings:kinds.${each}`),
                    i18n.t(`warnings:lines.${each}`),
                  );
                })}
              </Stack>
            </RadioGroup>
          </FormControl>
          {isOther &&
            <TextField
              value={text}
              onChange={(event) => {
                setText(event.target.value);
              }}
              label={i18n.t('warnings:words')}
              autoFocus
              fullWidth
              size="small"
              disabled={saving}
              error={tried && !complete}
              helperText={helper}
              slotProps={{ htmlInput: { maxLength: warnings.TEXT_MAX } }}
            />}
          {/* Why, when an administrator gives one to what is not theirs
              (roadmap row 158): its author reads it. */}
          {moderator && kind !== '' &&
            <ModerationWhy value={why} onChange={setWhy} disabled={saving} />}
          <Typography variant="body2" color="textSecondary">
            {i18n.t(moderator ? 'warnings:moderatorHelp' : 'warnings:help')}
          </Typography>
          <Stack direction="row" spacing={1}>
            <Button fullWidth disabled={saving} onClick={onClose}>
              {i18n.t('actions:cancel')}
            </Button>
            <Button
              fullWidth
              variant="contained"
              color="primary"
              disabled={saving}
              onClick={() => {
                if (!complete) {
                  setTried(true);
                  return;
                }
                const warning = isOther ? { kind, text: text.trim() } : { kind, text: '' };
                onSave(warning, moderator && kind !== '' ? why : null);
              }}
            >
              {!saving && i18n.t('actions:save')}
              {saving && <CircularProgress size={24} />}
            </Button>
          </Stack>
        </Stack>
      </DialogContent>
    </Dialog>
  );
};

ContentWarningDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  // { kind, text }: kind '' for none.
  value: PropTypes.shape({
    kind: PropTypes.string,
    text: PropTypes.string,
  }).isRequired,
  onClose: PropTypes.func.isRequired,
  // Called with { kind, text }, and why ({ reason, rule }) when given by a
  // moderator, or null.
  onSave: PropTypes.func.isRequired,
  saving: PropTypes.bool,
  // Given by a site administrator as the site's (row 122, phase 4): its
  // help line says its author is told and may not take it off.
  moderator: PropTypes.bool,
  // What a moderator's why starts as: from a report's case, its reason.
  initialWhy: PropTypes.shape({
    reason: PropTypes.string,
    rule: PropTypes.string,
  }),
};

export default ContentWarningDialog;
