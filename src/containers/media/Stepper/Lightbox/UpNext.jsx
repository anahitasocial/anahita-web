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
import SwipeableDrawer from '@mui/material/SwipeableDrawer';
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
import useSheet from './useSheet';

// How tall the list is at most before it scrolls within itself, so the
// replies stay just under it.
const LIST_HEIGHT = 320;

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

// Shuffle, and ✕ to stop playing, the light box closing.
const Buttons = ({ list, children = null }) => {
  const shuffleLabel = i18n.t('collections:playlist.shuffle');
  const stopLabel = i18n.t('collections:playlist.stop');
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
        <IconButton aria-label={stopLabel} onClick={list.stop}>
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
};

// The posts, numbered, each with its picture, its name, who posted it and
// how long it plays, the one playing marked and kept in view; each played
// when chosen.
const Items = ({ list, maxHeight = null, onChosen = null }) => {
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
            onClick={() => {
              list.playAt(id);
              if (onChosen) onChosen();
            }}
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
                <Box component="img" src={picture} alt="" sx={{ width: '100%', height: '100%', objectFit: 'cover' }} /> :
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
  // Told when one is chosen: the sheet closes.
  onChosen: PropTypes.func,
};

// On a mobile, one line, "Up next" and what comes next, which opens the
// list in a sheet (UpNextSheet), as Reply opens the replies.
export const UpNextLine = ({ onOpen }) => {
  const list = usePlaylist();
  if (!list) {
    return null;
  }
  return (
    <ButtonBase
      onClick={onOpen}
      aria-haspopup="dialog"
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

UpNextLine.propTypes = {
  onOpen: PropTypes.func.isRequired,
};

// The list in a sheet over the light box, on a mobile: the collection's
// title, Shuffle and ✕ to stop, then its posts; one chosen plays and the
// sheet closes. Pulled down or gone back from, it closes too.
export const UpNextSheet = ({ open, onClose }) => {
  const list = usePlaylist();
  if (!list) {
    return null;
  }
  return (
    <SwipeableDrawer
      anchor="bottom"
      open={open}
      onOpen={() => {}}
      onClose={onClose}
      disableSwipeToOpen
      sx={{ zIndex: (theme) => { return theme.zIndex.modal + 1; } }}
      slotProps={{
        paper: {
          'aria-label': i18n.t('collections:playlist.label'),
          sx: {
            maxHeight: '75dvh',
            borderTopLeftRadius: (theme) => { return theme.shape.borderRadius * 2; },
            borderTopRightRadius: (theme) => { return theme.shape.borderRadius * 2; },
            pb: 'env(safe-area-inset-bottom)',
          },
        },
      }}
    >
      {/* The handle it is pulled down by. */}
      <Box
        aria-hidden
        sx={{
          position: 'absolute', top: 8, left: '50%', ml: -2, width: 32, height: 4, borderRadius: 2, bgcolor: 'divider',
        }}
      />
      <Box sx={{
        display: 'flex', alignItems: 'center', gap: 1, pl: 2, pr: 1, pt: 2, flexShrink: 0,
      }}
      >
        <Typography variant="subtitle1" component="h2" noWrap sx={{ flex: 1, minWidth: 0, fontWeight: 500 }}>
          {list.title}
        </Typography>
        <Buttons list={list} />
      </Box>
      <Box sx={{ flex: 1, minHeight: 0, overflowY: 'auto' }}>
        {open && <Items list={list} onChosen={onClose} />}
      </Box>
    </SwipeableDrawer>
  );
};

UpNextSheet.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
};

// Up next while a collection's playlist plays (roadmap row 245). On a wide
// screen, a card at the top of the light box's side panel: the
// collection's title, Shuffle, the list folded or not, and ✕ to stop;
// under them its audio and video posts; folded, one line says what comes
// next. Where the light box is stacked on a mobile, the line and its
// sheet; the full-screen light box has them in its bar (Immersive.jsx).
const UpNext = () => {
  const list = usePlaylist();
  const isStacked = useMediaQuery(useTheme().breakpoints.down('md'));
  const [isSheetOpen, setIsSheetOpen] = useSheet();

  if (!list) {
    return null;
  }

  if (isStacked) {
    return (
      <>
        <Card component="section" aria-label={i18n.t('collections:playlist.label')} sx={{ mb: 2 }}>
          <UpNextLine onOpen={() => { setIsSheetOpen(true); }} />
        </Card>
        <UpNextSheet open={isSheetOpen} onClose={() => { setIsSheetOpen(false); }} />
      </>
    );
  }

  const { folded } = list;
  const foldLabel = i18n.t(folded ? 'collections:playlist.showList' : 'collections:playlist.hideList');

  return (
    <Card component="section" aria-label={i18n.t('collections:playlist.label')} sx={{ mb: 2 }}>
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
