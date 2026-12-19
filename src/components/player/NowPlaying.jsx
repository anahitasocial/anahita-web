import React, { useEffect } from 'react';
import PropTypes from 'prop-types';
import { Link as RouterLink } from 'react-router-dom';

import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import LinearProgress from '@mui/material/LinearProgress';
import Link from '@mui/material/Link';
import Paper from '@mui/material/Paper';
import Slider from '@mui/material/Slider';
import Typography from '@mui/material/Typography';
import useMediaQuery from '@mui/material/useMediaQuery';
import { alpha } from '@mui/material/styles';

import CloseIcon from '@mui/icons-material/Close';
import NextIcon from '@mui/icons-material/SkipNextRounded';
import PauseIcon from '@mui/icons-material/PauseRounded';
import PlayIcon from '@mui/icons-material/PlayArrowRounded';
import PreviousIcon from '@mui/icons-material/SkipPreviousRounded';
import ShuffleIcon from '@mui/icons-material/ShuffleRounded';

import i18n from '../../languages';
import audioPlayer from '../../utils/audioPlayer';
import utils from '../../utils';
import videos from '../../utils/videos';
import { useSharedPlayer } from './SharedPlayer';

// Its height, kept as `--now-playing-height` on the page while it shows,
// so that the page's foot and the + button make room for it (App.jsx,
// ComposeButton.jsx).
export const NOW_PLAYING_HEIGHT = 64;

