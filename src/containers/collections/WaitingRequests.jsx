import React, { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { useDispatch, useSelector } from 'react-redux';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogContent from '@mui/material/DialogContent';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemText from '@mui/material/ListItemText';
import useMediaQuery from '@mui/material/useMediaQuery';
import WaitingIcon from '@mui/icons-material/HourglassEmptyOutlined';

import actions from '../../actions';
import apis from '../../api';
import i18n from '../../languages';
import permissions from '../../permissions/medium';
import utils from '../../utils';
import { formatDated } from '../../utils/timelineDates';
import ListDialogHeader from '../../components/ListDialogHeader';
import { nameOf, pictureOf } from './ArrangeDialog';
import { ITEMS_CHANGED, announceItemsChanged } from './itemsChanged';

// Whether the viewer looks after what waits to go in a collection: whoever
// may change one made here, published, as only a published one is asked
// to take posts (anahita-services decision 60).
export const seesWaiting = (viewer, collection) => {
  return Boolean(viewer && viewer.id && collection && !collection.draft) &&
    permissions.canEdit(viewer, collection) &&
    !utils.federation.isRemote(collection);
};

// One post waiting: its picture, what it is called, who asked, and in a
// timeline the date asked for; Decline, then Approve.
const Row = ({
  post, ns, busy, onAnswer,
}) => {
  const picture = pictureOf(post);
  const asker = post.addedBy ? utils.node.getActorName(post.addedBy) : '';
  const lines = [
    asker && i18n.t(`${ns}:waiting.from`, { name: asker }),
    post.dated && formatDated(post.dated),
  ].filter(Boolean).join(' · ');
  return (
    <ListItem divider sx={{ gap: 2, alignItems: 'center', flexWrap: 'wrap' }}>
      {picture &&
        <Box
          component="img"
          src={picture}
          alt=""
          loading="lazy"
          sx={{
            width: 48, height: 48, objectFit: 'cover', borderRadius: 1, flexShrink: 0,
          }}
        />}
      <ListItemText
        primary={nameOf(post)}
        secondary={lines || null}
        slotProps={{ primary: { noWrap: true } }}
        sx={{ minWidth: 0, flex: 1 }}
      />
      <Box sx={{ display: 'flex', gap: 1, flexShrink: 0 }}>
        <Button size="small" color="inherit" disabled={busy} onClick={() => { onAnswer(post, false); }}>
          {i18n.t(`${ns}:waiting.decline`)}
        </Button>
        <Button size="small" variant="outlined" disabled={busy} onClick={() => { onAnswer(post, true); }}>
          {i18n.t(`${ns}:waiting.approve`)}
        </Button>
      </Box>
    </ListItem>
  );
};

Row.propTypes = {
  post: PropTypes.shape({
    id: PropTypes.number.isRequired,
    addedBy: PropTypes.shape({ id: PropTypes.number }),
    dated: PropTypes.shape({ date: PropTypes.string }),
  }).isRequired,
  ns: PropTypes.string.isRequired,
  busy: PropTypes.bool.isRequired,
  onAnswer: PropTypes.func.isRequired,
};

// The posts followers asked to put in a collection, waiting for approval
// (anahita-services decision 60), on its page, for whoever may change it:
// "3 waiting" among the page's controls, when any wait, opening a list of
// them, each with Decline and Approve. Approved, a post goes in as put in by
// whoever asked, and the page reads its posts again.
const WaitingRequests = ({ collection }) => {
  const dispatch = useDispatch();
  const viewer = useSelector((state) => { return state.session.viewer; });
  const mobile = useMediaQuery((theme) => { return theme.breakpoints.down('sm'); });
  const ns = utils.node.getNamespace(collection);
  const looks = seesWaiting(viewer, collection);
  const [posts, setPosts] = useState([]);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(null);

  // Read when the page opens, and again whenever its posts change here.
  useEffect(() => {
    if (!looks) {
      return undefined;
    }
    let current = true;
    const read = () => {
      apis[ns].browseRequests(collection.id).then(({ data }) => {
        if (current) {
          setPosts(data.data || []);
        }
      }).catch(() => {});
    };
    read();
    const changed = (event) => {
      if (event.detail && event.detail.id === collection.id) {
        read();
      }
    };
    window.addEventListener(ITEMS_CHANGED, changed);
    return () => {
      current = false;
      window.removeEventListener(ITEMS_CHANGED, changed);
    };
  }, [looks, ns, collection.id]);

  // The last one answered, the list closes itself.
  useEffect(() => {
    if (open && posts.length === 0) {
      setOpen(false);
    }
  }, [open, posts.length]);

  if (!looks || posts.length === 0) {
    return null;
  }

  const answer = (post, approve) => {
    setBusy(post.id);
    const asked = approve ?
      apis[ns].approveRequest(collection.id, post.id) :
      apis[ns].deleteRequest(collection.id, post.id);
    asked.then(() => {
      setPosts((before) => { return before.filter((each) => { return each.id !== post.id; }); });
      if (approve) {
        announceItemsChanged(collection.id);
      }
      dispatch(actions.app.alert.success(i18n.t(`${ns}:waiting.${approve ? 'approved' : 'declined'}`)));
    }).catch(() => {
      dispatch(actions.app.alert.error(i18n.t(`${ns}:waiting.failed`)));
    }).finally(() => {
      setBusy(null);
    });
  };

  const label = i18n.t(`${ns}:waiting.button`, { count: posts.length });
  return (
    <>
      <Button
        size="small"
        color="inherit"
        startIcon={<WaitingIcon fontSize="small" />}
        onClick={() => { setOpen(true); }}
        sx={{ whiteSpace: 'nowrap', flexShrink: 0 }}
      >
        {label}
      </Button>
      {open &&
        <Dialog
          open
          onClose={() => { setOpen(false); }}
          fullScreen={mobile}
          fullWidth
          maxWidth="sm"
          aria-labelledby={`waiting-${collection.id}`}
        >
          <ListDialogHeader
            id={`waiting-${collection.id}`}
            title={i18n.t(`${ns}:waiting.title`)}
            onClose={() => { setOpen(false); }}
          />
          <DialogContent sx={{ p: 0 }}>
            <List disablePadding>
              {posts.map((post) => {
                return (
                  <Row
                    key={post.id}
                    post={post}
                    ns={ns}
                    busy={busy === post.id}
                    onAnswer={answer}
                  />
                );
              })}
            </List>
          </DialogContent>
        </Dialog>}
    </>
  );
};

WaitingRequests.propTypes = {
  collection: PropTypes.shape({
    id: PropTypes.number.isRequired,
    type: PropTypes.string,
    draft: PropTypes.bool,
  }).isRequired,
};

export default WaitingRequests;
