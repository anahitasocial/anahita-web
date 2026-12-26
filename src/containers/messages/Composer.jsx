import React, { useState } from 'react';
import PropTypes from 'prop-types';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import SendIcon from '@mui/icons-material/Send';

import sendOnEnter from '../../utils/sendOnEnter';
import i18n from '../../languages';

// The most a message says (message-service), and how close to it before
// what is left is shown.
export const MAX_LENGTH = 1000;
const SHOW_LEFT = 100;

// Where a message is written: one line that grows as it is written, and
// sends on Enter, on a touch screen too, with Shift and Enter for a new
// line, as a reply does (AGENTS.md, The interface, rule 10). Unlike a
// reply, it has a send button inside the line, at its end, as every app
// for messages has (the user, 2026-12-26), quiet until there is something
// to send. How much is left shows only near the end, beside it, so nothing
// below it moves.
const Composer = ({ onSend, autoFocus = false, disabled = false }) => {
  const [text, setText] = useState('');
  const left = MAX_LENGTH - text.length;

  const send = () => {
    const words = text.trim();
    if (!words || left < 0 || disabled) {
      return;
    }
    setText('');
    onSend(words).catch(() => {
      // Not sent: the words come back, unless more was written meanwhile.
      setText((now) => { return now || words; });
    });
  };

  return (
    <Box sx={{
      px: 2, py: 1, borderTop: 1, borderColor: 'divider', bgcolor: 'background.paper',
    }}
    >
      <TextField
        fullWidth
        multiline
        maxRows={6}
        size="small"
        value={text}
        autoFocus={autoFocus}
        disabled={disabled}
        placeholder={i18n.t('messages:chat.placeholder')}
        onChange={(event) => { setText(event.target.value); }}
        slotProps={{
          htmlInput: {
            'aria-label': i18n.t('messages:chat.placeholder'),
            enterKeyHint: 'send',
            onKeyDown: (event) => {
              if (sendOnEnter(event)) {
                event.preventDefault();
                send();
              }
            },
          },
          input: {
            // Filled, with no outline: the quietest field there is, as
            // the line under a conversation is.
            sx: {
              borderRadius: 3,
              alignItems: 'flex-end',
              bgcolor: 'action.hover',
              '& fieldset': { border: 'none' },
            },
            endAdornment: (
              <InputAdornment
                position="end"
                sx={{
                  alignSelf: 'flex-end', height: 'auto', maxHeight: 'none', mb: 0.25, gap: 1,
                }}
              >
                {left <= SHOW_LEFT &&
                  <Typography
                    variant="caption"
                    color={left < 0 ? 'error' : 'textSecondary'}
                    aria-live="polite"
                    aria-label={left < 0 ? i18n.t('messages:chat.tooLong', { count: -left }) : undefined}
                  >
                    {left}
                  </Typography>}
                <IconButton
                  edge="end"
                  size="small"
                  color="primary"
                  aria-label={i18n.t('messages:chat.send')}
                  disabled={!text.trim() || left < 0 || disabled}
                  onClick={send}
                  onMouseDown={(event) => { event.preventDefault(); }}
                >
                  <SendIcon fontSize="small" />
                </IconButton>
              </InputAdornment>
            ),
          },
        }}
      />
    </Box>
  );
};

Composer.propTypes = {
  // Sends the words; answers a promise, rejected when not sent.
  onSend: PropTypes.func.isRequired,
  autoFocus: PropTypes.bool,
  disabled: PropTypes.bool,
};

export default Composer;