// The bar at the bottom of the screen with what plays (roadmap row 226),
// calm (the user, 2026-12-19): the recording's picture, its name and whose
// it is, the name leading to its post; previous, play and next; where it is,
// with its times; shuffle, for an album; and ✕, which stops it and closes
// the bar. No volume, which devices have of their own, no repeat, no like and
// no queue. On a mobile, above the bottom navigation: its picture, name,
// play, next for an album, and ✕, where it is a thin line along its top.
const NowPlaying = ({ aboveBar = false, besideDrawer = 0 }) => {
  const player = useSharedPlayer();
  const narrow = useMediaQuery((theme) => { return theme.breakpoints.down('sm'); });
  const showing = Boolean(player && player.now && player.current);

  useEffect(() => {
    const root = document.documentElement.style;
    root.setProperty('--now-playing-height', showing ? `${NOW_PLAYING_HEIGHT}px` : '0px');
    return () => {
      root.setProperty('--now-playing-height', '0px');
    };
  }, [showing]);

  if (!showing) {
    return null;
  }

  const {
    now, current, recordings, isPlaying, time, length, shuffled,
  } = player;
  const isAlbum = recordings.length > 0;
  const { post } = now;
  const author = post.author || {};
  const name = (isAlbum && current.name) || post.title || utils.node.getPersonName(author) || '';
  // Whose it is, and on an album its own name after.
  const whose = [utils.node.getPersonName(author), isAlbum ? post.title : '']
    .filter(Boolean).join(' · ');
  // The recording's own picture, else the post's, as its player shows
  // it: the cover image, else whose it is (never a blank square).
  const picture = (isAlbum && current.cover && videos.urlOf(current.cover)) ||
    audioPlayer.picture(post, now.audio, {
      cover: (node) => { return utils.node.getCoverURL(node, 'medium'); },
      file: videos.urlOf,
      avatar: (actor) => { return utils.node.getAvatarURL(actor, 'medium'); },
    }).src;
  const playLabel = isPlaying ? i18n.t('videos:player.pause') : i18n.t('videos:player.play');
  const reached = length > 0 ? Math.min(100, (time / length) * 100) : 0;

  const button = (label, icon, onClick, extra = {}) => {
    return (
      <IconButton aria-label={label} title={label} onClick={onClick} {...extra}>
        {icon}
      </IconButton>
    );
  };

  return (
    <Paper
      component="section"
      square
      elevation={3}
      aria-label={i18n.t('audio:player.nowPlaying')}
      sx={{
        position: 'fixed',
        left: { xs: 0, lg: besideDrawer },
        right: 0,
        bottom: aboveBar ? 'calc(var(--mobile-bar-height, 56px) + env(safe-area-inset-bottom))' : 0,
        height: NOW_PLAYING_HEIGHT,
        zIndex: (theme) => { return theme.zIndex.appBar; },
        backgroundColor: (theme) => { return alpha(theme.palette.background.paper, 0.9); },
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        pb: aboveBar ? 0 : 'env(safe-area-inset-bottom)',
        display: 'flex',
        alignItems: 'center',
        gap: 1,
        px: 1,
      }}
    >
      {narrow &&
        <LinearProgress
          variant="determinate"
          value={reached}
          aria-hidden="true"
          sx={{
            position: 'absolute', top: 0, left: 0, right: 0, height: 2,
          }}
        />}
      <Box
        sx={{
          width: 48,
          height: 48,
          flexShrink: 0,
          borderRadius: 1,
          overflow: 'hidden',
          bgcolor: 'action.hover',
        }}
      >
        {picture &&
          <Box
            component="img"
            src={picture}
            alt=""
            sx={{
              display: 'block', width: '100%', height: '100%', objectFit: 'cover',
            }}
          />}
      </Box>
      <Box sx={{ minWidth: 0, flex: narrow ? 1 : '0 1 240px' }}>
        <Link
          component={RouterLink}
          to={player.pageOf(post)}
          color="inherit"
          underline="hover"
          variant="body2"
          noWrap
          sx={{ display: 'block' }}
        >
          {name}
        </Link>
        {whose &&
          <Typography variant="caption" color="textSecondary" noWrap component="p">
            {whose}
          </Typography>}
      </Box>
      {!narrow &&
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          {button(i18n.t('audio:player.previous'), <PreviousIcon />, player.previous)}
          {button(playLabel, isPlaying ? <PauseIcon fontSize="large" /> : <PlayIcon fontSize="large" />, player.toggle)}
          {isAlbum && button(i18n.t('audio:player.next'), <NextIcon />, player.next)}
        </Box>}
      {!narrow &&
        <Box sx={{
          display: 'flex', alignItems: 'center', gap: 2, flex: 1, minWidth: 0, px: 1,
        }}
        >
          <Typography variant="caption" color="textSecondary" sx={{ fontVariantNumeric: 'tabular-nums' }}>
            {audioPlayer.clock(time)}
          </Typography>
          <Slider
            size="small"
            value={time}
            min={0}
            max={length || 1}
            step={0.1}
            onChange={(event, value) => { player.seek(value); }}
            aria-label={i18n.t('audio:player.position')}
            getAriaValueText={(value) => { return audioPlayer.clock(value); }}
          />
          <Typography variant="caption" color="textSecondary" sx={{ fontVariantNumeric: 'tabular-nums' }}>
            {audioPlayer.clock(length)}
          </Typography>
        </Box>}
      {narrow &&
        button(playLabel, isPlaying ? <PauseIcon /> : <PlayIcon />, player.toggle)}
      {narrow && isAlbum &&
        button(i18n.t('audio:player.next'), <NextIcon />, player.next)}
      {!narrow && isAlbum &&
        button(i18n.t('audio:player.shuffle'), <ShuffleIcon fontSize="small" />, () => {
          player.setShuffled(!shuffled);
        }, {
          'aria-pressed': shuffled,
          sx: { color: shuffled ? 'primary.main' : 'text.secondary' },
        })}
      {button(i18n.t('audio:player.close'), <CloseIcon fontSize="small" />, player.close, {
        sx: { color: 'text.secondary' },
      })}
    </Paper>
  );
};

NowPlaying.propTypes = {
  // Over the bottom navigation, on a mobile.
  aboveBar: PropTypes.bool,
  // The side menu's width, where it is always shown (from `lg`).
  besideDrawer: PropTypes.number,
};

export default NowPlaying;
