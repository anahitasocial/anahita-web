import React, { useEffect, useRef, useState } from 'react';
import PropTypes from 'prop-types';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Dialog from '@mui/material/Dialog';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import i18n from '../languages';
import focal from '../utils/focal';

// How far one press of an arrow key moves the point: a twentieth of the
// picture.
const STEP = 0.1;

// Where a picture's subject is, set by tapping it (roadmap row 136): the
// whole picture with a ring where the point is, and beside it the shapes
// the picture will be cut to, as they will look, moving as the point does.
// The arrow keys move it too. One dialog for every picture: a photo of a
// post, a cover, a profile photo.
const FocalPointDialog = ({
  open,
  src,
  value = focal.MIDDLE,
  shapes,
  onClose,
  onSave,
  saving = false,
}) => {
  const [point, setPoint] = useState(value);
  const picture = useRef(null);

  useEffect(() => {
    if (open) {
      setPoint(focal.isPoint(value) ? value : focal.MIDDLE);
    }
  }, [open, value && value[0], value && value[1]]);

  const place = (event) => {
    const box = picture.current && picture.current.getBoundingClientRect();
    if (!box || !box.width || !box.height) {
      return;
    }
    setPoint(focal.fromShare(
      (event.clientX - box.left) / box.width,
      (event.clientY - box.top) / box.height,
    ));
  };

  const keys = {
    ArrowLeft: [-STEP, 0],
    ArrowRight: [STEP, 0],
    ArrowUp: [0, STEP],
    ArrowDown: [0, -STEP],
  };

  const [across, down] = focal.toShare(point);
  const at = focal.position(point);

  return (
    <Dialog
      open={open}
      onClose={saving ? undefined : onClose}
      fullWidth
      maxWidth="sm"
      aria-labelledby="focal-point-title"
    >
      <DialogTitle id="focal-point-title">
        {i18n.t('media:focal.title')}
      </DialogTitle>
      <DialogContent>
        <Stack spacing={2}>
          {/* The whole picture, its own shape, as large as fits. A tap
          anywhere on it puts the point there. */}
          <Box sx={{
            display: 'flex', justifyContent: 'center', bgcolor: 'action.hover', borderRadius: 1,
          }}
          >
            <Box
              ref={picture}
              role="application"
              tabIndex={0}
              aria-label={i18n.t('media:focal.help')}
              aria-describedby="focal-point-help"
              onPointerDown={(event) => {
                if (!saving) {
                  place(event);
                }
              }}
              onKeyDown={(event) => {
                const step = keys[event.key];
                if (step && !saving) {
                  event.preventDefault();
                  setPoint(focal.nudge(point, step[0], step[1]));
                }
              }}
              sx={{
                position: 'relative',
                lineHeight: 0,
                cursor: 'crosshair',
                touchAction: 'none',
                outlineOffset: 2,
              }}
            >
              <Box
                component="img"
                src={src}
                alt=""
                draggable={false}
                sx={{
                  display: 'block',
                  maxWidth: '100%',
                  maxHeight: '48dvh',
                  userSelect: 'none',
                  borderRadius: 1,
                }}
              />
              {/* The point: a ring, white with a dark edge, so it reads on
              any picture. */}
              <Box
                aria-hidden
                sx={{
                  position: 'absolute',
                  left: `${across * 100}%`,
                  top: `${down * 100}%`,
                  width: 32,
                  height: 32,
                  ml: '-16px',
                  mt: '-16px',
                  borderRadius: '50%',
                  border: '3px solid',
                  borderColor: 'common.white',
                  boxShadow: '0 0 0 1px rgba(0, 0, 0, 0.6), inset 0 0 0 1px rgba(0, 0, 0, 0.6)',
                  pointerEvents: 'none',
                }}
              />
            </Box>
          </Box>
          {/* The shapes it is cut to, side by side, as they will be. */}
          <Stack direction="row" spacing={1} aria-hidden>
            {shapes.map((shape) => {
              return (
                <Box
                  key={`${shape.ratio}-${shape.round ? 'round' : 'square'}`}
                  component="img"
                  src={src}
                  alt=""
                  draggable={false}
                  sx={{
                    display: 'block',
                    height: 64,
                    aspectRatio: shape.ratio,
                    objectFit: 'cover',
                    objectPosition: at,
                    borderRadius: shape.round ? '50%' : 1,
                    minWidth: 0,
                  }}
                />
              );
            })}
          </Stack>
          <Typography id="focal-point-help" variant="body2" color="textSecondary">
            {i18n.t('media:focal.help')}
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
                onSave(point);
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

FocalPointDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  // The picture, at a size that shows it whole.
  src: PropTypes.string.isRequired,
  // Where its subject is now, [x, y] (utils/focal).
  value: PropTypes.arrayOf(PropTypes.number),
  // The shapes it is cut to: how wide to how tall, as CSS aspect-ratio
  // ("3 / 1"), and whether round.
  shapes: PropTypes.arrayOf(PropTypes.shape({
    ratio: PropTypes.string.isRequired,
    round: PropTypes.bool,
  })).isRequired,
  onClose: PropTypes.func.isRequired,
  // Given the point chosen.
  onSave: PropTypes.func.isRequired,
  saving: PropTypes.bool,
};

export default FocalPointDialog;
