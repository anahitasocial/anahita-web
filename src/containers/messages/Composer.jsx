import React, { useEffect, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import CloseIcon from '@mui/icons-material/Close';
import EmojiIcon from '@mui/icons-material/InsertEmoticonOutlined';
import MicIcon from '@mui/icons-material/MicNoneOutlined';
import PhotoIcon from '@mui/icons-material/AddPhotoAlternateOutlined';
import SendIcon from '@mui/icons-material/Send';
import StopIcon from '@mui/icons-material/StopRounded';
import useMediaQuery from '@mui/material/useMediaQuery';

import EmojiPicker from '../../components/EmojiPicker';
import { Waveform } from '../../components/AudioPlayer';
import useWidth from '../../components/useWidth';
import usePhotoUploads from '../../components/usePhotoUploads';
import useVoiceRecorder, { canRecord, MAX_SECONDS } from '../../components/useVoiceRecorder';
import audioPlayer from '../../utils/audioPlayer';
import photoFiles from '../../utils/photoFiles';
import { MAX_PHOTOS } from '../../utils/messagePhotos';
import PhotoPicks from './PhotoPicks';
import VoiceNote, { barsFor } from './VoiceNote';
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
// Photos are sent to the chat, not to a profile.
const NO_OWNER = { id: 0 };

// Where a message is written: one line that grows as it is written, and
// sends on Enter, on a touch screen too, with Shift and Enter for a new
// line, as a reply does (AGENTS.md, The interface, rule 10). Unlike a
// reply, it has a send button inside the line, at its end, as every app
// for messages has (2026-12-26), quiet until there is something
// to send. How much is left shows only near the end, beside it, so nothing
// below it moves.
//
// In a chat of several, an @ offers its `people` to mention, and only them
// (row 123): the posts' own list, as a reply has it.
//
// Answering a message (`reply`), who wrote it and a line of it show over
// the line, with a way to stop. On a desktop, an emoji button beside send
// opens standard emojis to put in where the caret is; a mobile has its
// keyboard's (2026-12-26).
//
// Where the chat takes photos (`onUpload`), a photo button at the start of
// the line opens the system's picker (roadmap row 250). Each photo picked
// is sent to the chat at once, and shows as a small square over the line,
// to be described or taken out (PhotoPicks); up to four, and the button
// rests once there are four. A message may be photos alone. Where the chat
// takes none, `photosNote` says why, in a line under it.
//
// Where it takes voice notes (`voiceNotes`, row 256), the send button is a
// microphone while the line is empty: pressed, the line becomes the
// recording, with Cancel at its start and send at its end, where they
// were, and between them the voice note being made, in a pill of the
// theme's secondary colour, as a post's composer records too
// (RecordingPlayer), never red (2026-12-27): a stop button and its
// waveform, drawn as somebody speaks, in that colour's text colour, its
// bars as thin as a bubble's, and the time. Stopped, by the button or by
// itself at five minutes, it is the bubble's player in one's own colour,
// as it will be sent, to be heard before it is sent, or thrown away with Cancel and recorded
// again. Enter sends, recording or stopped. A voice note is a message
// alone, and its bubble shows the waveform recorded at once.
const Composer = ({
  onSend,
  autoFocus = false,
  disabled = false,
  people = undefined,
  reply = null,
  onCancelReply = () => {},
  onUpload = null,
  photosNote = '',
  voiceNotes = false,
}) => {
  const [text, setText] = useState('');
  const [photos, setPhotos] = useState([]);
  const uploads = usePhotoUploads({
    owner: NO_OWNER,
    items: photos,
    onChange: setPhotos,
    max: MAX_PHOTOS,
    disabled: disabled || !onUpload,
    upload: (file, onProgress) => {
      return onUpload(file, onProgress).then((response) => {
        return { data: { uploadId: response.data.id, photo: response.data } };
      });
    },
  });
  const photosReady = photos.length === 0 || photoFiles.canSubmit(photos);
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

  const canSend = Boolean(text.trim() || photos.length > 0) && photosReady && left >= 0 &&
    !disabled;
  const recorder = useVoiceRecorder();
  // A recording stopped, to be heard before it is sent: the recorder's,
  // with its address in the browser.
  const [draft, setDraft] = useState(null);
  const recording = recorder.state !== 'idle' || Boolean(draft);
  const [liveWave, liveWidth] = useWidth();
  // As loud as the microphone has been, filling from the left, then
  // moving on.
  const liveBars = audioPlayer.recordingBars(recorder.levels, barsFor(liveWidth)).map((level) => {
    return Math.max(0.06, level / 255);
  });
  const sendVoiceButton = useRef(null);
  // Once: Enter and a press on send are not two voice notes.
  const voiceSent = useRef(false);
  // Once: a recording stopped is made ready to hear once.
  const drafting = useRef(false);
  // Recording, or stopped: send has the focus, so that Enter sends.
  useEffect(() => {
    if ((recorder.state === 'recording' || draft) && sendVoiceButton.current) {
      sendVoiceButton.current.focus();
    }
  }, [recorder.state, draft]);
  // Stopped, by the red button or at five minutes: ready to be heard.
  useEffect(() => {
    if (recorder.state !== 'stopped' || voiceSent.current || drafting.current) {
      return;
    }
    drafting.current = true;
    recorder.stop().then((recorded) => {
      if (voiceSent.current) {
        return;
      }
      if (!recorded) {
        recorder.reset();
        return;
      }
      setDraft({
        ...recorded, duration: recorded.seconds, previewUrl: URL.createObjectURL(recorded.blob),
      });
    });
  }, [recorder.state, recorder]);
  // Its address in the browser goes with it.
  useEffect(() => {
    return () => {
      if (draft) {
        URL.revokeObjectURL(draft.previewUrl);
      }
    };
  }, [draft]);
  const [microphone, setMicrophone] = useState('');
  const offerMicrophone = voiceNotes && canRecord() && !text.trim() && photos.length === 0 &&
    !disabled;

  const record = () => {
    voiceSent.current = false;
    drafting.current = false;
    setMicrophone('');
    recorder.start().catch(() => {
      setMicrophone(i18n.t('messages:chat.microphone'));
    });
  };

  // Back to the line: a recording thrown away, or one sent.
  const done = () => {
    setDraft(null);
    recorder.reset();
    drafting.current = false;
  };

  // The × : what was recorded is thrown away, to record again.
  const discard = () => {
    if (draft) {
      done();
      return;
    }
    recorder.cancel();
  };

  // Sent as it is: stopped first while it still records.
  const sendVoice = () => {
    if (voiceSent.current || recorder.state === 'starting') {
      return;
    }
    voiceSent.current = true;
    const ready = draft ? Promise.resolve(draft) : recorder.stop();
    ready.then((recorded) => {
      done();
      voiceSent.current = false;
      if (recorded) {
        // Not sent: Chat says so; the recording is not kept.
        onSend('', [], { blob: recorded.blob, seconds: recorded.seconds, peaks: recorded.peaks })
          .catch(() => {});
      }
    });
  };

  const send = () => {
    const words = text.trim();
    if (!canSend) {
      return;
    }
    const sent = photos;
    setText('');
    setPhotos([]);
    uploads.setLeftOut(0);
    const picked = sent.map((item) => {
      return {
        ...(item.photo || {}),
        id: item.uploadId,
        description: (item.altText || '').trim(),
        previewUrl: item.previewUrl,
      };
    });
    onSend(words, picked).catch(() => {
      // Not sent: the words and photos come back, unless more was written
      // or picked meanwhile.
      setText((now) => { return now || words; });
      setPhotos((now) => { return now.length > 0 ? now : sent; });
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
              {reply.text || (reply.photos ? i18n.t('messages:photos', { count: reply.photos }) : '') ||
                (reply.voiceNote ? i18n.t('messages:voiceNote') : '') ||
                (reply.post ? i18n.t('messages:chat.sharedPost') : '')}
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
      {photos.length > 0 &&
        <PhotoPicks
          items={photos}
          onRemove={(key) => {
            uploads.setLeftOut(0);
            setPhotos((current) => { return photoFiles.remove(current, key); });
          }}
          onDescribe={(key, altText) => {
            setPhotos((current) => { return photoFiles.update(current, key, { altText }); });
          }}
          canRetry={uploads.canRetry}
          onRetry={uploads.retry}
        />}
      {recording ?
        <Box
          role="group"
          aria-label={i18n.t('messages:chat.recording')}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && !event.shiftKey) {
              event.preventDefault();
              sendVoice();
            }
          }}
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1,
            minHeight: 40,
            px: 1,
            borderRadius: 3,
            bgcolor: 'action.hover',
          }}
        >
          <IconButton
            size="small"
            edge="start"
            aria-label={i18n.t('messages:chat.cancelRecording')}
            title={i18n.t('messages:chat.cancelRecording')}
            onClick={discard}
          >
            <CloseIcon fontSize="small" />
          </IconButton>
          {/* Recording, a pill in the secondary colour, as a post's
              composer records too (RecordingPlayer), its bars as thin as
              a bubble's (VoiceNote's BAR_STEP); stopped, the bubble as it
              will be sent, in one's own colour. */}
          <Box sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1,
            flexGrow: 1,
            minWidth: 0,
            my: 0.5,
            px: 1,
            borderRadius: '18px',
            bgcolor: draft ? 'primary.main' : 'secondary.main',
            color: draft ? 'primary.contrastText' : 'secondary.contrastText',
          }}
          >
            {draft ?
              <VoiceNote voiceNote={draft} mine fill /> :
              <>
                <IconButton
                  size="small"
                  edge="start"
                  aria-label={i18n.t('messages:chat.stopRecording')}
                  title={i18n.t('messages:chat.stopRecording')}
                  disabled={recorder.state !== 'recording'}
                  onClick={() => { recorder.stop(); }}
                  sx={{
                    bgcolor: 'secondary.contrastText',
                    color: 'secondary.main',
                    '&:hover': { bgcolor: 'secondary.contrastText', opacity: 0.85 },
                    '&.Mui-disabled': { bgcolor: 'secondary.contrastText', color: 'secondary.main', opacity: 0.6 },
                  }}
                >
                  <StopIcon fontSize="small" />
                </IconButton>
                <Box ref={liveWave} sx={{ flexGrow: 1, minWidth: 0 }}>
                  <Waveform
                    drawn={liveBars}
                    played={1}
                    color="secondary"
                    inverse
                  />
                </Box>
                <Typography
                  variant="caption"
                  aria-live="off"
                  sx={{
                    flexShrink: 0,
                    minWidth: 32,
                    textAlign: 'right',
                    opacity: 0.85,
                    fontVariantNumeric: 'tabular-nums',
                  }}
                >
                  {audioPlayer.clock(recorder.seconds)}
                  {recorder.seconds >= MAX_SECONDS - 30 && ` / ${audioPlayer.clock(MAX_SECONDS)}`}
                </Typography>
              </>}
          </Box>
          <IconButton
            ref={sendVoiceButton}
            edge="end"
            size="small"
            color="primary"
            aria-label={i18n.t('messages:chat.send')}
            disabled={recorder.state === 'starting'}
            onClick={sendVoice}
          >
            <SendIcon fontSize="small" />
          </IconButton>
        </Box> :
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
              startAdornment: onUpload ? (
                <InputAdornment position="start">
                  <IconButton
                    {...uploads.getRootProps()}
                    edge="start"
                    size="small"
                    aria-label={i18n.t('messages:chat.photos')}
                    title={i18n.t('messages:chat.photos')}
                    disabled={disabled || uploads.room === 0}
                    onMouseDown={(event) => { event.preventDefault(); }}
                  >
                    <input {...uploads.getInputProps()} />
                    <PhotoIcon fontSize="small" />
                  </IconButton>
                </InputAdornment>
              ) : undefined,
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
                  {offerMicrophone ?
                    <IconButton
                      edge="end"
                      size="small"
                      aria-label={i18n.t('messages:chat.record')}
                      title={i18n.t('messages:chat.record')}
                      onClick={record}
                      onMouseDown={(event) => { event.preventDefault(); }}
                    >
                      <MicIcon fontSize="small" />
                    </IconButton> :
                    <IconButton
                      edge="end"
                      size="small"
                      color="primary"
                      aria-label={i18n.t('messages:chat.send')}
                      disabled={!canSend}
                      onClick={send}
                      onMouseDown={(event) => { event.preventDefault(); }}
                    >
                      <SendIcon fontSize="small" />
                    </IconButton>}
                </InputAdornment>
              ),
            },
          }}
        />}
      {microphone &&
        <Typography variant="caption" color="error" component="p" role="alert" sx={{ mt: 0.5, px: 1 }}>
          {microphone}
        </Typography>}
      {uploads.leftOut > 0 &&
        <Typography variant="caption" color="error" component="p" role="alert" sx={{ mt: 0.5, px: 1 }}>
          {i18n.t('messages:chat.photosLeftOut', { count: uploads.leftOut, max: MAX_PHOTOS })}
        </Typography>}
      {photosNote &&
        <Typography variant="caption" color="textSecondary" component="p" sx={{ mt: 0.5, px: 1 }}>
          {photosNote}
        </Typography>}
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
  // Sends the words, and the photos picked, each as the server answered
  // for it with its description and the browser's copy; answers a promise,
  // rejected when not sent.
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
    // How many photos it has.
    photos: PropTypes.number,
    // Whether it is a voice note.
    voiceNote: PropTypes.bool,
  }),
  onCancelReply: PropTypes.func,
  // Sends a photo to the chat: given the file and a function told how far
  // it has got, it answers the server's answer. None where the chat takes
  // no photos.
  onUpload: PropTypes.func,
  // Why the chat takes no photos, in a line under the box.
  photosNote: PropTypes.string,
  // Whether the chat takes voice notes: a microphone where send is, while
  // the line is empty. onSend is then given the recording, third.
  voiceNotes: PropTypes.bool,
};

export default Composer;
