import React, { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { useDispatch, useSelector } from 'react-redux';
import InfiniteScroll from 'react-infinite-scroll-component';
import slugify from 'slugify';

import { Link as RouterLink } from 'react-router-dom';
import Box from '@mui/material/Box';
import Dialog from '@mui/material/Dialog';
import DialogContent from '@mui/material/DialogContent';
import IconButton from '@mui/material/IconButton';
import Link from '@mui/material/Link';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemAvatar from '@mui/material/ListItemAvatar';
import ListItemText from '@mui/material/ListItemText';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import useMediaQuery from '@mui/material/useMediaQuery';

import DismissIcon from '@mui/icons-material/Close';

import ActorAvatar from '../../components/ActorAvatar';
import ListDialogHeader from '../../components/ListDialogHeader';
import Progress from '../../components/Progress';
import { dividedRowsSx } from '../../components/Citations';
import ControlFollow from '../controls/Follow';
import actions from '../../actions';
import api from '../../api';
import i18n from '../../languages';
import utils from '../../utils';

const { getActorName, getURL } = utils.node;

// How many are read at a time as the list is scrolled.
const PAGE = 12;

// Not interested in this one: never suggested to the viewer again, here or
// on Recommendations (the user, 2026-12-13). Said on the window, so that
// the card the dialog was opened from reads its three again.
export const SIMILAR_DISMISSED = 'anahita:similar-dismissed';

export const useDismissSimilar = () => {
  const dispatch = useDispatch();
  return (profile) => {
    return api.recommendations.setDismissed(profile, true).then(() => {
      window.dispatchEvent(new CustomEvent(SIMILAR_DISMISSED));
    }).catch((error) => {
      dispatch(actions.app.alert.error(i18n.t('recommendations:failed')));
      throw error;
    });
  };
};

// The ✕ that turns one down. Small after Follow at a row's end, where it
// is not the row's main action.
export const DismissButton = ({ onClick, small = false, sx = undefined }) => {
  return (
    <Tooltip title={i18n.t('recommendations:dismiss')}>
      <IconButton
        size="small"
        aria-label={i18n.t('recommendations:dismiss')}
        onClick={onClick}
        sx={small ? { p: 0.5, ...sx } : sx}
      >
        <DismissIcon fontSize="small" sx={small ? { fontSize: 16 } : undefined} />
      </IconButton>
    </Tooltip>
  );
};

DismissButton.propTypes = {
  onClick: PropTypes.func.isRequired,
  small: PropTypes.bool,
  sx: PropTypes.object,
};

// One similar profile, the same row on the card of three and in the
// dialog See all opens: its photo, small, its name and its handle, cut short
// before Follow, a small text button, and a small ✕ after it, at the
// row's end; quiet and short, so the card stays light beside a profile's
// posts (the user, 2026-12-13). An event is answered on its own page, not
// followed from here, as on Recommendations: its ✕ alone.
export const SimilarRow = ({ profile, kind, onDismiss = null }) => {
  return (
    <ListItem
      component="div"
      secondaryAction={onDismiss &&
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          {kind !== 'event' && <ControlFollow actor={profile} size="small" />}
          <DismissButton small onClick={onDismiss} />
        </Box>}
    >
      {/* A small photo, 40 pixels, MUI's own Avatar size, leaving the
          name room in the narrow column beside a profile's posts (the
          user, 2026-12-13). */}
      <ListItemAvatar
        sx={{
          minWidth: 56,
          '& .MuiAvatar-root': { width: 40, height: 40, fontSize: 16 },
        }}
      >
        <ActorAvatar actor={profile} linked />
      </ListItemAvatar>
      <ListItemText
        sx={{ minWidth: 0 }}
        primary={
          <Link component={RouterLink} to={getURL(profile)} color="inherit" underline="hover">
            {getActorName(profile)}
          </Link>
        }
        secondary={utils.federation.displayHandle(profile, slugify)}
        slotProps={{
          primary: { noWrap: true },
          secondary: { noWrap: true, dir: 'ltr' },
        }}
      />
    </ListItem>
  );
};

SimilarRow.propTypes = {
  profile: PropTypes.object.isRequired,
  kind: PropTypes.string.isRequired,
  // Turns it down; none for somebody not signed in, who has no Follow
  // either.
  onDismiss: PropTypes.func,
};

// Every profile similar to a profile, best first, in the rows the card has,
// each to follow or turn down: what See all on the card of three opens. Not
// the light box related posts open in, for these are profiles to follow,
// not posts to read one by one (the user, 2026-12-13).
const SimilarProfilesDialog = ({
  actor, kind, open, onClose,
}) => {
  const mobile = useMediaQuery((theme) => { return theme.breakpoints.down('sm'); });
  const isAuthenticated = useSelector((state) => { return state.session.isAuthenticated; });
  const dismissSimilar = useDismissSimilar();
  const [list, setList] = useState(null);
  const [failed, setFailed] = useState(false);
  const scrollId = `similar-scroll-${actor.id}`;

  const load = (start) => {
    return api.recommendations.similarProfiles(actor, { start, limit: PAGE }).then((result) => {
      const data = result.data || {};
      setList((before) => {
        const rows = start === 0 ? [] : before.rows;
        const shown = new Set(rows.map((row) => { return row.actorId; }));
        return {
          rows: rows.concat((data.items || []).filter((item) => {
            return item.actor && !shown.has(item.actorId);
          })),
          total: data.total || 0,
        };
      });
    }).catch(() => {
      setFailed(true);
    });
  };

  useEffect(() => {
    if (open) {
      setList(null);
      setFailed(false);
      load(0);
    }
  }, [open, actor.id]);

  const dismiss = (item) => {
    dismissSimilar(item.actor).then(() => {
      setList((before) => {
        return {
          rows: before.rows.filter((row) => { return row.actorId !== item.actorId; }),
          total: Math.max(0, before.total - 1),
        };
      });
    }).catch(() => {});
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullScreen={mobile}
      fullWidth
      maxWidth="sm"
      slotProps={{ paper: { sx: mobile ? {} : { height: 'min(720px, calc(100% - 64px))' } } }}
      aria-labelledby={`similar-title-${actor.id}`}
    >
      <ListDialogHeader
        id={`similar-title-${actor.id}`}
        title={i18n.t(`recommendations:similar.${kind}`)}
        onClose={onClose}
      />
      {/* The list scrolls inside the dialog, so that is what is watched
          for its end. */}
      <DialogContent dividers id={scrollId} sx={{ p: 0 }}>
        {!list && !failed && <Progress />}
        {failed &&
          <Typography variant="body2" color="error" role="alert" sx={{ p: 2 }}>
            {i18n.t('recommendations:failed')}
          </Typography>}
        {list &&
          <InfiniteScroll
            dataLength={list.rows.length}
            next={() => { load(list.rows.length); }}
            hasMore={list.rows.length < list.total}
            loader={<Progress key="similar-progress" />}
            scrollableTarget={scrollId}
            style={{ overflow: 'visible' }}
          >
            <List sx={dividedRowsSx}>
              {list.rows.map((item) => {
                return (
                  <SimilarRow
                    key={`similar-all-${item.actorId}`}
                    profile={item.actor}
                    kind={kind}
                    onDismiss={isAuthenticated ? () => { dismiss(item); } : null}
                  />
                );
              })}
            </List>
          </InfiniteScroll>}
      </DialogContent>
    </Dialog>
  );
};

SimilarProfilesDialog.propTypes = {
  actor: PropTypes.object.isRequired,
  // The kind of profile: person, group, event or channel.
  kind: PropTypes.string.isRequired,
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
};

export default SimilarProfilesDialog;
