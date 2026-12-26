import React, { useEffect, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import CloseIcon from '@mui/icons-material/Close';
import EmojiIcon from '@mui/icons-material/InsertEmoticonOutlined';
import SendIcon from '@mui/icons-material/Send';
import useMediaQuery from '@mui/material/useMediaQuery';

import EmojiPicker from '../../components/EmojiPicker';
import HashtagSuggestions from '../../components/HashtagSuggestions';
import useTextareaHashtags from '../media/Composer/useHashtagSuggestions';
import sendOnEnter from '../../utils/sendOnEnter';
import i18n from '../../languages';

// The most a message says (message-service), and how close to it before
// what is left is shown.
export const MAX_LENGTH = 1000;
const SHOW_LEFT = 100;
// Nobody to mention, in a chat of two: no hashtags offered either.
const NOBODY = [];

// Where a message is written: one line that grows as it is written, and
// sends on Enter, on a touch screen too, with Shift and Enter for a new
// line, as a reply does (AGENTS.md, The interface, rule 10). Unlike a
// reply, it has a send button inside the line, at its end, as every app
// for messages has (the user, 2026-12-26), quiet until there is something
// to send. How much is left shows only near the end, beside it, so nothing
// below it moves.
//
// In a chat of several, an @ offers its `people` to mention, and only them
// (row 123): the posts' own list, as a reply has it.
//
// Answering a message (`reply`), who wrote it and a line of it show over
// the line, with a way to stop. On a desktop, an emoji button beside send
// opens standard emojis to put in where the caret is; a mobile has its
// keyboard's (the user, 2026-12-26).
const Composer = ({
  onSend,
  autoFocus = false,
  disabled = false,
  people = undefined,
  reply = null,
  onCancelReply = () => {},
}) => {
  const [text, setText] = useState('');
  const emojiButton = useRef(null);
  const [picking, setPicking] = useState(false);
  const left = MAX_LENGTH - text.length;
  const mobile = useMediaQuery((theme) => { return theme.breakpoints.down('sm'); });
  const mentions = useTextareaHashtags({
    value: text, onChange: setText, mobile, people: people || NOBODY,
  });
  const { onKeyDown: keyForMentions, ...mentionHandlers } = mentions.handlers;

  // Answering: the caret goes to the line.
  useEffect(() => {
    if (reply && mentions.inputRef.current) {
      mentions.inputRef.current.focus();
    }
  }, [reply]);

  // An emoji where the caret is, and the caret after it.
  const putEmoji = (emoji) => {
    const input = mentions.inputRef.current;
    const at = input && input.selectionStart !== null ? input.selectionStart : text.length;
    const end = input && input.selectionEnd !== null ? input.selectionEnd : at;
    setText(`${text.slice(0, at)}${emoji}${text.slice(end)}`);
    const caret = at + emoji.length;
    window.requestAnimationFrame(() => {
      if (input) {
        input.focus();
        input.setSelectionRange(caret, caret);
      }
    });
  };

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
      {reply &&
        <Box sx={{
          display: 'flex', alignItems: 'center', gap: 1, mb: 1, pl: 1, borderLeft: 3, borderColor: 'primary.main',
        }}
        >
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography variant="caption" component="p" sx={{ fontWeight: 'fontWeightBold' }}>
              {i18n.t('messages:chat.replyingTo', { name: reply.name })}
            </Typography>
            <Typography variant="body2" color="textSecondary" noWrap>
              {reply.text || (reply.post ? i18n.t('messages:chat.sharedPost') : '')}
            </Typography>
          </Box>
          <IconButton
            size="small"
            aria-label={i18n.t('messages:chat.cancelReply')}
            title={i18n.t('messages:chat.cancelReply')}
            onClick={onCancelReply}
          >
            <CloseIcon fontSize="small" />
          </IconButton>
        </Box>}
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
        inputRef={mentions.inputRef}
        slotProps={{
          htmlInput: {
            'aria-label': i18n.t('messages:chat.placeholder'),
            enterKeyHint: 'send',
            ...mentionHandlers,
            onKeyDown: (event) => {
              keyForMentions(event);
              // Enter that chose somebody has been used.
              if (!event.defaultPrevented && sendOnEnter(event)) {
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
              bgcolor: 'action.hover',
              '& fieldset': { border: 'none' },
            },
            endAdornment: (
              <InputAdornment position="end" sx={{ gap: 1 }}>
                {left <= SHOW_LEFT &&
                  <Typography
                    variant="caption"
                    color={left < 0 ? 'error' : 'textSecondary'}
                    aria-live="polite"
                    aria-label={left < 0 ? i18n.t('messages:chat.tooLong', { count: -left }) : undefined}
                  >
                    {left}
                  </Typography>}
                {!mobile &&
                  <IconButton
                    ref={emojiButton}
                    size="small"
                    aria-label={i18n.t('messages:chat.emoji')}
                    title={i18n.t('messages:chat.emoji')}
                    disabled={disabled}
                    onClick={() => { setPicking(true); }}
                    onMouseDown={(event) => { event.preventDefault(); }}
                  >
                    <EmojiIcon fontSize="small" />
                  </IconButton>}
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
      <HashtagSuggestions {...mentions.overlay} />
      {!mobile &&
        <EmojiPicker
          anchorEl={emojiButton.current}
          open={picking}
          onClose={() => { setPicking(false); }}
          onPick={putEmoji}
        />}
    </Box>
  );
};

Composer.propTypes = {
  // Sends the words; answers a promise, rejected when not sent.
  onSend: PropTypes.func.isRequired,
  autoFocus: PropTypes.bool,
  disabled: PropTypes.bool,
  // Who an @ offers, in a chat of several: people as the API sends them.
  people: PropTypes.arrayOf(PropTypes.object),
  // The message being answered: who wrote it, its words, whether it
  // shares a post.
  reply: PropTypes.shape({
    name: PropTypes.string,
    text: PropTypes.string,
    post: PropTypes.bool,
  }),
  onCancelReply: PropTypes.func,
};

export default Composer;
