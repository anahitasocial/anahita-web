import React, { useState } from 'react';
import PropTypes from 'prop-types';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import useMediaQuery from '@mui/material/useMediaQuery';

import i18n from '../../languages';
import { excerptOf } from '../../components/EmbedParts';
import {
  CAPTION_MAX,
  DAY,
  PRECISIONS,
  YEAR,
  datedFrom,
  inputTypeOf,
  inputValueOf,
} from '../../utils/timelineDates';
import { pictureOf } from './ArrangeDialog';

// The post being edited, at the top, so that one knows which it is: its
// picture, its title and its description, as small as in a card.
const PostShown = ({ post }) => {
  const picture = pictureOf(post, true);
  const text = excerptOf(post.content, 160);
  return (
    <Stack direction="row" spacing={2} sx={{ alignItems: 'center', minWidth: 0 }}>
      {picture &&
        <Box
          component="img"
          src={picture}
          alt=""
          sx={{
            width: 64, height: 64, objectFit: 'cover', flexShrink: 0, borderRadius: 1,
          }}
        />}
      <Box sx={{ minWidth: 0 }}>
        {post.title &&
          <Typography
            variant="subtitle1"
            component="p"
            dir="auto"
            sx={{
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
              overflowWrap: 'anywhere',
            }}
          >
            {post.title}
          </Typography>}
        {text &&
          <Typography
            variant="body2"
            color={post.title ? 'text.secondary' : 'text.primary'}
            dir="auto"
            sx={{
              display: '-webkit-box',
              // Under a title, two lines; alone, three. A title, two.
              WebkitLineClamp: post.title ? 2 : 3,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
              overflowWrap: 'anywhere',
            }}
          >
            {text}
          </Typography>}
      </Box>
    </Stack>
  );
};

PostShown.propTypes = {
  post: PropTypes.shape({
    title: PropTypes.string,
    content: PropTypes.string,
  }).isRequired,
};

// A post's place in a timeline, edited from the ⋮ on its card (roadmap row
// 66, decision 58): its date, as precise as it is known, in the browser's
// own input for that precision, and its caption, as a gallery's wall card,
// in one field that saves on Enter, Shift and Enter for a new line, as a
// reply's does. Both are the timeline's: the post itself does not change.
const TimelineItemDialog = ({
  post = null, dated = null, saving = false, onSave, onClose,
}) => {
  const mobile = useMediaQuery((theme) => { return theme.breakpoints.down('sm'); });
  const [precision, setPrecision] = useState((dated && dated.precision) || DAY);
  const [value, setValue] = useState(inputValueOf(dated, precision));
  const [caption, setCaption] = useState((dated && dated.caption) || '');
  const [touched, setTouched] = useState(false);

  const read = datedFrom(value, precision);
  const invalid = touched && !read;

  const handlePrecision = (event) => {
    const next = event.target.value;
    // The date kept, as precise as the new precision lets it be.
    setValue(inputValueOf(read || dated, next));
    setPrecision(next);
  };

  const handleSave = () => {
    setTouched(true);
    if (read) {
      onSave({ date: read.date, precision: read.precision, caption: caption.trim() });
    }
  };

  const handleCaptionKey = (event) => {
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      handleSave();
    }
  };

  return (
    <Dialog
      open
      onClose={saving ? undefined : onClose}
      fullScreen={mobile}
      fullWidth
      maxWidth="sm"
      aria-labelledby="timeline-item-title"
    >
      <DialogTitle id="timeline-item-title">
        {i18n.t('actions:edit')}
      </DialogTitle>
      <DialogContent>
        <Stack spacing={1} sx={{ pt: 1 }}>
          {post &&
            <Box sx={{ pb: 2 }}>
              <PostShown post={post} />
            </Box>}
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={{ xs: 1, sm: 2 }}>
            <TextField
              select
              fullWidth
              label={i18n.t('timelines:item.precision')}
              value={precision}
              onChange={handlePrecision}
              disabled={saving}
              helperText=" "
            >
              {PRECISIONS.map((each) => {
                return (
                  <MenuItem key={each} value={each}>
                    {i18n.t(`timelines:item.precisions.${each}`)}
                  </MenuItem>
                );
              })}
            </TextField>
            <TextField
              // A new input for each precision: the browser's own.
              key={precision}
              fullWidth
              type={inputTypeOf(precision)}
              label={i18n.t('timelines:item.date')}
              value={value}
              onChange={(event) => { setValue(event.target.value); }}
              onBlur={() => { setTouched(true); }}
              disabled={saving}
              error={invalid}
              helperText={invalid ? i18n.t('timelines:item.invalid') : ' '}
              slotProps={{
                inputLabel: { shrink: true },
                htmlInput: precision === YEAR ? { min: 1, max: 9999, step: 1 } : {},
              }}
            />
          </Stack>
          <TextField
            autoFocus
            fullWidth
            multiline
            minRows={3}
            maxRows={10}
            label={i18n.t('timelines:item.caption')}
            placeholder={i18n.t('timelines:item.placeholder')}
            value={caption}
            onChange={(event) => { setCaption(event.target.value.slice(0, CAPTION_MAX)); }}
            onKeyDown={handleCaptionKey}
            disabled={saving}
            helperText={i18n.t('timelines:item.help')}
            slotProps={{
              inputLabel: { shrink: true },
              htmlInput: { maxLength: CAPTION_MAX, dir: 'auto' },
            }}
          />
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button fullWidth onClick={onClose} disabled={saving}>
          {i18n.t('actions:cancel')}
        </Button>
        <Button fullWidth variant="contained" onClick={handleSave} disabled={saving || invalid}>
          {saving ? <CircularProgress size={24} /> : i18n.t('actions:save')}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

TimelineItemDialog.propTypes = {
  // The post, shown at the top.
  post: PropTypes.object,
  dated: PropTypes.shape({
    date: PropTypes.string,
    precision: PropTypes.string,
    caption: PropTypes.string,
  }),
  saving: PropTypes.bool,
  // Given { date, precision, caption }, the caption trimmed, empty for none.
  onSave: PropTypes.func.isRequired,
  onClose: PropTypes.func.isRequired,
};

export default TimelineItemDialog;
