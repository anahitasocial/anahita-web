import React, { useEffect, useState } from 'react';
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
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

import Avatar from '@mui/material/Avatar';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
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
import DateIcon from '@mui/icons-material/EditCalendarOutlined';

import actions from '../../actions';
import apis from '../../api';
import i18n from '../../languages';
import utils from '../../utils';
import videos from '../../utils/videos';
import ActorAvatar from '../../components/ActorAvatar';
import { excerptOf } from '../../components/EmbedParts';
import { whoIs } from '../../components/Citations';
import EmptyList from '../../components/EmptyList';
import Progress from '../../components/Progress';
import collectionKinds from '../../utils/collectionKinds';
import { formatDated, inDateOrder } from '../../utils/timelineDates';
import { announceItemsChanged } from './itemsChanged';
import DatedDialog from './DatedDialog';

const { getAuthor, getCoverURL, getPortraitURL } = utils.node;

// The picture a post is known by in the list: a photo's square, a video's
// poster, an article's cover; else whoever wrote it.
export const pictureOf = (post) => {
  if (post.video && post.video.poster) {
    return videos.urlOf(post.video.poster);
  }
  return getPortraitURL(post, 'square') || getCoverURL(post, 'small') || '';
};

// What a post is called in a row and in what a screen reader is told.
export const nameOf = (post) => {
  return post.title || excerptOf(post.content, 160) || '';
};

// The ids in a new order, or the same list when nothing moved.
export const moved = (ids, activeId, overId) => {
  if (!overId || activeId === overId) {
    return ids;
  }
  return arrayMove(ids, ids.indexOf(activeId), ids.indexOf(overId));
};

// A dated post's date and label, in a row of Arrange.
const datedLine = (dated) => {
  if (!dated) {
    return ' ';
  }
  return [formatDated(dated), dated.label].filter(Boolean).join(' · ');
};

// One post, a row of one height, dragged by its handle: the rest of the
// row is left to scroll the list with, on a touch screen. In a timeline,
// where the dates keep the order, there is no handle: its date and label
// under it instead, and a button at its end to change them.
const Row = ({
  post, ns, disabled, dated = null, onDate = null,
}) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: post.id, disabled });
  const author = getAuthor(post);
  const picture = pictureOf(post);
  const byWhom = author ? whoIs(author) : ' ';
  const secondary = onDate ? datedLine(dated) : byWhom;

  return (
    <ListItem
      ref={setNodeRef}
      disableGutters
      sx={{
        pr: 2,
        // No handle before it in a timeline: its own room at the start.
        pl: onDate ? 2 : 0,
        transform: CSS.Translate.toString(transform),
        transition,
        position: 'relative',
        zIndex: isDragging ? 1 : 'auto',
        bgcolor: isDragging ? 'action.selected' : 'background.paper',
        borderRadius: 1,
      }}
    >
      {!onDate &&
      <IconButton
        ref={setActivatorNodeRef}
        {...attributes}
        {...listeners}
        aria-label={i18n.t(`${ns}:arrange.handle`, { name: nameOf(post) })}
        disabled={disabled}
        sx={{ touchAction: 'none', cursor: isDragging ? 'grabbing' : 'grab', mr: 1 }}
      >
        <DragIcon />
      </IconButton>}
      <ListItemAvatar>
        {picture ?
          <Avatar variant="rounded" src={picture} alt="" /> :
          author && <ActorAvatar actor={author} />}
      </ListItemAvatar>
      <ListItemText
        primary={nameOf(post)}
        secondary={secondary}
        slotProps={{
          primary: { dir: 'auto', noWrap: true },
          secondary: { dir: 'auto', noWrap: true },
        }}
        sx={{ minWidth: 0 }}
      />
      {onDate &&
        <IconButton
          aria-label={i18n.t(`${ns}:arrange.edit`, { name: nameOf(post) })}
          title={i18n.t('timelines:dated.title')}
          disabled={disabled}
          onClick={onDate}
          sx={{ ml: 1 }}
        >
          <DateIcon />
        </IconButton>}
    </ListItem>
  );
};

Row.propTypes = {
  post: PropTypes.object.isRequired,
  ns: PropTypes.string.isRequired,
  disabled: PropTypes.bool.isRequired,
  dated: PropTypes.object,
  onDate: PropTypes.func,
};

// Why the order was not kept, in words.
export const failureOf = (error, ns = 'collections') => {
  const data = error && error.response && error.response.data;
  return data && data.error === 'order_mismatch' ?
    `${ns}:arrange.changed` :
    `${ns}:arrange.failed`;
};

