import React, { useState } from 'react';
import PropTypes from 'prop-types';
import { useDispatch } from 'react-redux';

import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  TouchSensor,
  closestCenter,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

import Avatar from '@mui/material/Avatar';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import IconButton from '@mui/material/IconButton';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemAvatar from '@mui/material/ListItemAvatar';
import ListItemText from '@mui/material/ListItemText';
import Typography from '@mui/material/Typography';
import useMediaQuery from '@mui/material/useMediaQuery';
import DragIcon from '@mui/icons-material/DragIndicator';

import actions from '../../actions';
import api from '../../api';
import i18n from '../../languages';
import utils from '../../utils';
import CustomFeedIcon from '../../components/CustomFeedIcon';
import EmptyList from '../../components/EmptyList';
import { moved } from '../collections/ArrangeDialog';
import reasonOf, { isExplained } from './reasonOf';

const { getActorName } = utils.node;

// A feed on the home page, dragged by its handle to its place.
const Row = ({ feed, disabled }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: feed.id, disabled });

  return (
    <ListItem
      ref={setNodeRef}
      disableGutters
      sx={{
        pr: 2,
        transform: CSS.Translate.toString(transform),
        transition,
        position: 'relative',
        zIndex: isDragging ? 1 : 'auto',
        bgcolor: isDragging ? 'action.selected' : 'background.paper',
        borderRadius: 1,
      }}
    >
      <IconButton
        ref={setActivatorNodeRef}
        {...attributes}
        {...listeners}
        aria-label={i18n.t('customFeeds:arrange.handle', { name: feed.name })}
        disabled={disabled}
        sx={{ touchAction: 'none', cursor: isDragging ? 'grabbing' : 'grab', mr: 1 }}
      >
        <DragIcon />
      </IconButton>
      <ListItemAvatar>
        <Avatar>
          <CustomFeedIcon name={feed.icon} />
        </Avatar>
      </ListItemAvatar>
      <ListItemText
        primary={feed.name}
        secondary={i18n.t('customFeeds:list.by', { name: getActorName(feed.owner || {}) })}
        slotProps={{
          primary: { dir: 'auto', noWrap: true },
          secondary: { dir: 'auto', noWrap: true },
        }}
        sx={{ minWidth: 0 }}
      />
    </ListItem>
  );
};

Row.propTypes = {
  feed: PropTypes.object.isRequired,
  disabled: PropTypes.bool.isRequired,
};

// The feeds on the viewer's home page, their tabs there after Following,
// put in order by dragging (roadmap row 207), from the Feeds tab of their
// own profile. As a collection's posts are arranged
// (collections/ArrangeDialog.jsx): nothing changes until Save.
const ArrangeHomeDialog = ({ pinned, onClose }) => {
  const dispatch = useDispatch();
  const mobile = useMediaQuery((theme) => { return theme.breakpoints.down('sm'); });
  const original = pinned.map((feed) => { return feed.id; });
  const [ids, setIds] = useState(original);
  const [saving, setSaving] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 150, tolerance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const byId = {};
  pinned.forEach((feed) => { byId[feed.id] = feed; });
  const named = (id) => { return byId[id] ? byId[id].name : ''; };
  const placeOf = (id) => { return ids.indexOf(id) + 1; };

  const accessibility = {
    screenReaderInstructions: { draggable: i18n.t('customFeeds:arrange.instructions') },
    announcements: {
      onDragStart: ({ active }) => {
        return i18n.t('customFeeds:arrange.picked', { name: named(active.id) });
      },
      onDragOver: ({ active, over }) => {
        return over ?
          i18n.t('customFeeds:arrange.over', { name: named(active.id), place: placeOf(over.id) }) :
          undefined;
      },
      onDragEnd: ({ active, over }) => {
        return i18n.t('customFeeds:arrange.dropped', {
          name: named(active.id),
          place: placeOf(over ? over.id : active.id),
        });
      },
      onDragCancel: ({ active }) => {
        return i18n.t('customFeeds:arrange.cancelled', { name: named(active.id) });
      },
    },
  };

  const changed = ids.some((id, i) => { return id !== original[i]; });

  const handleSave = () => {
    setSaving(true);
    api.customFeeds.editPins(ids).then(() => {
      dispatch(actions.app.alert.success(i18n.t('customFeeds:arrange.saved')));
      onClose();
    }).catch((response) => {
      const reason = reasonOf(response);
      dispatch(actions.app.alert.error(i18n.t(isExplained(reason) ?
        `customFeeds:form.errors.${reason}` :
        'customFeeds:prompts.failed')));
      setSaving(false);
    });
  };

  return (
    <Dialog
      open
      onClose={saving ? undefined : onClose}
      fullScreen={mobile}
      fullWidth
      maxWidth="sm"
      aria-labelledby="feeds-arrange-title"
    >
      <DialogTitle id="feeds-arrange-title">
        {i18n.t('customFeeds:arrange.title')}
      </DialogTitle>
      <DialogContent dividers sx={{ px: 1 }}>
        {pinned.length === 0 &&
          <EmptyList compact>
            {i18n.t('customFeeds:arrange.empty')}
          </EmptyList>}
        {pinned.length > 0 &&
          <>
            <Typography variant="body2" color="text.secondary" sx={{ px: 1, pb: 1 }}>
              {i18n.t('customFeeds:arrange.explain')}
            </Typography>
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={({ active, over }) => {
                setIds((before) => { return moved(before, active.id, over && over.id); });
              }}
              accessibility={accessibility}
            >
              <SortableContext items={ids} strategy={verticalListSortingStrategy}>
                <List component="ol" disablePadding>
                  {ids.map((id) => {
                    return <Row key={id} feed={byId[id]} disabled={saving} />;
                  })}
                </List>
              </SortableContext>
            </DndContext>
          </>}
      </DialogContent>
      <DialogActions>
        <Button fullWidth onClick={onClose} disabled={saving}>
          {i18n.t('actions:cancel')}
        </Button>
        <Button
          fullWidth
          variant="contained"
          onClick={handleSave}
          disabled={saving || !changed}
        >
          {i18n.t('customFeeds:arrange.save')}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

ArrangeHomeDialog.propTypes = {
  // The feeds on the home page, in their order there.
  pinned: PropTypes.arrayOf(PropTypes.object).isRequired,
  onClose: PropTypes.func.isRequired,
};

export default ArrangeHomeDialog;
