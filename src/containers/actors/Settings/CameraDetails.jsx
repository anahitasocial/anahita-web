import React from 'react';
import PropTypes from 'prop-types';

import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardHeader from '@mui/material/CardHeader';
import FormControlLabel from '@mui/material/FormControlLabel';
import Switch from '@mui/material/Switch';
import Typography from '@mui/material/Typography';

import api from '../../../api';
import i18n from '../../../languages';
import useSaveSetting, { forNamespace } from './useSaveSetting';

// Whether this person shares how their photos were taken (roadmap row
// 192): the camera and lens, focal length, aperture, shutter, ISO, flash
// and when, read from each photo as it is uploaded, never where it was
// taken. Off until they turn it on; while it is off, none of it is shown
// or sent. For people only: the photos are theirs, wherever they post them.
//
// Saved as soon as it is switched: one choice, with nothing else to send
// along with it.
const ActorsSettingsCameraDetails = ({ namespace }) => {
  const { actor, isSaving, save } = useSaveSetting(namespace);

  const handleChange = (event) => {
    const shared = event.target.checked;

    save(() => {
      return api.cameraDetails.edit(actor, shared);
    }, {
      saved: 'photos:camera.saved',
      notSaved: 'photos:camera.notSaved',
    });
  };

  return (
    <Card>
      <CardHeader title={i18n.t('photos:camera.title')} />
      <CardContent sx={{ pt: 0 }}>
        <FormControlLabel
          control={
            <Switch
              checked={Boolean(actor.cameraDetails)}
              onChange={handleChange}
              disabled={isSaving}
            />
          }
          label={i18n.t('photos:camera.label')}
        />
        <Typography variant="body2" color="textSecondary" sx={{ mt: 1 }}>
          {i18n.t('photos:camera.help')}
        </Typography>
        <Typography variant="body2" color="textSecondary" sx={{ mt: 1 }}>
          {i18n.t('photos:camera.kept')}
        </Typography>
      </CardContent>
    </Card>
  );
};

ActorsSettingsCameraDetails.propTypes = {
  namespace: PropTypes.string.isRequired,
};

export default forNamespace(ActorsSettingsCameraDetails);
