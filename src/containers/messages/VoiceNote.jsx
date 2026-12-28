import React, { useEffect, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import Slider from '@mui/material/Slider';
import Typography from '@mui/material/Typography';
import PauseIcon from '@mui/icons-material/PauseRounded';
import PlayIcon from '@mui/icons-material/PlayArrowRounded';

import { Waveform, WAVE_HEIGHT } from '../../components/AudioPlayer';
import useWidth from '../../components/useWidth';
import audioPlayer from '../../utils/audioPlayer';
import messagePhotos from '../../utils/messagePhotos';
import i18n from '../../languages';

// The bars of a voice note's waveform: one for each the server measures.
const BARS = 48;

// How far apart they are, in pixels, in a bubble: wherever a voice note's
// waveform is drawn wider, as in the line it is recorded in, it has as many
// as fit at this step, so that its bars are as thin as a bubble's.
export const BAR_STEP = 3.3;

// The bars that fit in a width, at a bubble's step; a bubble's own until
// the width is known.
export const barsFor = (width) => {
  return width > 0 ? Math.max(12, Math.floor(width / BAR_STEP)) : BARS;
};

// A voice note in a bubble (roadmap row 256): play and pause, the waveform
// as an audio post's player draws it (AudioPlayer.jsx), which is also where
// one taps or drags to go to a place, and the time: its length, then how
// long is left as it plays. Nothing moves as it loads: the waveform and the
// length come with the message, before the sound. One sound plays at a time
// in the app (utils/audioPlayer). The file is asked for only when played,
// at the app's own API base, with the viewer's sign-in
// (messagePhotos.local); one being sent plays the browser's own copy.
const VoiceNote = ({
  voiceNote, mine = false, sending = false, fill = false,
}) => {
  const [wave, width] = useWidth();
  const element = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [length, setLength] = useState(Number(voiceNote.duration) || 0);
  const drawn = audioPlayer.bars(voiceNote.peaks, fill ? barsFor(width) : BARS);
  const reached = length > 0 ? Math.min(1, time / length) : 0;
  const source = voiceNote.previewUrl || messagePhotos.local(voiceNote.url);

  useEffect(() => {
    const audio = element.current;
    return () => {
      if (audio) {
        audio.pause();
        audioPlayer.stopped(audio);
      }
    };
  }, []);

  const toggle = () => {
    const audio = element.current;
    if (!audio || !source) {
      return;
    }
    if (audio.paused) {
      audioPlayer.started(audio);
      audio.play().catch(() => { setPlaying(false); });
    } else {
      audio.pause();
    }
  };

  const label = playing ? i18n.t('messages:chat.pause') : i18n.t('messages:chat.play');
  const color = mine ? 'primary.contrastText' : 'text.primary';
  return (
    <Box sx={{
      display: 'flex', alignItems: 'center', gap: 1, width: fill ? '100%' : 240, maxWidth: '100%',
    }}
    >
      <audio
        ref={element}
        src={source || undefined}
        preload="none"
        onPlay={() => { setPlaying(true); }}
        onPause={() => { setPlaying(false); audioPlayer.stopped(element.current); }}
        onEnded={() => { setPlaying(false); setTime(0); audioPlayer.stopped(element.current); }}
        onTimeUpdate={(event) => { setTime(event.currentTarget.currentTime); }}
        onLoadedMetadata={(event) => {
          const known = event.currentTarget.duration;
          if (Number.isFinite(known) && known > 0) {
            setLength(known);
          }
        }}
      >
        <track kind="captions" />
      </audio>
      <IconButton
        size="small"
        edge="start"
        aria-label={label}
        title={label}
        disabled={sending || !source}
        onClick={toggle}
        sx={{ color, '&.Mui-disabled': { color, opacity: 0.6 } }}
      >
        {playing ? <PauseIcon /> : <PlayIcon />}
      </IconButton>
      <Box
        ref={wave}
        sx={{
          flexGrow: 1, minWidth: 0, position: 'relative', height: WAVE_HEIGHT,
        }}
      >
        <Waveform drawn={drawn} played={reached} inverse={mine} />
        <Slider
          value={time}
          min={0}
          max={length || 1}
          step={0.1}
          disabled={sending || !source}
          onChange={(event, value) => {
            const audio = element.current;
            if (audio) {
              audio.currentTime = value;
            }
            setTime(value);
          }}
          aria-label={i18n.t('messages:chat.voicePosition')}
          getAriaValueText={(value) => { return audioPlayer.clock(value); }}
          sx={{
            position: 'absolute',
            inset: 0,
            height: '100%',
            '&&': { p: 0, boxSizing: 'border-box' },
            '@media (pointer: coarse)': { '&&': { p: 0 } },
            color: 'transparent',
            '& .MuiSlider-rail, & .MuiSlider-track': { opacity: 0 },
            '& .MuiSlider-thumb': {
              width: 2,
              height: WAVE_HEIGHT,
              borderRadius: 1,
              bgcolor: color,
              opacity: reached > 0 ? 1 : 0,
              boxShadow: 'none',
              '&::before': { boxShadow: 'none' },
              '&:hover, &.Mui-focusVisible, &.Mui-active': { boxShadow: 'none' },
            },
          }}
        />
      </Box>
      <Typography
        variant="caption"
        sx={{
          color, opacity: 0.85, fontVariantNumeric: 'tabular-nums', minWidth: 32, textAlign: 'right',
        }}
      >
        {audioPlayer.clock(Math.ceil(playing || time > 0 ? length - time : length))}
      </Typography>
    </Box>
  );
};

VoiceNote.propTypes = {
  // As the API sends it: its length in seconds, its waveform and its
  // address; or, while it is sent, the browser's copy.
  voiceNote: PropTypes.shape({
    duration: PropTypes.number,
    peaks: PropTypes.arrayOf(PropTypes.number),
    url: PropTypes.string,
    previewUrl: PropTypes.string,
  }).isRequired,
  // One's own, on the theme's colour.
  mine: PropTypes.bool,
  sending: PropTypes.bool,
  // As wide as where it is, with as many bars as fit, as in the line a
  // voice note is recorded in, to be heard before it is sent.
  fill: PropTypes.bool,
};

export default VoiceNote;
