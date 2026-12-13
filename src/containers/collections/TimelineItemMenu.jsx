import React, { useState } from 'react';
import PropTypes from 'prop-types';
import { useDispatch, useSelector } from 'react-redux';

import IconButton from '@mui/material/IconButton';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import MoreIcon from '@mui/icons-material/MoreVert';
import EditIcon from '@mui/icons-material/EditOutlined';
import ResetIcon from '@mui/icons-material/RestartAltOutlined';
import RemoveIcon from '@mui/icons-material/PlaylistRemoveOutlined';

import actions from '../../actions';
import apis from '../../api';
import i18n from '../../languages';
import permissions from '../../permissions/medium';
import utils from '../../utils';
import DialogConfirm from '../../components/DialogConfirm';
import MenuItemLabel from '../../components/MenuItemLabel';
import { isEdited, ownDatedOf } from '../../utils/timelineDates';
import { announceItemsChanged } from './itemsChanged';
import TimelineItemDialog from './TimelineItemDialog';
import useRemoveFromCollection from './useRemoveFromCollection';
import ViewPostMenuItem from '../controls/medium/View';

// The ⋮ on a post's card in a timeline (roadmap row 66, decision 58), in
// place of Arrange: View, to the post's own page, for anybody, for the card
// opens the light box (the user, 2026-12-13); Edit, its date and caption
// in one dialog; Reset, back
// to the post's own date and no caption, asked first; and Remove from
// timeline. Edit and Reset for whoever may change the timeline; Remove for
// them, for whoever put the post in and for its author, as the server
// allows.
const TimelineItemMenu = ({ timeline, post }) => {
  const dispatch = useDispatch();
  const viewer = useSelector((state) => { return state.session.viewer; });
  const ns = utils.node.getNamespace(timeline);
  const removal = useRemoveFromCollection(viewer, post);
  const [anchor, setAnchor] = useState(null);
  const [editing, setEditing] = useState(false);
  const [asking, setAsking] = useState(null);
  const [saving, setSaving] = useState(false);

  const mayEdit = Boolean(viewer && viewer.id) && permissions.canEdit(viewer, timeline) &&
    !utils.federation.isRemote(timeline);
  const resettable = mayEdit && isEdited(post.dated, post) && Boolean(ownDatedOf(post));
  const save = (dated, done) => {
    setSaving(true);
    apis[ns].putItem(timeline.id, post.id, dated).then(() => {
      // Read again: the cards glide to their new places (TimelineList).
      announceItemsChanged(timeline.id);
      dispatch(actions.app.alert.success(i18n.t(done)));
      setEditing(false);
    }).catch(() => {
      dispatch(actions.app.alert.error(i18n.t('timelines:item.failed')));
    }).finally(() => {
      setSaving(false);
    });
  };

  const item = (key, label, icon, onClick) => {
    return (
      <MenuItem
        key={key}
        onClick={() => {
          setAnchor(null);
          onClick();
        }}
      >
        <MenuItemLabel icon={icon}>{label}</MenuItemLabel>
      </MenuItem>
    );
  };

  return (
    <>
      <IconButton
        size="small"
        aria-label={i18n.t('actions:more')}
        aria-haspopup="true"
        onClick={(event) => { setAnchor(event.currentTarget); }}
      >
        <MoreIcon fontSize="small" />
      </IconButton>
      <Menu anchorEl={anchor} open={Boolean(anchor)} onClose={() => { setAnchor(null); }}>
        <ViewPostMenuItem post={post} onDone={() => { setAnchor(null); }} key="view" />
        {[
          mayEdit && item('edit', i18n.t('actions:edit'), <EditIcon fontSize="small" />, () => {
            setEditing(true);
          }),
          resettable && item('reset', i18n.t('timelines:item.reset'), <ResetIcon fontSize="small" />, () => {
            setAsking('reset');
          }),
          removal.canRemove && item('remove', removal.label, <RemoveIcon fontSize="small" />, () => {
            setAsking('remove');
          }),
        ].filter(Boolean)}
      </Menu>
      {editing &&
        <TimelineItemDialog
          post={post}
          dated={post.dated}
          saving={saving}
          onSave={(dated) => { save(dated, 'timelines:item.saved'); }}
          onClose={() => { setEditing(false); }}
        />}
      <DialogConfirm
        open={asking === 'reset'}
        onClose={() => { setAsking(null); }}
        onConfirm={() => {
          setAsking(null);
          save({ ...ownDatedOf(post), caption: '' }, 'timelines:item.wasReset');
        }}
        title={i18n.t('timelines:item.resetTitle')}
        message={i18n.t('timelines:item.resetMessage')}
        confirm={i18n.t('timelines:item.reset')}
      />
      <DialogConfirm
        open={asking === 'remove'}
        onClose={() => { setAsking(null); }}
        onConfirm={() => {
          setAsking(null);
          removal.remove();
        }}
        title={removal.confirmTitle}
        message={removal.confirmMessage}
        confirm={removal.confirmLabel}
      />
    </>
  );
};

TimelineItemMenu.propTypes = {
  timeline: PropTypes.shape({
    id: PropTypes.number.isRequired,
    type: PropTypes.string,
  }).isRequired,
  post: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.number, PropTypes.string]).isRequired,
    createdAt: PropTypes.string,
    dated: PropTypes.object,
  }).isRequired,
};

export default TimelineItemMenu;
