import React, { useState } from 'react';
import PropTypes from 'prop-types';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import ButtonBase from '@mui/material/ButtonBase';
import CircularProgress from '@mui/material/CircularProgress';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import IconButton from '@mui/material/IconButton';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import CloseIcon from '@mui/icons-material/Close';
import RetryIcon from '@mui/icons-material/Refresh';

import i18n from '../../languages';
import photoFiles from '../../utils/photoFiles';
import { DESCRIPTION_MAX } from '../../utils/messagePhotos';

const { STATUS } = photoFiles;

// How large each square is: small, over the line, as a mark of what goes
// with the words.
const SIDE = 64;

// What it shows, in words: written in a dialog of its own, for a square
// this small has no room for a field.
const Describe = ({ item, onClose, onDone }) => {
  const [text, setText] = useState(item.altText || '');
  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="xs" aria-labelledby="describe-photo">
      <DialogTitle id="describe-photo">{i18n.t('photos:editor.describeTitle')}</DialogTitle>
      <DialogContent>
        {item.previewUrl &&
          <Box
            component="img"
            src={item.previewUrl}
            alt=""
            sx={{
              display: 'block', maxWidth: '100%', maxHeight: 200, mx: 'auto', mb: 2, borderRadius: 1,
            }}
          />}
        <TextField
          fullWidth
          multiline
          minRows={3}
          autoFocus
          label={i18n.t('photos:editor.altLabel')}
          value={text}
          onChange={(event) => { setText(event.target.value); }}
          helperText={i18n.t('photos:editor.altWhy')}
          slotProps={{ htmlInput: { maxLength: DESCRIPTION_MAX } }}
        />
      </DialogContent>
      <DialogActions>
        <Button fullWidth onClick={onClose}>{i18n.t('actions:cancel')}</Button>
        <Button
          fullWidth
          variant="contained"
          onClick={() => { onDone(text.trim()); }}
        >
          {i18n.t('actions:done')}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

Describe.propTypes = {
  item: PropTypes.object.isRequired,
  onClose: PropTypes.func.isRequired,
  onDone: PropTypes.func.isRequired,
};

// The photos picked for a message, over the line where it is written
// (roadmap row 250): a small square each, in order. Pressed, a square opens
// the dialog that describes it; "ALT" marks one described. Its × takes it
// out. One being sent shows how far it has got, and one that was not
// sent, a way to try again.
const PhotoPicks = ({
  items,
  onRemove,
  onDescribe,
  canRetry,
  onRetry,
}) => {
  const [describing, setDescribing] = useState(null);
  const shown = items.find((item) => { return item.key === describing; });

  return (
    <Box sx={{ display: 'flex', gap: 1, mb: 1, flexWrap: 'wrap' }}>
      {items.map((item, index) => {
        const failed = item.status === STATUS.FAILED;
        const uploading = item.status === STATUS.UPLOADING;
        const position = i18n.t('photos:slides.position', { index: index + 1, total: items.length });
        return (
          <Box key={item.key} sx={{ position: 'relative', width: SIDE, height: SIDE }}>
            <ButtonBase
              aria-label={`${i18n.t(item.altText ? 'photos:editor.described' : 'photos:editor.describe')} (${position})`}
              onClick={() => { setDescribing(item.key); }}
              sx={{
                width: SIDE,
                height: SIDE,
                borderRadius: 2,
                overflow: 'hidden',
                bgcolor: 'action.hover',
                outline: failed ? 2 : 0,
                outlineColor: 'error.main',
              }}
            >
              {item.previewUrl &&
                <Box
                  component="img"
                  src={item.previewUrl}
                  alt=""
                  sx={{
                    width: '100%', height: '100%', objectFit: 'cover', opacity: uploading || failed ? 0.5 : 1,
                  }}
                />}
              {item.altText &&
                <Typography
                  variant="caption"
                  component="span"
                  sx={{
                    position: 'absolute',
                    left: 4,
                    bottom: 4,
                    px: 0.5,
                    borderRadius: 0.5,
                    lineHeight: 1.4,
                    fontSize: 10,
                    fontWeight: 'fontWeightBold',
                    color: 'common.white',
                    bgcolor: 'rgba(0, 0, 0, 0.64)',
                  }}
                >
                  {i18n.t('photos:editor.alt')}
                </Typography>}
            </ButtonBase>
            {uploading &&
              <CircularProgress
                size={24}
                variant={item.progress ? 'determinate' : 'indeterminate'}
                value={item.progress || 0}
                aria-label={i18n.t('photos:editor.uploading')}
                sx={{
                  position: 'absolute', top: '50%', left: '50%', mt: '-12px', ml: '-12px', pointerEvents: 'none',
                }}
              />}
            {failed && canRetry(item.key) &&
              <IconButton
                size="small"
                aria-label={`${i18n.t('photos:editor.retry')} (${position})`}
                title={item.error || i18n.t('photos:editor.failed')}
                onClick={() => { onRetry(item.key); }}
                sx={{
                  position: 'absolute',
                  top: '50%',
                  left: '50%',
                  transform: 'translate(-50%, -50%)',
                  color: 'common.white',
                  bgcolor: 'rgba(0, 0, 0, 0.64)',
                  '&:hover': { bgcolor: 'rgba(0, 0, 0, 0.8)' },
                }}
              >
                <RetryIcon fontSize="small" />
              </IconButton>}
            <IconButton
              size="small"
              aria-label={`${i18n.t('photos:editor.remove')} (${position})`}
              title={i18n.t('photos:editor.remove')}
              onClick={() => { onRemove(item.key); }}
              sx={{
                position: 'absolute',
                top: -8,
                right: -8,
                p: 0.25,
                color: 'common.white',
                bgcolor: 'grey.800',
                border: 2,
                borderColor: 'background.paper',
                '&:hover': { bgcolor: 'grey.900' },
              }}
            >
              <CloseIcon sx={{ fontSize: 14 }} />
            </IconButton>
          </Box>
        );
      })}
      {shown &&
        <Describe
          item={shown}
          onClose={() => { setDescribing(null); }}
          onDone={(text) => {
            onDescribe(shown.key, text);
            setDescribing(null);
          }}
        />}
    </Box>
  );
};

PhotoPicks.propTypes = {
  // The photos as usePhotoUploads keeps them (utils/photoFiles.picked).
  items: PropTypes.arrayOf(PropTypes.object).isRequired,
  onRemove: PropTypes.func.isRequired,
  // Given the key and the words.
  onDescribe: PropTypes.func.isRequired,
  canRetry: PropTypes.func.isRequired,
  onRetry: PropTypes.func.isRequired,
};

export default PhotoPicks;
