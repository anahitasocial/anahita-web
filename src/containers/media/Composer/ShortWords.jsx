import React from 'react';
import PropTypes from 'prop-types';

import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import AddCoverIcon from '@mui/icons-material/AddPhotoAlternateOutlined';
import AudioIcon from '@mui/icons-material/HeadphonesOutlined';
import CaptionsIcon from '@mui/icons-material/ClosedCaptionOutlined';
import CloseIcon from '@mui/icons-material/Close';
import RemoveCoverIcon from '@mui/icons-material/HideImageOutlined';
import VideoIcon from '@mui/icons-material/VideocamOutlined';

import AudioPlayer from '../../../components/AudioPlayer';
import HashtagSuggestions from '../../../components/HashtagSuggestions';
import LinkPreviewCard from '../../../components/LinkPreviewCard';
import PhotoFilesEditor from '../../../components/PhotoFilesEditor';
import { Medium as MEDIUM } from '../../../constants';
import LIMITS from '../../../constants/limits';
import i18n from '../../../languages';
import utils from '../../../utils';
import photoFiles from '../../../utils/photoFiles';
import { PHOTO_TYPES } from '../../../utils/preparePhoto';
import videos from '../../../utils/videos';
import captionFiles from '../../../utils/captionFiles';
import AlbumRecordings from './AlbumRecordings';
import CaptionFiles from './CaptionFiles';
import AttachButtons from './AttachButtons';
import RecordingPlayer from './RecordingPlayer';
import useSoundPeaks from './useSoundPeaks';
import {
  NoteHead, SplitWords, ThreadLine, WORDS,
} from './NoteParts';

const { CONTENT } = MEDIUM.FIELDS;

// A line of small print under the words.
const Said = ({ children }) => {
  return (
    <Typography variant="caption" color="textSecondary" component="p" sx={{ mt: 1 }}>
      {children}
    </Typography>
  );
};

Said.propTypes = {
  children: PropTypes.node.isRequired,
};

