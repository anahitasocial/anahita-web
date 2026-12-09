import React, { useState } from 'react';
import PropTypes from 'prop-types';
import { useDispatch } from 'react-redux';

import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import IconButton from '@mui/material/IconButton';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import MoreIcon from '@mui/icons-material/MoreVert';
import AddIcon from '@mui/icons-material/AddCommentOutlined';
import EditIcon from '@mui/icons-material/EditOutlined';
import RemoveIcon from '@mui/icons-material/DeleteOutlined';

import actions from '../../actions';
import apis from '../../api';
import i18n from '../../languages';
import utils from '../../utils';
import MenuItemLabel from '../../components/MenuItemLabel';
import { CAPTION_MAX } from '../../utils/timelineDates';
import { announceItemsChanged } from './itemsChanged';

// A post's caption in a timeline (roadmap row 66, decision 58): one field,
// as the reply box is, Enter to save and Shift and Enter for a new line.
// The timeline's alone: the post itself does not change.
export const CaptionDialog = ({
  caption = '', saving = false, onSave, onClose,
}) => {
  const [text, setText] = useState(caption);

  const handleKeyDown = (event) => {
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      onSave(text.trim());
    }
  };

  return (
    <Dialog open onClose={saving ? undefined : onClose} fullWidth maxWidth="sm" aria-labelledby="timeline-caption-title">
      <DialogTitle id="timeline-caption-title">
        {i18n.t('timelines:caption.title')}
      </DialogTitle>
      <DialogContent>
        <TextField
          autoFocus
          fullWidth
          multiline
          minRows={3}
          maxRows={10}
          value={text}
          placeholder={i18n.t('timelines:caption.placeholder')}
          onChange={(event) => { setText(event.target.value.slice(0, CAPTION_MAX)); }}
          onKeyDown={handleKeyDown}
          disabled={saving}
          helperText={i18n.t('timelines:caption.help')}
          slotProps={{
            htmlInput: {
              maxLength: CAPTION_MAX,
              dir: 'auto',
              'aria-label': i18n.t('timelines:caption.title'),
            },
          }}
          sx={{ mt: 1 }}
        />
      </DialogContent>
      <DialogActions>
        <Button fullWidth onClick={onClose} disabled={saving}>
          {i18n.t('actions:cancel')}
        </Button>
        <Button
          fullWidth
          variant="contained"
          onClick={() => { onSave(text.trim()); }}
          disabled={saving || text.trim() === (caption || '').trim()}
        >
          {saving ? <CircularProgress size={24} /> : i18n.t('actions:save')}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

CaptionDialog.propTypes = {
  caption: PropTypes.string,
  saving: PropTypes.bool,
  // Given the caption, trimmed.
  onSave: PropTypes.func.isRequired,
  onClose: PropTypes.func.isRequired,
};

// The ⋮ on a post's card in a timeline, for whoever may change the
// timeline: Add caption, or Edit caption and Remove caption.
const TimelineCaption = ({ timeline, post, sx = null }) => {
  const dispatch = useDispatch();
  const ns = utils.node.getNamespace(timeline);
  const [anchor, setAnchor] = useState(null);
  const [writing, setWriting] = useState(false);
  const [saving, setSaving] = useState(false);
  const caption = (post.dated && post.dated.caption) || '';

  const save = (text, done) => {
    setSaving(true);
    apis[ns].putItem(timeline.id, post.id, { caption: text }).then(() => {
      announceItemsChanged(timeline.id);
      dispatch(actions.app.alert.success(i18n.t(done)));
      setWriting(false);
    }).catch(() => {
      dispatch(actions.app.alert.error(i18n.t('timelines:caption.failed')));
    }).finally(() => {
      setSaving(false);
    });
  };

  const item = (key, icon, onClick) => {
    return (
      <MenuItem
        key={key}
        onClick={() => {
          setAnchor(null);
          onClick();
        }}
      >
        <MenuItemLabel icon={icon}>
          {i18n.t(`timelines:caption.${key}`)}
        </MenuItemLabel>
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
        sx={sx}
      >
        <MoreIcon fontSize="small" />
      </IconButton>
      <Menu anchorEl={anchor} open={Boolean(anchor)} onClose={() => { setAnchor(null); }}>
        {caption ?
          [
            item('edit', <EditIcon fontSize="small" />, () => { setWriting(true); }),
            item('remove', <RemoveIcon fontSize="small" />, () => { save('', 'timelines:caption.removed'); }),
          ] :
          item('add', <AddIcon fontSize="small" />, () => { setWriting(true); })}
      </Menu>
      {writing &&
        <CaptionDialog
          caption={caption}
          saving={saving}
          onSave={(text) => { save(text, text ? 'timelines:caption.saved' : 'timelines:caption.removed'); }}
          onClose={() => { setWriting(false); }}
        />}
    </>
  );
};

TimelineCaption.propTypes = {
  timeline: PropTypes.shape({
    id: PropTypes.number.isRequired,
    type: PropTypes.string,
  }).isRequired,
  post: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.number, PropTypes.string]).isRequired,
    dated: PropTypes.object,
  }).isRequired,
  sx: PropTypes.object,
};

export default TimelineCaption;
