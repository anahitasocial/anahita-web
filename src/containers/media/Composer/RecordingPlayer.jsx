import React from 'react';
import PropTypes from 'prop-types';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';

import StopIcon from '@mui/icons-material/StopRounded';

import { COVER, WAVE_HEIGHT, Waveform } from '../../../components/AudioPlayer';
import useWidth from '../../../components/useWidth';
import { barsFor } from '../../messages/VoiceNote';
import i18n from '../../../languages';
import ActorType from '../../../proptypes/Actor';
import utils from '../../../utils';
import audioPlayer from '../../../utils/audioPlayer';

// While a sound is recorded (roadmap row 184), the player it will be: the
// writer's photo with a round stop button over it, and the waveform
// growing from the left as they speak, from how loud the microphone is
// (useVoiceRecorder's `levels`). It looks as a message's voice note does
// while it is recorded, one system (2026-12-27): the waveform in a pill of
// the theme's secondary colour, its bars as thin as a voice note's
// bubble's, and they and the stop button in that colour's text colour;
// never red, which would make somebody nervous. Under it, the time, and
// Cancel. Stopped, it becomes the listen-back player in the same place.
const RecordingPlayer = ({ recorder, writer }) => {
  const photo = utils.node.getAvatarURL(writer, 'large');
  const [wave, width] = useWidth();
  const drawn = audioPlayer.recordingBars(recorder.levels, barsFor(width)).map((level) => {
    return Math.max(0.06, level / 255);
  });

  return (
    <Box sx={{
      display: 'flex', alignItems: 'center', gap: 2, mt: 1,
    }}
    >
      <Box
        sx={{
          position: 'relative',
          width: COVER,
          height: COVER,
          flexShrink: 0,
          borderRadius: 1,
          overflow: 'hidden',
          bgcolor: 'action.hover',
        }}
      >
        {photo &&
          <Box
            component="img"
            src={photo}
            alt=""
            sx={{
              display: 'block', width: '100%', height: '100%', objectFit: 'cover',
            }}
          />}
        <IconButton
          onClick={recorder.stop}
          aria-label={i18n.t('composer:recordDone')}
          sx={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: 48,
            height: 48,
            bgcolor: 'secondary.contrastText',
            color: 'secondary.main',
            boxShadow: 2,
            '&:hover': { bgcolor: 'secondary.contrastText', opacity: 0.85 },
          }}
        >
          <StopIcon fontSize="large" />
        </IconButton>
      </Box>
      <Box sx={{ flexGrow: 1, minWidth: 0, position: 'relative' }}>
        <Box sx={{
          py: 1, px: 1.5, borderRadius: '18px', bgcolor: 'secondary.main',
        }}
        >
          <Box ref={wave} sx={{ height: WAVE_HEIGHT }}>
            <Waveform drawn={drawn} played={1} color="secondary" inverse />
          </Box>
        </Box>
        {/* The time and Cancel hang under the waveform, which is centred
            on the button, as the player's times are. */}
        <Box sx={{
          position: 'absolute',
          top: '100%',
          left: 0,
          right: 0,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          mt: 0.5,
        }}
        >
          <Typography
            variant="caption"
            color="textSecondary"
            role="timer"
            sx={{ fontVariantNumeric: 'tabular-nums' }}
          >
            {`${i18n.t('composer:recording')} ${audioPlayer.clock(recorder.seconds)}`}
          </Typography>
          <Button size="small" onClick={recorder.cancel} sx={{ minWidth: 0, py: 0 }}>
            {i18n.t('actions:cancel')}
          </Button>
        </Box>
      </Box>
    </Box>
  );
};

RecordingPlayer.propTypes = {
  // What useVoiceRecorder gives.
  recorder: PropTypes.shape({
    levels: PropTypes.arrayOf(PropTypes.number),
    seconds: PropTypes.number,
    stop: PropTypes.func,
    cancel: PropTypes.func,
  }).isRequired,
  writer: ActorType.isRequired,
};

export default RecordingPlayer;
