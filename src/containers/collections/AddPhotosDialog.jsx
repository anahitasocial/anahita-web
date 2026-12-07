import React, { useRef, useState } from 'react';
import PropTypes from 'prop-types';

import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  TouchSensor,
  closestCenter,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  SortableContext,
  rectSortingStrategy,
  sortableKeyboardCoordinates,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import ButtonBase from '@mui/material/ButtonBase';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import IconButton from '@mui/material/IconButton';
import LinearProgress from '@mui/material/LinearProgress';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import useMediaQuery from '@mui/material/useMediaQuery';
import AddPhotoIcon from '@mui/icons-material/AddPhotoAlternateOutlined';
import CloseIcon from '@mui/icons-material/Close';
import ErrorIcon from '@mui/icons-material/ErrorOutlineOutlined';
import PhotoIcon from '@mui/icons-material/PhotoOutlined';

import i18n from '../../languages';
import { PHOTO_TYPES } from '../../utils/preparePhoto';
import {
  addPhotos, DONE, FAILED, GOING, PICKED,
} from './useAlbumUpload';

// What a photo is called to somebody who cannot see it: its file's name.
const nameOf = (photo) => { return (photo && photo.file && photo.file.name) || ''; };

// Where a photo is, in words, once it is sent.
const stateOf = (photo) => {
  if (photo.state === DONE) {
    return i18n.t('albums:upload.state.done');
  }
  if (photo.state === FAILED) {
    return i18n.t(`albums:upload.state.${photo.reason || 'failed'}`);
  }
  if (photo.state === GOING) {
    return i18n.t('albums:upload.state.going', { percent: photo.percent });
  }
  return i18n.t('albums:upload.state.waiting');
};

// One photo, a square, dragged anywhere on it into its place while the
// order is chosen, with × to take it out; once sent, its own bar.
const Tile = ({ photo, ordering, onRemove }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: photo.key, disabled: !ordering });
  const [broken, setBroken] = useState(!photo.src);
  const name = nameOf(photo);
  const failed = photo.state === FAILED;
  let cursor = 'default';
  if (ordering) {
    cursor = isDragging ? 'grabbing' : 'grab';
  }

  return (
    <Box
      ref={setNodeRef}
      component="li"
      sx={{
        position: 'relative',
        aspectRatio: '1',
        borderRadius: 1,
        overflow: 'hidden',
        bgcolor: 'action.hover',
        transform: CSS.Translate.toString(transform),
        transition,
        zIndex: isDragging ? 1 : 'auto',
        boxShadow: isDragging ? 8 : 0,
      }}
    >
      <Box
        {...(ordering ? attributes : {})}
        {...(ordering ? listeners : {})}
        aria-label={ordering ?
          i18n.t('albums:arrange.handle', { name }) :
          `${name}: ${stateOf(photo)}`}
        role={ordering ? 'button' : 'img'}
        sx={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          touchAction: ordering ? 'none' : 'auto',
          cursor,
          '&:focus-visible': { outline: 2, outlineColor: 'primary.main', outlineOffset: -2 },
        }}
      >
        {broken ?
          // A failure's own mark stands in its place.
          !failed && <PhotoIcon color="disabled" /> :
          <Box
            component="img"
            src={photo.src}
            alt=""
            draggable={false}
            onError={() => { setBroken(true); }}
            sx={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              display: 'block',
              opacity: failed ? 0.4 : 1,
            }}
          />}
      </Box>
      {failed &&
        <ErrorIcon
          color="error"
          sx={{
            position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)',
          }}
        />}
      {failed && photo.reason &&
        <Typography
          variant="caption"
          aria-hidden
          sx={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 4,
            px: 1,
            textAlign: 'center',
            lineHeight: 1.2,
          }}
        >
          {stateOf(photo)}
        </Typography>}
      {ordering &&
        <IconButton
          size="small"
          aria-label={i18n.t('albums:upload.remove', { name })}
          onClick={() => { onRemove(photo.key); }}
          sx={{
            position: 'absolute',
            top: 4,
            right: 4,
            color: 'common.white',
            bgcolor: 'rgba(0, 0, 0, 0.5)',
            '&:hover': { bgcolor: 'rgba(0, 0, 0, 0.7)' },
          }}
        >
          <CloseIcon fontSize="small" />
        </IconButton>}
      {!ordering &&
        <LinearProgress
          variant="determinate"
          value={failed ? 100 : photo.percent}
          color={failed ? 'error' : 'primary'}
          aria-hidden
          sx={{
            position: 'absolute', left: 0, right: 0, bottom: 0, height: 4,
          }}
        />}
    </Box>
  );
};

Tile.propTypes = {
  photo: PropTypes.shape({
    key: PropTypes.string.isRequired,
    src: PropTypes.string,
    state: PropTypes.string.isRequired,
    percent: PropTypes.number,
    reason: PropTypes.string,
    file: PropTypes.object,
  }).isRequired,
  ordering: PropTypes.bool.isRequired,
  onRemove: PropTypes.func.isRequired,
};