// Arrange (roadmap row 66): a collection's posts as a list, dragged into
// the order they are to be in, by a handle, with a finger, a mouse or the
// keyboard. Nothing changes until Save. Full screen on a mobile.
const ArrangeDialog = ({ collection, onClose }) => {
  // Its kind's address and words: /collections.
  const ns = utils.node.getNamespace(collection);
  const dispatch = useDispatch();
  const mobile = useMediaQuery((theme) => { return theme.breakpoints.down('sm'); });
  const [posts, setPosts] = useState(null);
  const [ids, setIds] = useState([]);
  const [saving, setSaving] = useState(false);
  // A timeline's: each post's date and label, as changed here, and the
  // post whose are being changed.
  const isDated = Boolean(collectionKinds.of(collection)?.dated);
  const [dates, setDates] = useState({});
  const [dating, setDating] = useState(null);

  useEffect(() => {
    let current = true;
    apis[ns].browseItems(collection.id).then((response) => {
      if (current) {
        const read = response.data.data || [];
        setPosts(read);
        setIds(read.map((post) => { return post.id; }));
        setDates(Object.fromEntries(read.map((post) => { return [post.id, post.dated || null]; })));
      }
    }).catch(() => {
      if (current) {
        setPosts([]);
      }
    });
    return () => { current = false; };
  }, [collection.id]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 150, tolerance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const byId = {};
  (posts || []).forEach((post) => { byId[post.id] = post; });
  const named = (id) => { return byId[id] ? nameOf(byId[id]) : ''; };
  const placeOf = (id) => { return ids.indexOf(id) + 1; };

  // What a screen reader is told, in the viewer's language.
  const accessibility = {
    screenReaderInstructions: { draggable: i18n.t(`${ns}:arrange.instructions`) },
    announcements: {
      onDragStart: ({ active }) => {
        return i18n.t(`${ns}:arrange.picked`, { name: named(active.id) });
      },
      onDragOver: ({ active, over }) => {
        return over ?
          i18n.t(`${ns}:arrange.over`, { name: named(active.id), place: placeOf(over.id) }) :
          undefined;
      },
      onDragEnd: ({ active, over }) => {
        return i18n.t(`${ns}:arrange.dropped`, {
          name: named(active.id),
          place: placeOf(over ? over.id : active.id),
        });
      },
      onDragCancel: ({ active }) => {
        return i18n.t(`${ns}:arrange.cancelled`, { name: named(active.id) });
      },
    },
  };

  const handleDragEnd = ({ active, over }) => {
    setIds((before) => { return moved(before, active.id, over && over.id); });
  };

  const original = (posts || []).map((post) => { return post.id; });
  // A timeline's posts whose date or label changed here.
  const redated = (posts || []).filter((post) => {
    return JSON.stringify(dates[post.id] || null) !== JSON.stringify(post.dated || null);
  });
  const changed = isDated ?
    redated.length > 0 :
    ids.some((id, i) => { return id !== original[i]; });

  // A timeline's posts in the order of their dates as changed here, as the
  // server will keep them: the newest first, when it is so.
  const ordered = isDated && posts ?
    inDateOrder(posts, (post) => { return dates[post.id]; }).map((post) => { return post.id; }) :
    ids;
  const shownIds = isDated && collection.newestFirst ? [...ordered].reverse() : ordered;

  const handleSaveDates = () => {
    setSaving(true);
    // One after another: each put re-arranges the timeline.
    redated.reduce((done, post) => {
      return done.then(() => { return apis[ns].putItem(collection.id, post.id, dates[post.id]); });
    }, Promise.resolve()).then(() => {
      announceItemsChanged(collection.id);
      dispatch(actions.app.alert.success(i18n.t(`${ns}:arrange.saved`)));
      onClose();
    }).catch((error) => {
      dispatch(actions.app.alert.error(i18n.t(failureOf(error, ns))));
      setSaving(false);
    });
  };

  const handleSave = () => {
    if (isDated) {
      handleSaveDates();
      return;
    }
    setSaving(true);
    apis[ns].editOrder(collection.id, ids).then(() => {
      announceItemsChanged(collection.id);
      dispatch(actions.app.alert.success(i18n.t(`${ns}:arrange.saved`)));
      onClose();
    }).catch((error) => {
      dispatch(actions.app.alert.error(i18n.t(failureOf(error, ns))));
      setSaving(false);
    });
  };

  const titleId = `collection-arrange-title-${collection.id}`;

  return (
    <Dialog
      open
      onClose={saving ? undefined : onClose}
      fullScreen={mobile}
      fullWidth
      maxWidth="sm"
      aria-labelledby={titleId}
    >
      <DialogTitle id={titleId}>
        {i18n.t(`${ns}:arrange.title`)}
      </DialogTitle>
      <DialogContent dividers sx={{ px: 1 }}>
        {!posts && <Progress />}
        {posts && posts.length === 0 &&
          <EmptyList compact>
            {i18n.t(`${ns}:items.empty`)}
          </EmptyList>}
        {posts && posts.length > 0 &&
          <>
            <Typography variant="body2" color="text.secondary" sx={{ px: 1, pb: 1 }}>
              {i18n.t(`${ns}:arrange.explain`)}
            </Typography>
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={handleDragEnd}
              accessibility={accessibility}
            >
              <SortableContext items={ids} strategy={verticalListSortingStrategy}>
                <List component="ol" disablePadding>
                  {shownIds.map((id) => {
                    return (
                      <Row
                        key={id}
                        post={byId[id]}
                        ns={ns}
                        disabled={saving}
                        dated={dates[id]}
                        onDate={isDated ? () => { setDating(id); } : null}
                      />
                    );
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
          {saving ? <CircularProgress size={24} /> : i18n.t('actions:save')}
        </Button>
      </DialogActions>
      {dating &&
        <DatedDialog
          dated={dates[dating]}
          onClose={() => { setDating(null); }}
          onDone={(next) => {
            setDates((before) => { return { ...before, [dating]: next }; });
            setDating(null);
          }}
        />}
    </Dialog>
  );
};

ArrangeDialog.propTypes = {
  collection: PropTypes.shape({
    id: PropTypes.number.isRequired,
    type: PropTypes.string,
    // A timeline's: its newest date at the top.
    newestFirst: PropTypes.bool,
  }).isRequired,
  onClose: PropTypes.func.isRequired,
};

export default ArrangeDialog;
