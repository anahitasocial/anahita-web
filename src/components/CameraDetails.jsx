import React, { useState } from 'react';
import PropTypes from 'prop-types';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import CameraIcon from '@mui/icons-material/PhotoCameraOutlined';

import i18n from '../languages';
import cameraDetails from '../utils/cameraDetails';

// How a photo was taken, on its post's own page (roadmap row 192): one
// line under the picture, the camera and its settings, which opens a small
// dialog with each of them named: small on a mobile too, where a few short
// rows on a whole screen read as empty. Only where its author shares them, or as
// the server it came from sent them; nothing at all otherwise.

// The rows of the dialog: each named, in the order photographers read them.
const rowsOf = (camera) => {
  const rows = [
    ['lens', camera.lens],
    ['focalLength', cameraDetails.focalLength(camera)],
    ['focalLength35', cameraDetails.focalLength35(camera)],
    ['aperture', cameraDetails.aperture(camera)],
    ['shutter', cameraDetails.shutter(camera)],
    ['iso', camera.iso ? String(camera.iso) : ''],
  ];
  if (typeof camera.flash === 'boolean') {
    rows.push(['flash', i18n.t(camera.flash ? 'photos:camera.fired' : 'photos:camera.notFired')]);
  }
  rows.push(['taken', cameraDetails.takenOf(camera, 'LLL')]);
  return rows.filter(([, value]) => {
    return Boolean(value);
  });
};

const CameraDetails = ({ camera = null }) => {
  const [open, setOpen] = useState(false);

  if (!cameraDetails.hasAny(camera)) {
    return null;
  }

  const name = cameraDetails.nameOf(camera);
  const line = [name, ...cameraDetails.settingsOf(camera)].filter(Boolean).join(' · ');
  const title = name || i18n.t('photos:camera.title');

  return (
    <>
      <Box sx={{ px: 1, pt: 1 }}>
        <Button
          size="small"
          color="inherit"
          startIcon={<CameraIcon />}
          onClick={() => {
            setOpen(true);
          }}
          aria-haspopup="dialog"
          aria-label={`${i18n.t('photos:camera.title')}: ${line || title}`}
          sx={{
            maxWidth: '100%',
            px: 1,
            color: 'text.secondary',
            textTransform: 'none',
            fontWeight: 400,
            justifyContent: 'flex-start',
          }}
        >
          <Typography variant="body2" component="span" noWrap>
            {line || title}
          </Typography>
        </Button>
      </Box>
      <Dialog
        open={open}
        onClose={() => {
          setOpen(false);
        }}
        fullWidth
        maxWidth="xs"
        aria-labelledby="camera-details-title"
      >
        <DialogTitle id="camera-details-title" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <CameraIcon color="action" />
          <Box component="span" sx={{ minWidth: 0 }}>{title}</Box>
        </DialogTitle>
        <DialogContent dividers>
          <Stack component="dl" spacing={1} sx={{ m: 0 }}>
            {rowsOf(camera).map(([key, value]) => {
              return (
                <Stack key={key} direction="row" spacing={2} sx={{ justifyContent: 'space-between' }}>
                  <Typography component="dt" variant="body2" color="textSecondary">
                    {i18n.t(`photos:camera.${key}`)}
                  </Typography>
                  <Typography component="dd" variant="body2" dir="auto" sx={{ m: 0, minWidth: 0, textAlign: 'end' }}>
                    {value}
                  </Typography>
                </Stack>
              );
            })}
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => {
              setOpen(false);
            }}
          >
            {i18n.t('commons:close')}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

CameraDetails.propTypes = {
  // As the services answer it on a photo post's file.
  camera: PropTypes.shape({
    make: PropTypes.string,
    model: PropTypes.string,
    lens: PropTypes.string,
    focalLength: PropTypes.number,
    focalLength35Mm: PropTypes.number,
    aperture: PropTypes.number,
    shutter: PropTypes.string,
    iso: PropTypes.number,
    flash: PropTypes.bool,
    takenAt: PropTypes.string,
  }),
};

export default CameraDetails;
