import React, { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { useSelector } from 'react-redux';

import Button from '@mui/material/Button';
import CardContent from '@mui/material/CardContent';
import CardActions from '@mui/material/CardActions';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import useMediaQuery from '@mui/material/useMediaQuery';

import LinkPreviewCard from '../../components/LinkPreviewCard';
import PhotoFilesEditor from '../../components/PhotoFilesEditor';
import photoFiles from '../../utils/photoFiles';
import audioFiles from '../../utils/audio';
import HashtagSuggestions from '../../components/HashtagSuggestions';
import useTextareaHashtags from './Composer/useHashtagSuggestions';
import LongEditor from './Composer/LazyLongEditor';
import { useOnBluesky } from './Composer/useOnFediverse';
import utils from '../../utils';
import MediumType from '../../proptypes/Medium';
import { Medium as MEDIUM } from '../../constants';
import LIMITS from '../../constants/limits';
import threadSplit from '../../utils/threadSplit';

import i18n from '../../languages';

const {
  TITLE,
  CONTENT,
} = MEDIUM.FIELDS;

const MediumFormEdit = (props) => {
  const {
    handleOnChange,
    handleOnSubmit,
    handleCancel,
    fields,
    medium,
    isFetching,
    linkPreview = null,
    onLinkPreviewRemove = null,
    onBodyPaste = null,
    bodyOptional = false,
    nameOptional = false,
    richText = false,
    withMedia = false,
    orderable = false,
  } = props;

  // Long writing is changed in the editor it was written in. It is not a
  // control of the form, so what it says goes in as a change would.
  const changeBody = (value) => {
    handleOnChange({
      target: {
        name: 'content',
        value,
        type: 'text',
        required: false,
        willValidate: false,
      },
    });
  };
  // Hashtags in use offered as one is typed in the plain text, as when it
  // was written (roadmap row 78). The long editor offers its own.
  const mobile = useMediaQuery((theme) => { return theme.breakpoints.down('sm'); });
  const hashtags = useTextareaHashtags({ value: medium.content || '', onChange: changeBody, mobile });

  // A photo or a video is described; anything else has content.
  const bodyMissing = richText && !bodyOptional && !(medium.content || '').trim();
  // A short post holds 500, a link counted as 23 (roadmap row 144); an
  // article or a topic, what the long editor takes. An edit is held to it
  // too: a post longer already is shortened, or the edit cancelled.
  const most = richText ? CONTENT.MAX_LENGTH : LIMITS.POST_MAX;
  const length = richText ?
    (medium.content || '').trim().length :
    threadSplit.lengthOf((medium.content || '').trim());
  const bodyTooLong = length > most;

  // A photo post's pictures: final once posted, so only what each shows
  // and where its subject is change (the user, 2026-12-07). Told to the
  // form as `pictures`, the long editor's way, only once they differ.
  const isPhoto = utils.node.getNamespace(medium) === 'photos' && photoFiles.countOf(medium) > 0;
  const [pictures, setPictures] = useState(() => {
    return isPhoto ? photoFiles.fromMedium(medium) : [];
  });
  useEffect(() => {
    if (!isPhoto) {
      return;
    }
    handleOnChange({
      target: {
        name: 'pictures',
        value: photoFiles.isChanged(pictures, medium) ? photoFiles.toRequest(pictures) : null,
        type: 'text',
        required: false,
        willValidate: false,
      },
    });
  }, [pictures]);

  // An audio album's recordings' names (roadmap row 205): the recordings
  // themselves are final, as a photo post's pictures are. Told to the
  // form as `recordings` only once they differ and none is empty.
  const recordings = audioFiles.recordingsOf(medium.audio);
  const [names, setNames] = useState(() => {
    return recordings.map((each) => { return each.name; });
  });
  useEffect(() => {
    if (recordings.length === 0) {
      return;
    }
    const changed = names.some((name, at) => { return name.trim() !== recordings[at].name; });
    const filled = names.every((name) => { return name.trim() !== ''; });
    handleOnChange({
      target: {
        name: 'recordings',
        value: changed && filled ? names.map((name) => { return name.trim(); }) : null,
        type: 'text',
        required: false,
        willValidate: false,
      },
    });
  }, [names]);

  const viewer = useSelector((state) => { return state.session.viewer; });
  const onBluesky = useOnBluesky(viewer);
  const editStaysHere = onBluesky && Boolean(viewer) && medium.createdBy === viewer.id &&
    !utils.federation.isRemote(medium);

  return (
    <form onSubmit={handleOnSubmit} noValidate>
      <CardContent>
        {isPhoto &&
          <PhotoFilesEditor
            owner={medium.owner}
            items={pictures}
            onChange={setPictures}
            disabled={isFetching}
            fixed
          />}
        {recordings.length > 0 && names.map((name, at) => {
          const number = at + 1;
          return (
            <TextField
              // eslint-disable-next-line react/no-array-index-key
              key={at}
              variant="standard"
              value={name}
              onChange={(event) => {
                const { value } = event.target;
                setNames((current) => {
                  return current.map((each, index) => { return index === at ? value : each; });
                });
              }}
              label={i18n.t('audio:album.name', { number })}
              error={name.trim() === ''}
              helperText=" "
              fullWidth
              margin="dense"
              disabled={isFetching}
              required
              slotProps={{ htmlInput: { dir: 'auto', maxLength: 255 } }}
            />
          );
        })}
        {fields.title &&
          <TextField
            variant="standard"
            name="title"
            value={medium.title || ''}
            onChange={handleOnChange}
            label={i18n.t('composer:fields.title')}
            error={fields.title.error !== ''}
            helperText={fields.title.error || ' '}
            autoFocus
            fullWidth
            margin="normal"
            disabled={isFetching}
            required={!nameOptional}
            slotProps={{
              htmlInput: {
                dir: 'auto',
                maxLength: TITLE.MAX_LENGTH,
              },
            }}
          />}
        {fields.content && richText &&
          <LongEditor
            value={medium.content || ''}
            onChange={changeBody}
            label={i18n.t(bodyOptional ? 'composer:fields.description' : 'composer:fields.content')}
            required={!bodyOptional}
            error={bodyTooLong}
            helperText={bodyTooLong ? i18n.t('composer:tooLong', { count: most }) : ' '}
            disabled={isFetching}
            minHeight={280}
            // Under the page's bar, which is 56 pixels tall on a mobile.
            stickyTop={{ xs: 56, sm: 64 }}
            uploadAccess={medium.access || 'public'}
            withMedia={withMedia}
          />}
        {fields.content && !richText &&
          <TextField
            variant="standard"
            name="content"
            value={medium.content || ''}
            onChange={handleOnChange}
            onPaste={onBodyPaste}
            label={i18n.t(bodyOptional ? 'composer:fields.description' : 'composer:fields.content')}
            error={fields.content.error !== '' || bodyTooLong}
            helperText={fields.content.error ||
              (bodyTooLong ? i18n.t('composer:tooLong', { count: most }) : ' ')}
            multiline
            fullWidth
            margin="normal"
            disabled={isFetching}
            required={!bodyOptional}
            inputRef={hashtags.inputRef}
            slotProps={{
              htmlInput: {
                dir: 'auto',
                maxLength: CONTENT.MAX_LENGTH,
                ...hashtags.handlers,
              },
            }}
          />}
        {fields.content && !richText && <HashtagSuggestions {...hashtags.overlay} />}
        {/* A draft timeline's order, as Add timeline asks it; once
            published, the button among its views turns it over (the
            user, 2026-12-11). */}
        {orderable &&
          <TextField
            variant="standard"
            select
            name="newestFirst"
            fullWidth
            margin="normal"
            label={i18n.t('timelines:order.label')}
            value={medium.newestFirst ? 'newest' : 'oldest'}
            disabled={isFetching}
            onChange={(event) => {
              handleOnChange({
                target: {
                  name: 'newestFirst',
                  value: event.target.value === 'newest',
                  type: 'select',
                  required: false,
                  willValidate: false,
                },
              });
            }}
          >
            <MenuItem value="newest">{i18n.t('timelines:order.newest')}</MenuItem>
            <MenuItem value="oldest">{i18n.t('timelines:order.oldest')}</MenuItem>
          </TextField>}
        <LinkPreviewCard
          preview={linkPreview}
          onRemove={isFetching ? null : onLinkPreviewRemove}
        />
        {/* Bluesky only adds and deletes posts. For somebody whose posts
            go there, said before they change one. */}
        {editStaysHere &&
          <Typography variant="caption" color="textSecondary" component="p" sx={{ mt: 1 }}>
            {i18n.t('federation:composer.editStaysHereBluesky')}
          </Typography>}
      </CardContent>
      <CardActions sx={{ justifyContent: 'flex-end' }}>
        <Button
          fullWidth
          disabled={isFetching}
          onClick={handleCancel}
        >
          {i18n.t('actions:cancel')}
        </Button>
        <Button
          fullWidth
          type="submit"
          variant="contained"
          color="primary"
          disabled={isFetching || bodyMissing || bodyTooLong}
        >
          {i18n.t('actions:update')}
        </Button>
      </CardActions>
    </form>
  );
};

MediumFormEdit.propTypes = {
  // A photo or video post may have no title: the pictures or the video
  // are the post.
  nameOptional: PropTypes.bool,
  handleOnChange: PropTypes.func.isRequired,
  handleOnSubmit: PropTypes.func.isRequired,
  handleCancel: PropTypes.func.isRequired,
  fields: PropTypes.objectOf(PropTypes.any).isRequired,
  medium: MediumType.isRequired,
  isFetching: PropTypes.bool.isRequired,
  // A note's card for the first link in it, a way to save without it, and
  // word of a paste so a pasted link is looked up at once.
  linkPreview: PropTypes.object,
  onLinkPreviewRemove: PropTypes.func,
  onBodyPaste: PropTypes.func,
  // A video needs a title and may have nothing more said of it.
  bodyOptional: PropTypes.bool,
  // An article or a topic: its text in the editor it was written in.
  richText: PropTypes.bool,
  // Its media library too: an article, not a topic.
  withMedia: PropTypes.bool,
  // A draft timeline: its order, newest or oldest first, chosen here.
  orderable: PropTypes.bool,
};

export default MediumFormEdit;
