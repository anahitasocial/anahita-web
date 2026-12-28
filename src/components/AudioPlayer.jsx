import React, { useEffect, useRef, useState } from 'react';
import PropTypes from 'prop-types';

import Box from '@mui/material/Box';
import { alpha } from '@mui/material/styles';
import IconButton from '@mui/material/IconButton';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemText from '@mui/material/ListItemText';
import ListSubheader from '@mui/material/ListSubheader';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Slider from '@mui/material/Slider';
import Typography from '@mui/material/Typography';

import PauseIcon from '@mui/icons-material/PauseRounded';
import PlayIcon from '@mui/icons-material/PlayArrowRounded';
import CheckIcon from '@mui/icons-material/Check';
import SettingsIcon from '@mui/icons-material/SettingsOutlined';
import ShuffleIcon from '@mui/icons-material/ShuffleRounded';

import MenuItemLabel from './MenuItemLabel';
import { useSharedPlayer } from './player/SharedPlayer';

import i18n from '../languages';
import audioFiles from '../utils/audio';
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
//
// An audio album (roadmap row 205) is the same player, playing one of its
// recordings, with the recordings listed under it, each with its name and
// length: tapped, one plays; one ended, the next does, in order or, with
// shuffle on, one not yet played, each once.
// The cover's side: room above and below the waveform for its times.
export const COVER = { xs: 80, sm: 88 };
export const WAVE_HEIGHT = 40;

