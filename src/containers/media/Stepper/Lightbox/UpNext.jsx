import React, { useEffect, useRef } from 'react';
import PropTypes from 'prop-types';

import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import Card from '@mui/material/Card';
import CardHeader from '@mui/material/CardHeader';
import IconButton from '@mui/material/IconButton';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemText from '@mui/material/ListItemText';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useTheme } from '@mui/material/styles';

import CloseIcon from '@mui/icons-material/Close';
import FoldIcon from '@mui/icons-material/ExpandLess';
import OpenIcon from '@mui/icons-material/ExpandMore';
import ShuffleIcon from '@mui/icons-material/Shuffle';
import QueueIcon from '@mui/icons-material/QueueMusic';
import SoundIcon from '@mui/icons-material/GraphicEq';

import audioFiles from '../../../../utils/audio';
import audioPlayer from '../../../../utils/audioPlayer';
import i18n from '../../../../languages';
import playlist from '../../../../utils/playlist';
import summary from '../../../../utils/summary';
import utils from '../../../../utils';
import videos from '../../../../utils/videos';
import { usePlaylist } from '../playlistContext';

// How tall the list is at most before it scrolls within itself, so the
// replies stay just under it.
const LIST_HEIGHT = 320;

// It meets the post under it at a line, as the post meets its tabs: no
// space kept between them (the user, 2026-12-24).
const UP_NEXT_CARD = {
  borderBottom: 1,
  borderColor: 'divider',
  borderRadius: 0,
};

// Which is playing, of how many, "12 / 50"; nothing when none is.
const positionOf = (list) => {
  const index = list.ids.findIndex((id) => { return String(id) === String(list.currentId); });
  return index < 0 ? '' : i18n.t('collections:playlist.position', { index: index + 1, total: list.ids.length });
};

// Who posted it, by name.
const authorOf = (post) => {
  return utils.node.getPersonName(post.author || {}) || '';
};

// A post as the list names it: its title, else the opening of its words,
// else its first recording's name, else who posted it.
export const nameOf = (post) => {
  if (post.title) {
    return post.title;
  }
  const opening = summary.openingOf(post.content || post.body || '', 80);
  if (opening) {
    return opening;
  }
  const [first] = audioFiles.recordingsOf(audioFiles.of(post));
  return (first && first.name) || authorOf(post);
};

// Its picture in the list: a video's poster, a sound's cover image as its
// player shows it, or none.
const pictureOf = (post) => {
  if (post.video) {
    return videos.urlOf(post.video.poster) || '';
  }
  return audioPlayer.picture(post, audioFiles.of(post), {
    cover: (node) => { return utils.node.getCoverURL(node, 'medium'); },
    file: videos.urlOf,
    avatar: (actor) => { return utils.node.getAvatarURL(actor, 'medium'); },
  }).src;
};

// Where one is in the list, and what comes after it, if anything.
const nextOf = (list) => {
  const at = list.ids.findIndex((id) => { return String(id) === String(list.currentId); });
  const nextId = at > -1 ? list.ids[at + 1] : undefined;
  return nextId !== undefined ? list.byId[nextId] : null;
};

// "Up next: …", or that this is the last.
const nextLine = (list) => {
  const next = nextOf(list);
  return next ?
    `${i18n.t('collections:playlist.upNext')}: ${nameOf(next)}` :
    i18n.t('collections:playlist.last');
};

// Shuffle, and ✕: on the card it stops playing, the light box closing; on
// a mobile it folds the list to its line, the light box's own ✕ being the
// way to stop (the user, 2026-12-24).
const Buttons = ({ list, children = null, onClose = null }) => {
  const shuffleLabel = i18n.t('collections:playlist.shuffle');
  const stopLabel = i18n.t(onClose ? 'commons:close' : 'collections:playlist.stop');
  return (
    <Box sx={{ display: 'flex', alignItems: 'center' }}>
      <Tooltip title={shuffleLabel}>
        <IconButton
          aria-label={shuffleLabel}
          aria-pressed={list.shuffled}
          color={list.shuffled ? 'primary' : 'default'}
          onClick={() => { list.shuffle(!list.shuffled); }}
        >
          <ShuffleIcon />
        </IconButton>
      </Tooltip>
      {children}
      <Tooltip title={stopLabel}>
        <IconButton aria-label={stopLabel} onClick={onClose || list.stop}>
          <CloseIcon />
        </IconButton>
      </Tooltip>
    </Box>
  );
};

Buttons.propTypes = {
  list: PropTypes.object.isRequired,
  // Between the two: the card's fold.
  children: PropTypes.node,
  // On a mobile: folds the list, in place of stopping.
  onClose: PropTypes.func,
};