// Add photos (roadmap row 66; the user, 2026-12-07): those picked or
// dropped on an album, as squares, dragged into the order they go in, by
// a finger, a mouse or the keyboard, taken out with ×, or added to with
// the + after them. Nothing is sent until Upload. Then each square has
// its own bar; the dialog may be closed while they go. Full screen on a
// mobile.
const AddPhotosDialog = ({ album, upload }) => {
  const mobile = useMediaQuery((theme) => { return theme.breakpoints.down('sm'); });
  const picker = useRef(null);
  const {
    photos, ordering, running, failed, retryable, progress,
  } = upload;

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 150, tolerance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const byKey = {};
  photos.forEach((photo) => { byKey[photo.key] = photo; });
  const keys = photos.map((photo) => { return photo.key; });
  const named = (key) => { return nameOf(byKey[key]); };
  const placeOf = (key) => { return keys.indexOf(key) + 1; };

  // What a screen reader is told, in the viewer's language: as Arrange.
  const accessibility = {
    screenReaderInstructions: { draggable: i18n.t('albums:arrange.instructions') },
    announcements: {
      onDragStart: ({ active }) => {
        return i18n.t('albums:arrange.picked', { name: named(active.id) });
      },
      onDragOver: ({ active, over }) => {
        return over ?
          i18n.t('albums:arrange.over', { name: named(active.id), place: placeOf(over.id) }) :
          undefined;
      },
      onDragEnd: ({ active, over }) => {
        return i18n.t('albums:arrange.dropped', {
          name: named(active.id),
          place: placeOf(over ? over.id : active.id),
        });
      },
      onDragCancel: ({ active }) => {
        return i18n.t('albums:arrange.cancelled', { name: named(active.id) });
      },
    },
  };

  // What the line over the squares says: how to order them, how far they
  // have got, or how many did not go in.
  let explain = i18n.t('albums:upload.explain');
  if (running) {
    explain = i18n.t('albums:upload.progress', progress);
  } else if (!ordering && retryable > 0) {
    explain = i18n.t('albums:upload.some', { count: retryable });
  } else if (!ordering && failed > 0) {
    explain = i18n.t('albums:upload.refused', { count: failed });
  }

  const titleId = `album-add-photos-title-${album.id}`;
  const more = i18n.t('albums:upload.more');

  return (
    <Dialog
      open
      onClose={upload.close}
      fullScreen={mobile}
      fullWidth
      maxWidth="sm"
      aria-labelledby={titleId}
    >
      <DialogTitle id={titleId}>
        {i18n.t('albums:upload.add')}
      </DialogTitle>
      <DialogContent dividers>
        <Typography
          variant="body2"
          color="text.secondary"
          role={ordering ? undefined : 'status'}
          sx={{ pb: 2 }}
        >
          {explain}
        </Typography>
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={({ active, over }) => { upload.move(active.id, over && over.id); }}
          accessibility={accessibility}
        >
          <SortableContext items={keys} strategy={rectSortingStrategy}>
            <Box
              component="ol"
              sx={{
                listStyle: 'none',
                m: 0,
                p: 0,
                display: 'grid',
                gridTemplateColumns: { xs: 'repeat(3, minmax(0, 1fr))', sm: 'repeat(4, minmax(0, 1fr))' },
                gap: 1,
              }}
            >
              {photos.map((photo) => {
                return (
                  <Tile
                    key={photo.key}
                    photo={photo}
                    ordering={ordering && photo.state === PICKED}
                    onRemove={upload.remove}
                  />
                );
              })}
              {ordering &&
                <Box component="li" sx={{ aspectRatio: '1' }}>
                  <Tooltip title={more}>
                    <ButtonBase
                      aria-label={more}
                      onClick={() => { picker.current.click(); }}
                      sx={{
                        width: '100%',
                        height: '100%',
                        borderRadius: 1,
                        border: 1,
                        borderStyle: 'dashed',
                        borderColor: 'divider',
                        color: 'text.secondary',
                      }}
                    >
                      <AddPhotoIcon />
                    </ButtonBase>
                  </Tooltip>
                </Box>}
            </Box>
          </SortableContext>
        </DndContext>
        <input
          ref={picker}
          type="file"
          accept={PHOTO_TYPES.join(',')}
          multiple
          hidden
          onChange={(event) => {
            addPhotos(album.id, event.target.files);
            picker.current.value = '';
          }}
        />
      </DialogContent>
      <DialogActions>
        {ordering &&
          <>
            <Button fullWidth onClick={upload.close}>
              {i18n.t('actions:cancel')}
            </Button>
            <Button
              fullWidth
              variant="contained"
              onClick={upload.start}
              disabled={photos.length === 0}
            >
              {i18n.t('actions:upload')}
            </Button>
          </>}
        {(running || (!ordering && retryable === 0)) &&
          <Button onClick={upload.close}>
            {i18n.t('actions:close')}
          </Button>}
        {!ordering && !running && retryable > 0 &&
          <>
            <Button fullWidth onClick={upload.close}>
              {i18n.t('actions:close')}
            </Button>
            <Button fullWidth variant="contained" onClick={upload.retry}>
              {i18n.t('albums:upload.retry')}
            </Button>
          </>}
      </DialogActions>
    </Dialog>
  );
};

AddPhotosDialog.propTypes = {
  album: PropTypes.shape({
    id: PropTypes.number.isRequired,
  }).isRequired,
  upload: PropTypes.shape({
    photos: PropTypes.arrayOf(PropTypes.object).isRequired,
    ordering: PropTypes.bool.isRequired,
    running: PropTypes.bool.isRequired,
    failed: PropTypes.number.isRequired,
    retryable: PropTypes.number.isRequired,
    progress: PropTypes.shape({ done: PropTypes.number, total: PropTypes.number }).isRequired,
    move: PropTypes.func.isRequired,
    remove: PropTypes.func.isRequired,
    start: PropTypes.func.isRequired,
    retry: PropTypes.func.isRequired,
    close: PropTypes.func.isRequired,
  }).isRequired,
};

export default AddPhotosDialog;
