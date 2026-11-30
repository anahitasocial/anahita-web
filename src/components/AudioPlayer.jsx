import React, { useEffect, useRef, useState } from 'react';
import PropTypes from 'prop-types';

import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import ListSubheader from '@mui/material/ListSubheader';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Slider from '@mui/material/Slider';
import Typography from '@mui/material/Typography';

import PauseIcon from '@mui/icons-material/PauseRounded';
import PlayIcon from '@mui/icons-material/PlayArrowRounded';
import CheckIcon from '@mui/icons-material/Check';
import SettingsIcon from '@mui/icons-material/SettingsOutlined';

import MenuItemLabel from './MenuItemLabel';

import i18n from '../languages';
import audioPlayer from '../utils/audioPlayer';
import utils from '../utils';
import videos from '../utils/videos';

// An audio post's sound (roadmap rows 137 and 184): our own player, in place
// of the browser's, phone first.
//
// The cover, square, with a round play button over it in the theme's
// colour; beside it the waveform, which is the progress bar: what has played
// in the theme's colour and the rest in grey, tapped or dragged to go to a
// place. Under it, the time played and the time left. The waveform is drawn
// from the peaks the worker measured; a sound from before they were
// measured has even bars. Speed is chosen behind the cog at the end of its
// times, for every sound (utils/audioPlayer).
//
// MUI's Slider lies over the waveform, unseen: it takes the taps, the drags
// and the arrow keys, and tells a screen reader where the sound is. Nothing
// moves as it loads: every part has its size before the sound or the cover
// arrives. One sound plays at a time, and it goes on playing when scrolled
// out of view, as a sound is listened to while reading on. The file is at an
// address of the API's that asks, every time, whether this viewer may hear
// the post.
// The cover's side: room above and below the waveform for its times.
export const COVER = { xs: 80, sm: 88 };
export const WAVE_HEIGHT = 40;

// The bars, drawn: what has played in `color`, the rest in grey. Also the
// waveform drawn while a sound is recorded (Composer/RecordingPlayer.jsx).
export const Waveform = ({ drawn, played, color = 'primary' }) => {
  const width = drawn.length * 2;
  const reached = played * drawn.length;
  return (
    <Box
      component="svg"
      viewBox={`0 0 ${width} ${WAVE_HEIGHT}`}
      preserveAspectRatio="none"
      aria-hidden="true"
      sx={{ display: 'block', width: '100%', height: WAVE_HEIGHT }}
    >
      {drawn.map((level, i) => {
        const height = Math.max(2, level * WAVE_HEIGHT);
        return (
          <Box
            component="rect"
            // eslint-disable-next-line react/no-array-index-key
            key={i}
            x={i * 2 + 0.25}
            y={(WAVE_HEIGHT - height) / 2}
            width={1.5}
            height={height}
            rx={0.75}
            sx={{
              fill: (theme) => {
                return i < reached ?
                  theme.palette[color].main :
                  theme.palette.action.disabled;
              },
            }}
          />
        );
      })}
    </Box>
  );
};

Waveform.propTypes = {
  drawn: PropTypes.arrayOf(PropTypes.number).isRequired,
  played: PropTypes.number.isRequired,
  // The theme's colour for what has played: `error`, red, while recording.
  color: PropTypes.string,
};