// The posts, numbered, each with its picture, its name, who posted it and
// how long it plays, the one playing marked and kept in view; each played
// when chosen.
const Items = ({ list, maxHeight = null }) => {
  const current = useRef(null);
  useEffect(() => {
    if (current.current && current.current.scrollIntoView) {
      current.current.scrollIntoView({ block: 'nearest' });
    }
  }, [list.currentId]);

  return (
    <List dense disablePadding sx={{ maxHeight, overflowY: 'auto', pb: 1 }}>
      {list.ids.map((id, index) => {
        const post = list.byId[id];
        const isCurrent = String(id) === String(list.currentId);
        const picture = pictureOf(post);
        const length = playlist.lengthOf(post);
        const name = nameOf(post);
        const author = authorOf(post);
        return (
          <ListItemButton
            key={`playlist-${id}`}
            ref={isCurrent ? current : null}
            selected={isCurrent}
            aria-current={isCurrent ? 'true' : undefined}
            onClick={() => { list.playAt(id); }}
            sx={{ gap: 1, py: 1 }}
          >
            <Typography variant="body2" color="text.secondary" sx={{ width: 24, flexShrink: 0, textAlign: 'right' }}>
              {index + 1}
            </Typography>
            <Box
              sx={{
                width: 64,
                height: 40,
                flexShrink: 0,
                borderRadius: 1,
                overflow: 'hidden',
                bgcolor: 'action.hover',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'text.secondary',
              }}
            >
              {picture ?
                <Box component="img" src={picture} alt="" loading="lazy" sx={{ width: '100%', height: '100%', objectFit: 'cover' }} /> :
                <SoundIcon fontSize="small" />}
            </Box>
            <ListItemText
              primary={name}
              // Who posted it, unless that is its name already.
              secondary={author && author !== name ? author : null}
              slotProps={{
                primary: { noWrap: true, variant: 'body2' },
                secondary: { noWrap: true, variant: 'body2' },
              }}
              sx={{ minWidth: 0, my: 0 }}
            />
            {length > 0 &&
            <Typography variant="body2" color="text.secondary" sx={{ flexShrink: 0 }}>
              {videos.duration(length)}
            </Typography>}
          </ListItemButton>
        );
      })}
    </List>
  );
};

Items.propTypes = {
  list: PropTypes.object.isRequired,
  maxHeight: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
};

// On a mobile, Up next folded to one line, "Up next" and what comes next,
// which opens the list again (UpNextPanel).
export const UpNextLine = () => {
  const list = usePlaylist();
  if (!list) {
    return null;
  }
  return (
    <ButtonBase
      onClick={() => { list.fold(false); }}
      aria-expanded="false"
      aria-label={`${i18n.t('collections:playlist.label')}: ${nextLine(list)}`}
      sx={{
        width: '100%',
        justifyContent: 'flex-start',
        gap: 1,
        px: 2,
        py: 1,
        textAlign: 'left',
      }}
    >
      <QueueIcon fontSize="small" />
      <Typography variant="body2" noWrap sx={{ minWidth: 0 }}>
        {nextLine(list)}
      </Typography>
    </ButtonBase>
  );
};

// On a mobile, the list open under the video, as it is when a playlist
// starts, until ✕ folds it to its line (the user, 2026-12-24): the
// collection's title, Shuffle and ✕, then its posts. `fill`: all the
// height it is given, in the full-screen light box; else as tall as
// LIST_HEIGHT at most, above the post.
export const UpNextPanel = ({ fill = false }) => {
  const list = usePlaylist();
  if (!list) {
    return null;
  }
  return (
    <Box
      component="section"
      aria-label={i18n.t('collections:playlist.label')}
      sx={{
        display: 'flex', flexDirection: 'column', minHeight: 0, flex: fill ? 1 : undefined,
      }}
    >
      <Box sx={{
        display: 'flex', alignItems: 'center', gap: 1, pl: 2, pr: 1, pt: 1, flexShrink: 0,
      }}
      >
        <Typography variant="subtitle1" component="h2" noWrap sx={{ minWidth: 0, fontWeight: 500 }}>
          {list.title}
        </Typography>
        {/* Which is playing, of how many, where nothing else says it: the
            full-screen light box's bar does not (the user, 2026-12-24). */}
        <Typography variant="body2" color="text.secondary" sx={{ flexShrink: 0, fontVariantNumeric: 'tabular-nums' }}>
          {fill && positionOf(list)}
        </Typography>
        <Box sx={{ flex: 1 }} />
        <Buttons list={list} onClose={() => { list.fold(true); }} />
      </Box>
      <Box sx={{
        flex: 1, minHeight: 0, overflowY: 'auto', pb: 'env(safe-area-inset-bottom)',
      }}
      >
        <Items list={list} maxHeight={fill ? null : LIST_HEIGHT} />
      </Box>
    </Box>
  );
};

UpNextPanel.propTypes = {
  fill: PropTypes.bool,
};

// Up next while a collection's playlist plays (roadmap row 245). On a wide
// screen, a card at the top of the light box's side panel: the
// collection's title, Shuffle, the list folded or not, and ✕ to stop;
// under them its audio and video posts; folded, one line says what comes
// next. Where the light box is stacked on a mobile, the list open or its
// line; the full-screen light box has them itself (Immersive.jsx).
const UpNext = () => {
  const list = usePlaylist();
  const isStacked = useMediaQuery(useTheme().breakpoints.down('md'));

  if (!list) {
    return null;
  }

  if (isStacked) {
    return (
      <Card sx={UP_NEXT_CARD}>
        {list.folded ? <UpNextLine /> : <UpNextPanel />}
      </Card>
    );
  }

  const { folded } = list;
  const foldLabel = i18n.t(folded ? 'collections:playlist.showList' : 'collections:playlist.hideList');

  return (
    <Card component="section" aria-label={i18n.t('collections:playlist.label')} sx={UP_NEXT_CARD}>
      <CardHeader
        title={list.title}
        slotProps={{
          title: { variant: 'subtitle1', noWrap: true, sx: { fontWeight: 500 } },
        }}
        sx={{ '& .MuiCardHeader-content': { minWidth: 0 } }}
        action={
          <Buttons list={list}>
            <Tooltip title={foldLabel}>
              <IconButton
                aria-label={foldLabel}
                aria-expanded={!folded}
                onClick={() => { list.fold(!folded); }}
              >
                {folded ? <OpenIcon /> : <FoldIcon />}
              </IconButton>
            </Tooltip>
          </Buttons>
        }
      />
      {folded &&
      <Box sx={{ px: 2, pb: 2 }}>
        <Typography variant="body2" color="text.secondary" noWrap>
          {nextLine(list)}
        </Typography>
      </Box>}
      {!folded && <Items list={list} maxHeight={LIST_HEIGHT} />}
    </Card>
  );
};

export default UpNext;