// The bars, drawn: what has played in `color`, the rest in grey. Also the
// waveform drawn while a sound is recorded (Composer/RecordingPlayer.jsx).
export const Waveform = ({
  drawn, played, color = 'primary', inverse = false,
}) => {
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
            // Thin and close together (2026-12-19): each bar 60
            // per cent of its step.
            x={i * 2 + 0.4}
            y={(WAVE_HEIGHT - height) / 2}
            width={1.2}
            height={height}
            rx={0.6}
            sx={{
              fill: (theme) => {
                // On the theme's colour, a voice note of one's own (row
                // 256): what has played in its text colour, the rest fainter.
                if (inverse) {
                  return i < reached ?
                    theme.palette[color].contrastText :
                    alpha(theme.palette[color].contrastText, 0.4);
                }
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
  // Drawn on that colour, not in it.
  inverse: PropTypes.bool,
};

const AudioPlayer = ({
  audio = null, title = '', padded = true, post = null,
}) => {
  const element = useRef(null);
  // The app's one player (roadmap row 226), for a posted sound: this one
  // shows it while its post is the one playing, and starts it when
  // tapped. A sound not posted yet, the composer's, plays here, on its own.
  const shared = useSharedPlayer();
  const sharedMode = Boolean(shared && post && post.id);
  const isCurrent = sharedMode && shared.isCurrent(post);
  // An album's recordings, the one playing, whether shuffled, and those
  // played; none for a sound alone.
  const recordings = audioFiles.recordingsOf(audio);
  const [at, setAt] = useState(0);
  const [shuffled, setShuffled] = useState(false);
  const played = useRef([0]);
  // Set when a recording is chosen or follows one ended: it plays once its
  // file is in place.
  const playWhenSet = useRef(false);
  let atShown = at;
  if (sharedMode) {
    atShown = isCurrent ? shared.at : 0;
  }
  const current = recordings.length > 0 ?
    recordings[Math.min(atShown, recordings.length - 1)] :
    audio;
  const [isPlaying, setIsPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [length, setLength] = useState((current && current.duration) || 0);
  // The player's own settings, behind its cog (2026-11-29): the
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

  // Another of an album's recordings: from its start, played if asked.
  useEffect(() => {
    if (recordings.length === 0) {
      return;
    }
    setTime(0);
    setLength((current && current.duration) || 0);
    const sound = element.current;
    if (playWhenSet.current && sound) {
      playWhenSet.current = false;
      sound.playbackRate = audioPlayer.speed();
      audioPlayer.started(sound);
      sound.play().catch(() => {
        setIsPlaying(false);
      });
    }
  }, [at]);

  if (!audio || !audio.url) {
    return null;
  }

  // One of an album's recordings, tapped: it plays; the one playing,
  // tapped, pauses or plays on.
  const playAt = (index) => {
    if (index === at) {
      // eslint-disable-next-line no-use-before-define
      toggle();
      return;
    }
    if (!played.current.includes(index)) {
      played.current = [...played.current, index];
    }
    playWhenSet.current = true;
    setAt(index);
  };

  // The cover its author gave it, the file's own, or the author's profile
  // photo (phase 2).
  const shown = audioPlayer.picture(post, audio, {
    cover: (node) => { return utils.node.getCoverURL(node, 'medium'); },
    file: videos.urlOf,
    avatar: (actor) => { return utils.node.getAvatarURL(actor, 'large'); },
  });
  const cover = shown.src;
  // An album's cover image, wide across the top (roadmap row 226): its
  // own, never its author's profile photo. Behind the play button, the
  // picture of the recording playing, its file's own, else the cover.
  const coverImage = recordings.length > 0 && !shown.isAuthor ? cover : '';
  const ownPicture = recordings.length > 0 && current.cover ? videos.urlOf(current.cover) : '';
  const behindPlay = ownPicture || cover;
  const hasArt = recordings.some((recording) => { return Boolean(recording.cover); });
  const total = recordings.reduce((sum, recording) => {
    return sum + (recording.duration || 0);
  }, 0);
  const drawn = audioPlayer.bars(current.peaks);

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

  // What is shown and done: the app's player's, for a posted sound; this
  // one's own, for the composer's.
  const view = sharedMode ? {
    isPlaying: isCurrent && shared.isPlaying,
    time: isCurrent ? shared.time : 0,
    length: (isCurrent && shared.length) || current.duration || 0,
    shuffled: shared.shuffled,
    toggle: () => { shared.start(post, audio, atShown); },
    seek: (seconds) => {
      if (isCurrent) {
        shared.seek(seconds);
      } else {
        shared.start(post, audio, 0, seconds);
      }
    },
    playAt: (index) => { shared.start(post, audio, index); },
    shuffle: () => { shared.setShuffled(!shared.shuffled); },
  } : {
    isPlaying,
    time,
    length,
    shuffled,
    toggle,
    seek,
    playAt,
    shuffle: () => { setShuffled(!shuffled); },
  };
  const reached = view.length > 0 ? Math.min(1, view.time / view.length) : 0;
  const label = view.isPlaying ? i18n.t('videos:player.pause') : i18n.t('videos:player.play');
  // What is played, said with Play: an album's recording, else its title.
  const playing = recordings.length > 0 ? current.name : title;

  const player = (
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
        {behindPlay &&
          <Box
            component="img"
            src={behindPlay}
            alt=""
            loading="lazy"
            sx={{
              display: 'block', width: '100%', height: '100%', objectFit: 'cover',
            }}
          />}
        <IconButton
          onClick={view.toggle}
          aria-label={playing ? `${label}: ${playing}` : label}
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
          {view.isPlaying ? <PauseIcon fontSize="large" /> : <PlayIcon fontSize="large" />}
        </IconButton>
      </Box>
      {/* The waveform is centred on the play button (2026-11-29); its times hang
          under it, and take no part in centring it. */}
      <Box sx={{ flexGrow: 1, minWidth: 0, position: 'relative' }}>
        <Box sx={{ position: 'relative', height: WAVE_HEIGHT }}>
          <Waveform drawn={drawn} played={reached} />
          <Slider
            value={view.time}
            min={0}
            max={view.length || 1}
            step={0.1}
            shiftStep={10}
            onChange={(event, value) => {
              view.seek(value);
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
                opacity: reached > 0 ? 1 : 0,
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
            {audioPlayer.clock(view.time)}
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <Typography
              variant="caption"
              color="textSecondary"
              aria-label={i18n.t('audio:player.left', { time: audioPlayer.clock(view.length - view.time) })}
            >
              {`−${audioPlayer.clock(view.length - view.time)}`}
            </Typography>
            {recordings.length > 0 &&
              <IconButton
                size="small"
                aria-label={i18n.t('audio:player.shuffle')}
                aria-pressed={view.shuffled}
                title={i18n.t('audio:player.shuffle')}
                onClick={view.shuffle}
                sx={{ p: 0.5, color: view.shuffled ? 'primary.main' : 'text.secondary' }}
              >
                <ShuffleIcon sx={{ fontSize: 16 }} />
              </IconButton>}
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
      {!sharedMode &&
      <audio
        ref={element}
        src={videos.urlOf(current.url)}
        preload="metadata"
        onPlay={() => { setIsPlaying(true); }}
        onPause={() => { setIsPlaying(false); }}
        onEnded={() => {
          setIsPlaying(false);
          setTime(0);
          // An album's next, if there is one to play.
          const next = recordings.length > 0 ? audioPlayer.nextOf({
            at, count: recordings.length, shuffled, played: played.current,
          }) : null;
          if (next !== null) {
            playAt(next);
            return;
          }
          played.current = [at];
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
      </audio>}
    </Box>
  );

  if (recordings.length === 0) {
    return player;
  }

  // An album: its cover image, square across the top, the player, how
  // many and how long, then its recordings, numbered past three, each with
  // its own picture where any has one.
  return (
    <Box>
      {coverImage &&
        <Box
          component="img"
          src={coverImage}
          alt=""
          loading="lazy"
          // Wide, as an article's cover is (2026-12-19): a square
          // picture is cut to its middle.
          sx={{
            display: 'block', width: '100%', aspectRatio: '1.91 / 1', objectFit: 'cover', mb: 1,
          }}
        />}
      {player}
      <Typography
        variant="body2"
        color="textSecondary"
        sx={{ mt: 4, px: padded ? 2 : 0 }}
      >
        {`${i18n.t('audio:album.recordings', { count: recordings.length })} · ${audioPlayer.clock(total)}`}
      </Typography>
      <List
        dense
        component={recordings.length > 3 ? 'ol' : 'ul'}
        aria-label={i18n.t('audio:player.recordings')}
        sx={{ mt: 1, px: padded ? 1 : 0, py: 0 }}
      >
        {recordings.map((recording, index) => {
          return (
            <ListItemButton
              // eslint-disable-next-line react/no-array-index-key
              key={index}
              component="li"
              selected={index === atShown}
              onClick={() => { view.playAt(index); }}
              sx={{ borderRadius: 1 }}
            >
              {recordings.length > 3 &&
                <Typography variant="body2" color="textSecondary" sx={{ minWidth: 24, flexShrink: 0 }}>
                  {`${index + 1}.`}
                </Typography>}
              {hasArt &&
                <Box
                  sx={{
                    width: 40,
                    height: 40,
                    mr: 2,
                    flexShrink: 0,
                    borderRadius: 0.5,
                    overflow: 'hidden',
                    bgcolor: 'action.hover',
                  }}
                >
                  {/* Its own picture, else the album's cover image. */}
                  {(recording.cover || coverImage) &&
                    <Box
                      component="img"
                      src={recording.cover ? videos.urlOf(recording.cover) : coverImage}
                      alt=""
                      loading="lazy"
                      sx={{
                        display: 'block', width: '100%', height: '100%', objectFit: 'cover',
                      }}
                    />}
                </Box>}
              <ListItemText
                primary={recording.name}
                slotProps={{
                  primary: {
                    variant: 'body2',
                    noWrap: true,
                    color: index === atShown ? 'primary' : 'textPrimary',
                  },
                }}
                sx={{ minWidth: 0 }}
              />
              <Typography
                variant="caption"
                color="textSecondary"
                sx={{ flexShrink: 0, ml: 1, fontVariantNumeric: 'tabular-nums' }}
              >
                {audioPlayer.clock(recording.duration || 0)}
              </Typography>
            </ListItemButton>
          );
        })}
      </List>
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
    // An audio album's recordings, each { name, duration, url, peaks }.
    recordings: PropTypes.arrayOf(PropTypes.shape({
      name: PropTypes.string,
      duration: PropTypes.number,
      url: PropTypes.string,
      peaks: PropTypes.arrayOf(PropTypes.number),
      // The picture its own file carried (roadmap row 226).
      cover: PropTypes.string,
    })),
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