const AudioPlayer = ({
  audio = null, title = '', padded = true, post = null,
}) => {
  const element = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [length, setLength] = useState((audio && audio.duration) || 0);
  // The player's own settings, behind its cog (the user, 2026-11-29): the
  // speed, for every sound.
  const [settingsAt, setSettingsAt] = useState(null);
  const [speed, setSpeed] = useState(audioPlayer.speed);

  // The speed chosen in a post's menu, for every sound.
  useEffect(() => {
    const listen = (event) => {
      setSpeed(event.detail);
      if (element.current) {
        element.current.playbackRate = event.detail;
      }
    };
    window.addEventListener(audioPlayer.SPEED_EVENT, listen);
    return () => {
      window.removeEventListener(audioPlayer.SPEED_EVENT, listen);
      audioPlayer.stopped(element.current);
    };
  }, []);

  if (!audio || !audio.url) {
    return null;
  }

  // The cover its author gave it, the file's own, or the author's profile
  // photo (phase 2).
  const { src: cover } = audioPlayer.picture(post, audio, {
    cover: (node) => { return utils.node.getCoverURL(node, 'medium'); },
    file: videos.urlOf,
    avatar: (actor) => { return utils.node.getAvatarURL(actor, 'large'); },
  });
  const drawn = audioPlayer.bars(audio.peaks);
  const played = length > 0 ? Math.min(1, time / length) : 0;

  const toggle = () => {
    const sound = element.current;
    if (!sound) {
      return;
    }
    if (sound.paused) {
      sound.playbackRate = audioPlayer.speed();
      audioPlayer.started(sound);
      sound.play().catch(() => {
        setIsPlaying(false);
      });
    } else {
      sound.pause();
    }
  };

  const seek = (seconds) => {
    const sound = element.current;
    if (!sound || !length) {
      return;
    }
    const to = Math.max(0, Math.min(length, seconds));
    sound.currentTime = to;
    setTime(to);
  };

  const label = isPlaying ? i18n.t('videos:player.pause') : i18n.t('videos:player.play');

  return (
    <Box sx={{
      display: 'flex', alignItems: 'center', gap: 2, px: padded ? 2 : 0, py: padded ? 1 : 0,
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
        {cover &&
          <Box
            component="img"
            src={cover}
            alt=""
            loading="lazy"
            sx={{
              display: 'block', width: '100%', height: '100%', objectFit: 'cover',
            }}
          />}
        <IconButton
          onClick={toggle}
          aria-label={title ? `${label}: ${title}` : label}
          sx={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: 48,
            height: 48,
            bgcolor: 'primary.main',
            color: 'primary.contrastText',
            boxShadow: 2,
            '&:hover': { bgcolor: 'primary.dark' },
          }}
        >
          {isPlaying ? <PauseIcon fontSize="large" /> : <PlayIcon fontSize="large" />}
        </IconButton>
      </Box>
      {/* The waveform is centred on the play button (the user,
          2026-11-29); its times hang under it, and take no part in
          centring it. */}
      <Box sx={{ flexGrow: 1, minWidth: 0, position: 'relative' }}>
        <Box sx={{ position: 'relative', height: WAVE_HEIGHT }}>
          <Waveform drawn={drawn} played={played} />
          <Slider
            value={time}
            min={0}
            max={length || 1}
            step={0.1}
            shiftStep={10}
            onChange={(event, value) => {
              seek(value);
            }}
            aria-label={i18n.t('audio:player.position')}
            getAriaValueText={(value) => {
              return audioPlayer.clock(value);
            }}
            sx={{
              position: 'absolute',
              inset: 0,
              height: '100%',
              // MUI pads a slider for a finger; this one is the waveform's
              // own height already. Doubled, to outweigh MUI's own rule.
              '&&': { p: 0, boxSizing: 'border-box' },
              '@media (pointer: coarse)': { '&&': { p: 0 } },
              color: 'transparent',
              '& .MuiSlider-rail, & .MuiSlider-track': { opacity: 0 },
              '& .MuiSlider-thumb': {
                width: 2,
                height: WAVE_HEIGHT,
                borderRadius: 1,
                bgcolor: 'primary.main',
                opacity: played > 0 ? 1 : 0,
                boxShadow: 'none',
                '&::before': { boxShadow: 'none' },
                '&:hover, &.Mui-focusVisible, &.Mui-active': {
                  boxShadow: 'none',
                  outline: (theme) => { return `2px solid ${theme.palette.primary.main}`; },
                  outlineOffset: 2,
                },
              },
            }}
          />
        </Box>
        <Box sx={{
          position: 'absolute',
          top: '100%',
          left: 0,
          right: 0,
          display: 'flex',
          justifyContent: 'space-between',
          mt: 0.5,
          fontVariantNumeric: 'tabular-nums',
        }}
        >
          <Typography variant="caption" color="textSecondary">
            {audioPlayer.clock(time)}
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <Typography
              variant="caption"
              color="textSecondary"
              aria-label={i18n.t('audio:player.left', { time: audioPlayer.clock(length - time) })}
            >
              {`−${audioPlayer.clock(length - time)}`}
            </Typography>
            <IconButton
              size="small"
              aria-label={i18n.t('audio:player.settings')}
              aria-haspopup="menu"
              onClick={(event) => { setSettingsAt(event.currentTarget); }}
              sx={{ p: 0.5, mr: -0.5, color: 'text.secondary' }}
            >
              <SettingsIcon sx={{ fontSize: 16 }} />
            </IconButton>
          </Box>
        </Box>
        <Menu
          anchorEl={settingsAt}
          open={Boolean(settingsAt)}
          onClose={() => { setSettingsAt(null); }}
        >
          <ListSubheader sx={{ lineHeight: 4 }}>{i18n.t('audio:player.speed')}</ListSubheader>
          {audioPlayer.SPEEDS.map((each) => {
            return (
              <MenuItem
                key={each}
                selected={each === speed}
                onClick={() => {
                  audioPlayer.setSpeed(each);
                  setSettingsAt(null);
                }}
              >
                <MenuItemLabel
                  icon={each === speed ?
                    <CheckIcon fontSize="small" /> :
                    <Box component="span" sx={{ width: 20 }} />}
                >
                  {audioPlayer.speedLabel(each)}
                </MenuItemLabel>
              </MenuItem>
            );
          })}
        </Menu>
      </Box>
      <audio
        ref={element}
        src={videos.urlOf(audio.url)}
        preload="metadata"
        onPlay={() => { setIsPlaying(true); }}
        onPause={() => { setIsPlaying(false); }}
        onEnded={() => {
          setIsPlaying(false);
          setTime(0);
          audioPlayer.stopped(element.current);
        }}
        onTimeUpdate={(event) => { setTime(event.currentTarget.currentTime); }}
        onLoadedMetadata={(event) => {
          if (Number.isFinite(event.currentTarget.duration)) {
            setLength(event.currentTarget.duration);
          }
        }}
      >
        <track kind="captions" />
      </audio>
    </Box>
  );
};

AudioPlayer.propTypes = {
  // What an audio post carries as `audio`: its file, how long it plays, its
  // waveform and its cover when it has them, paths under the API.
  audio: PropTypes.shape({
    duration: PropTypes.number,
    url: PropTypes.string,
    type: PropTypes.string,
    cover: PropTypes.string,
    peaks: PropTypes.arrayOf(PropTypes.number),
  }),
  title: PropTypes.string,
  // The post it is, for the cover its author gave it and, without one, the
  // author's profile photo.
  post: PropTypes.shape({
    coverUrls: PropTypes.object,
    author: PropTypes.object,
  }),
  // A card's own padding round it; none where what holds it has its own,
  // as a reply.
  padded: PropTypes.bool,
};

export default AudioPlayer;
