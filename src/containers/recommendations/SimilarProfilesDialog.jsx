import React, { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { useDispatch, useSelector } from 'react-redux';
import InfiniteScroll from 'react-infinite-scroll-component';

import Box from '@mui/material/Box';
import Dialog from '@mui/material/Dialog';
import DialogContent from '@mui/material/DialogContent';
import List from '@mui/material/List';
import Typography from '@mui/material/Typography';
import useMediaQuery from '@mui/material/useMediaQuery';

import ListDialogHeader from '../../components/ListDialogHeader';
import SuggestionRow from './SuggestionRow';
import Progress from '../../components/Progress';
import { dividedRowsSx } from '../../components/Citations';
import actions from '../../actions';
import api from '../../api';
import i18n from '../../languages';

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
                  <SuggestionRow
                    key={`similar-all-${item.actorId}`}
                    profile={item.actor}
                    canFollow={kind !== 'event'}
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
