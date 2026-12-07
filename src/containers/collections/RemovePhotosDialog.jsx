import React, { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { useDispatch } from 'react-redux';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import ButtonBase from '@mui/material/ButtonBase';
import CircularProgress from '@mui/material/CircularProgress';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Typography from '@mui/material/Typography';
import useMediaQuery from '@mui/material/useMediaQuery';
import ChosenIcon from '@mui/icons-material/CheckCircle';
import UnchosenIcon from '@mui/icons-material/RadioButtonUnchecked';

import actions from '../../actions';
import apis from '../../api';
import i18n from '../../languages';
import EmptyList from '../../components/EmptyList';
import Progress from '../../components/Progress';
import { tilesOf } from './AlbumPictures';
import { announceItemsChanged } from './itemsChanged';

// The posts chosen, after one picture is pressed: a post is in or out as
// a whole, all its pictures with it, for it is the post that leaves.
export const toggled = (chosen, postId) => {
  return chosen.includes(postId) ?
    chosen.filter((id) => { return id !== postId; }) :
    chosen.concat(postId);
};

// How many pictures the chosen posts hold, all told: what is said.
export const picturesChosen = (tiles, chosen) => {
  return tiles.filter((tile) => { return chosen.includes(tile.post.id); }).length;
};

// Remove photos (roadmap row 66; the user, 2026-12-07): an album's
// pictures as squares, pressed to choose those to take out, then Remove,
// once for all of them. A post of several photos is chosen whole. They are
// not deleted: they stay where they were posted, as the line over them
// says. Full screen on a mobile, as Arrange and Add photos are.
const RemovePhotosDialog = ({ album, onClose }) => {
  const dispatch = useDispatch();
  const mobile = useMediaQuery((theme) => { return theme.breakpoints.down('sm'); });
  const [posts, setPosts] = useState(null);
  const [chosen, setChosen] = useState([]);
  const [removing, setRemoving] = useState(false);

  useEffect(() => {
    let current = true;
    apis.albums.browseItems(album.id).then((response) => {
      if (current) {
        setPosts(response.data.data || []);
      }
    }).catch(() => {
      if (current) {
        setPosts([]);
      }
    });
    return () => { current = false; };
  }, [album.id]);

  const tiles = tilesOf(posts || []);
  const count = picturesChosen(tiles, chosen);

  // One after another, so a failure stops nothing; then said once.
  const handleRemove = () => {
    setRemoving(true);
    let failed = 0;
    chosen.reduce((before, id) => {
      return before.then(() => {
        return apis.albums.deleteItemFrom(album.id, id).catch(() => { failed += 1; });
      });
    }, Promise.resolve()).then(() => {
      announceItemsChanged(album.id);
      if (failed > 0) {
        dispatch(actions.app.alert.error(i18n.t('albums:removeMany.failed')));
      } else {
        dispatch(actions.app.alert.success(i18n.t('albums:removeMany.removed', { count })));
      }
      onClose();
    });
  };

  const titleId = `album-remove-photos-title-${album.id}`;

  return (
    <Dialog
      open
      onClose={removing ? undefined : onClose}
      fullScreen={mobile}
      fullWidth
      maxWidth="sm"
      aria-labelledby={titleId}
    >
      <DialogTitle id={titleId}>
        {i18n.t('albums:removeMany.title')}
      </DialogTitle>
      <DialogContent dividers>
        {!posts && <Progress />}
        {posts && tiles.length === 0 &&
          <EmptyList compact>
            {i18n.t('albums:items.empty')}
          </EmptyList>}
        {tiles.length > 0 &&
          <>
            <Typography
              variant="body2"
              color="text.secondary"
              role="status"
              sx={{ pb: 2 }}
            >
              {count > 0 ?
                i18n.t('albums:removeMany.chosen', { count }) :
                i18n.t('albums:removeMany.explain')}
            </Typography>
            <Box
              component="ul"
              sx={{
                listStyle: 'none',
                m: 0,
                p: 0,
                display: 'grid',
                gridTemplateColumns: { xs: 'repeat(3, minmax(0, 1fr))', sm: 'repeat(4, minmax(0, 1fr))' },
                gap: 1,
              }}
            >
              {tiles.map((tile) => {
                const isChosen = chosen.includes(tile.post.id);
                return (
                  <Box component="li" key={`remove-${tile.key}`} sx={{ aspectRatio: '1' }}>
                    <ButtonBase
                      aria-pressed={isChosen}
                      aria-label={tile.alt || tile.title || i18n.t('albums:items.photo')}
                      disabled={removing}
                      onClick={() => {
                        setChosen((before) => { return toggled(before, tile.post.id); });
                      }}
                      sx={{
                        position: 'relative',
                        width: '100%',
                        height: '100%',
                        borderRadius: 1,
                        overflow: 'hidden',
                        outline: isChosen ? 2 : 0,
                        outlineColor: 'primary.main',
                        outlineOffset: -2,
                        '&.Mui-focusVisible': { outline: 2, outlineColor: 'primary.main', outlineOffset: 2 },
                      }}
                    >
                      <Box
                        component="img"
                        src={tile.src}
                        alt=""
                        loading="lazy"
                        sx={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover',
                          display: 'block',
                          opacity: isChosen ? 0.6 : 1,
                          transition: 'opacity 150ms',
                        }}
                      />
                      <Box
                        aria-hidden
                        sx={{
                          position: 'absolute',
                          top: 4,
                          right: 4,
                          display: 'flex',
                          borderRadius: '50%',
                          bgcolor: isChosen ? 'common.white' : 'rgba(0, 0, 0, 0.3)',
                          color: isChosen ? 'primary.main' : 'common.white',
                        }}
                      >
                        {isChosen ? <ChosenIcon /> : <UnchosenIcon />}
                      </Box>
                    </ButtonBase>
                  </Box>
                );
              })}
            </Box>
          </>}
      </DialogContent>
      <DialogActions>
        <Button fullWidth onClick={onClose} disabled={removing}>
          {i18n.t('actions:cancel')}
        </Button>
        <Button
          fullWidth
          variant="contained"
          onClick={handleRemove}
          disabled={removing || chosen.length === 0}
        >
          {removing ? <CircularProgress size={24} /> : i18n.t('albums:removeMany.confirm')}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

RemovePhotosDialog.propTypes = {
  album: PropTypes.shape({
    id: PropTypes.number.isRequired,
  }).isRequired,
  onClose: PropTypes.func.isRequired,
};

export default RemovePhotosDialog;
