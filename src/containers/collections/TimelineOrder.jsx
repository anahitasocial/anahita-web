import React, { useState } from 'react';
import PropTypes from 'prop-types';
import { useDispatch, useSelector } from 'react-redux';

import Button from '@mui/material/Button';
import OrderIcon from '@mui/icons-material/SwapVertOutlined';

import actions from '../../actions';
import i18n from '../../languages';
import permissions from '../../permissions/medium';
import utils from '../../utils';
import collectionKinds from '../../utils/collectionKinds';
import { announceItemsChanged } from './itemsChanged';

// Oldest first or newest first, on a timeline's page (roadmap row 66): the
// timeline's own setting, so everybody reads it in the same order, turned
// over here by whoever may change it (the user, 2026-12-08). It says the
// order it is in; its accessible name, what a press does.
// Whether the viewer may turn a timeline's order over: a timeline made
// here, that the viewer may change.
export const canTurnOrder = (viewer, timeline) => {
  const kind = collectionKinds.of(timeline);
  return Boolean(viewer && viewer.id && kind && kind.dated) &&
    permissions.canEdit(viewer, timeline) &&
    !utils.federation.isRemote(timeline);
};

const TimelineOrder = ({ timeline }) => {
  const dispatch = useDispatch();
  const viewer = useSelector((state) => { return state.session.viewer; });
  const [saving, setSaving] = useState(false);
  const ns = utils.node.getNamespace(timeline);

  if (!canTurnOrder(viewer, timeline)) {
    return null;
  }

  const newest = Boolean(timeline.newestFirst);
  const shown = i18n.t(newest ? 'timelines:order.newest' : 'timelines:order.oldest');
  const label = i18n.t(newest ? 'timelines:order.toOldest' : 'timelines:order.toNewest');

  const handleClick = () => {
    setSaving(true);
    dispatch(actions[ns].edit({
      id: timeline.id,
      title: timeline.title || '',
      content: timeline.content || '',
      newest_first: !newest,
    })).then(() => {
      announceItemsChanged(timeline.id);
    }).catch(() => {
      dispatch(actions.app.alert.error(i18n.t('timelines:order.failed')));
    }).finally(() => {
      setSaving(false);
    });
  };

  return (
    <Button
      size="small"
      color="inherit"
      startIcon={<OrderIcon fontSize="small" />}
      aria-label={label}
      title={label}
      onClick={handleClick}
      disabled={saving}
      sx={{ whiteSpace: 'nowrap', flexShrink: 0 }}
    >
      {shown}
    </Button>
  );
};

TimelineOrder.propTypes = {
  timeline: PropTypes.shape({
    id: PropTypes.number.isRequired,
    type: PropTypes.string,
    title: PropTypes.string,
    content: PropTypes.string,
    newestFirst: PropTypes.bool,
  }).isRequired,
};

export default TimelineOrder;
