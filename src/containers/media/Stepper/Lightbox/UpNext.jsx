import React, { useEffect, useRef } from 'react';

import Box from '@mui/material/Box';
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

// Up next, at the top of the light box's side panel while a collection's
// playlist plays (roadmap row 245): the collection's title and where one
// is, Shuffle, the list folded or not, and ✕ to stop; under them its audio
// and video posts, numbered, each with its picture, its name and how long
// it plays, the one playing marked. Folded, one line says what comes next.
// On a wide screen; a mobile has its own line and sheet.
const UpNext = () => {
  const list = usePlaylist();
  const isStacked = useMediaQuery(useTheme().breakpoints.down('md'));
  const current = useRef(null);
  const currentId = list ? list.currentId : null;
  const folded = list ? list.folded : false;

  // The one playing kept in view as the list goes on.
  useEffect(() => {
    if (current.current && current.current.scrollIntoView) {
      current.current.scrollIntoView({ block: 'nearest' });
    }
  }, [currentId, folded]);

  if (!list || isStacked) {
    return null;
  }

  const at = list.ids.findIndex((id) => { return String(id) === String(currentId); });
  const nextId = at > -1 ? list.ids[at + 1] : undefined;
  const next = nextId !== undefined ? list.byId[nextId] : null;

  const shuffleLabel = i18n.t('collections:playlist.shuffle');
  const foldLabel = i18n.t(folded ? 'collections:playlist.showList' : 'collections:playlist.hideList');
  const stopLabel = i18n.t('collections:playlist.stop');

  return (
    <Card component="section" aria-label={i18n.t('collections:playlist.label')} sx={{ mb: 2 }}>
      <CardHeader
        title={list.title}
        slotProps={{
          title: { variant: 'subtitle1', noWrap: true, sx: { fontWeight: 500 } },
        }}
        sx={{ '& .MuiCardHeader-content': { minWidth: 0 } }}
        action={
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
            <Tooltip title={foldLabel}>
              <IconButton
                aria-label={foldLabel}
                aria-expanded={!folded}
                onClick={() => { list.fold(!folded); }}
              >
                {folded ? <OpenIcon /> : <FoldIcon />}
              </IconButton>
            </Tooltip>
            <Tooltip title={stopLabel}>
              <IconButton aria-label={stopLabel} onClick={list.stop}>
                <CloseIcon />
              </IconButton>
            </Tooltip>
          </Box>
        }
      />
      {folded &&
      <Box sx={{ px: 2, pb: 2 }}>
        <Typography variant="body2" color="text.secondary" noWrap>
          {next ?
            `${i18n.t('collections:playlist.upNext')}: ${nameOf(next)}` :
            i18n.t('collections:playlist.last')}
        </Typography>
      </Box>}
      {!folded &&
      <List dense disablePadding sx={{ maxHeight: LIST_HEIGHT, overflowY: 'auto', pb: 1 }}>
        {list.ids.map((id, index) => {
          const post = list.byId[id];
          const isCurrent = String(id) === String(currentId);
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
      </List>}
    </Card>
  );
};

export default UpNext;