// The short box's first step, beside the writer's picture on a desktop:
// the first note's words, and what is put with them, photos, or a GIF, a
// video or a sound; then one line under it, as under each note of a thread
// (the user, 2026-11-08, after Threads), with what can be added to it and
// how much room is left. Nothing in it changes height as somebody types.
//
// `composer` is what useShortComposer gives; `thread`, the notes after the
// first, which come after all of it on a mobile.
const ShortWords = ({ composer, thread }) => {
  const {
    actor, viewer, writer, mobile, choices, nodeInfo, files, busy, body, text,
    linkPreview, hashtags, split, noteLimit, morePictures,
  } = composer;
  const {
    hasPhotos, video, isSound, recorder, offers,
  } = files;
  const sound = useSoundPeaks(isSound ? video : null);

  const placeholder = utils.node.isPerson(actor) && actor.id !== viewer.id ?
    i18n.t('notes:composer.bodyPlaceholderPerson', { name: actor.name }) :
    i18n.t('notes:composer.bodyPlaceholder');

  return (
    <>
      <NoteHead
        name={utils.node.getActorName(writer)}
        number={1}
        count={composer.canThread ? composer.moreParts.length + 1 : 1}
      />
      <TextField
        value={body}
        onChange={(event) => {
          composer.setBody(event.target.value);
        }}
        onPaste={linkPreview.onPaste}
        placeholder={placeholder}
        aria-label={placeholder}
        autoFocus
        disabled={busy}
        variant="standard"
        multiline
        // Room to write in, until a photo, a video or a link's preview is
        // the post's: then two lines, so that it sits close under the words
        // (the user, 2026-12-12); one, as each note after it, once a thread
        // has a second note.
        minRows={(composer.moreParts.length > 0 && 1) ||
          (hasPhotos || video || linkPreview.preview ? 2 : 6)}
        fullWidth
        inputRef={hashtags.inputRef}
        slotProps={{
          input: { disableUnderline: true, sx: WORDS },
          htmlInput: {
            dir: choices.direction,
            maxLength: CONTENT.MAX_LENGTH,
            ...hashtags.handlers,
          },
        }}
      />
      <HashtagSuggestions {...hashtags.overlay} />
      {!hasPhotos && !video &&
        <LinkPreviewCard
          preview={linkPreview.preview}
          onRemove={busy ? null : linkPreview.remove}
        />}
      {files.isAddingPhotos &&
        <Box sx={{ mt: 1 }}>
          <PhotoFilesEditor
            owner={actor}
            items={files.photoItems}
            onChange={files.setPhotoItems}
            max={photoFiles.maxFiles(nodeInfo)}
            disabled={busy}
            videoMimetypes={files.canVideo ? videos.TYPES : []}
            onVideo={files.takeVideo}
            incoming={files.incoming}
            onIncomingTaken={files.takeIncoming}
            onPicked={files.photosPicked}
          />
        </Box>}
      {video &&
        <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mt: 1 }}>
          {isSound ?
            <AudioIcon fontSize="small" color="action" /> :
            <VideoIcon fontSize="small" color="action" />}
          <Typography variant="body2" sx={{ flexGrow: 1, overflowWrap: 'anywhere' }}>
            {files.isAlbum ?
              `${i18n.t('audio:album.recordings', { count: files.album.length })} · ${videos.megabytes(files.albumBytes)}` :
              `${video.name} · ${videos.megabytes(video.size)}`}
          </Typography>
          {/* A sound's cover, chosen before it is posted, so that it is
              there when the post first goes out (roadmap row 184): Add
              cover, or, once chosen, Remove cover. */}
          {!busy && isSound && !files.cover &&
            <IconButton
              size="small"
              component="label"
              aria-label={i18n.t('audio:cover.add')}
              title={i18n.t('audio:cover.add')}
            >
              <AddCoverIcon fontSize="small" />
              <input
                type="file"
                accept={PHOTO_TYPES.join(',')}
                hidden
                onChange={(event) => {
                  files.chooseCover(event.target.files && event.target.files[0]);
                  // eslint-disable-next-line no-param-reassign
                  event.target.value = '';
                }}
              />
            </IconButton>}
          {!busy && isSound && files.cover &&
            <IconButton
              size="small"
              aria-label={i18n.t('audio:cover.remove')}
              title={i18n.t('audio:cover.remove')}
              onClick={files.removeCover}
            >
              <RemoveCoverIcon fontSize="small" />
            </IconButton>}
          {/* A video's captions, made elsewhere, as a .vtt or .srt file
              (roadmap row 231): one for each language. */}
          {!busy && files.canCaptions &&
            <IconButton
              size="small"
              component="label"
              aria-label={i18n.t('videos:captions.add')}
              title={i18n.t('videos:captions.add')}
            >
              <CaptionsIcon fontSize="small" />
              <input
                type="file"
                accept={captionFiles.ACCEPT}
                hidden
                onChange={(event) => {
                  files.addCaptions(event.target.files && event.target.files[0]);
                  // eslint-disable-next-line no-param-reassign
                  event.target.value = '';
                }}
              />
            </IconButton>}
          {!busy &&
            <IconButton
              size="small"
              aria-label={i18n.t(isSound ? 'composer:removeAudio' : 'replies:attachments.removeVideo')}
              onClick={files.removeVideo}
            >
              <CloseIcon fontSize="small" />
            </IconButton>}
        </Stack>}
      {files.canCaptions && files.captions.length > 0 &&
        <CaptionFiles
          captions={files.captions}
          maxBytes={captionFiles.maxFor(composer.goesToBluesky)}
          onLanguage={files.captionLanguage}
          onRemove={files.removeCaptions}
          disabled={busy}
        />}
      {/* An audio album's cover image, once chosen, as the post will show
          it (roadmap row 226): a sound alone shows it in its player. */}
      {files.isAlbum && files.coverUrl &&
        <Box
          component="img"
          src={files.coverUrl}
          alt=""
          sx={{
            display: 'block', width: '100%', aspectRatio: '1.91 / 1', objectFit: 'cover', borderRadius: 1, mt: 1,
          }}
        />}
      {/* An audio album's recordings, each named (roadmap row 205). */}
      {files.isAlbum &&
        <AlbumRecordings
          album={files.album}
          onRename={files.renameRecording}
          onRemove={files.removeRecording}
          disabled={busy}
        />}
      {/* While recording, the player it will be, growing as it is spoken
          into (roadmap row 184). */}
      {recorder.phase === 'recording' &&
        <RecordingPlayer recorder={recorder} writer={writer} />}
      {/* Listened to before it is posted, in the player it will have
          (roadmap row 184): its waveform measured here, the writer's
          photo for its picture until it has a cover. */}
      {files.listenTo &&
        <Box sx={{ mt: 1 }}>
          <AudioPlayer
            audio={{ url: files.listenTo, duration: sound.duration, peaks: sound.peaks }}
            title={i18n.t('composer:listenBack')}
            post={{
              author: writer,
              coverUrls: files.coverUrl ? { medium: { url: files.coverUrl } } : null,
            }}
            padded={false}
          />
        </Box>}
      {files.videoProblem &&
        <Typography variant="caption" color="error" component="p" role="alert" sx={{ mt: 1 }}>
          {files.videoProblem}
        </Typography>}
      {!composer.canWords && text && !hasPhotos && !video &&
        <Said>{i18n.t('composer:needsPicture')}</Said>}
      {morePictures &&
        <Said>{i18n.t(morePictures, { max: LIMITS.PICTURES_SHOWN_MAX })}</Said>}
      {/* What can be added to it, the icons' glyphs in line with the
          words; then, kept so that nothing moves as the words grow, what
          Bluesky shows of them or the thread they can be split into, and
          how many letters they have of what a note holds where it goes. */}
      <Box sx={{
        display: 'flex', gap: 1, alignItems: 'center', mt: 1,
      }}
      >
        {(offers.photos || offers.video || offers.audio || offers.record) &&
          <Stack direction="row" spacing={0.5} sx={{ alignItems: 'center', ml: -1, flexShrink: 0 }}>
            <AttachButtons
              mobile
              photos={offers.photos}
              video={offers.video}
              audio={offers.audio}
              record={offers.record}
              onPhotos={files.addPhotos}
              onVideo={files.takeVideo}
              onSounds={files.takeSounds}
              onRecord={recorder.start}
            />
          </Stack>}
        {composer.canWords &&
          <Box sx={{ flexGrow: 1, minWidth: 0 }}>
            <ThreadLine
              length={split.length}
              limit={noteLimit}
            >
              <SplitWords split={split} />
            </ThreadLine>
          </Box>}
      </Box>
      {(files.canVideo || files.canAudio) && files.videoBusy && !hasPhotos &&
        <Said>{files.onItsWay}</Said>}
      {/* What the browser asks before recording, and what to do when the
          microphone was not allowed. */}
      {(recorder.phase === 'asking' || recorder.phase === 'refused') &&
        <Typography
          variant="caption"
          color={recorder.phase === 'refused' ? 'error' : 'textSecondary'}
          component="p"
          role={recorder.phase === 'refused' ? 'alert' : undefined}
          sx={{ mt: 1 }}
        >
          {i18n.t(recorder.phase === 'refused' ? 'composer:micRefused' : 'composer:micAsking')}
        </Typography>}
      {composer.canThread && mobile && thread}
    </>
  );
};

ShortWords.propTypes = {
  composer: PropTypes.object.isRequired,
  thread: PropTypes.node.isRequired,
};

export default ShortWords;
