import React from 'react';
import PropTypes from 'prop-types';

import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import TextField from '@mui/material/TextField';
import CloseIcon from '@mui/icons-material/Close';

import i18n from '../../../languages';
import audioFiles from '../../../utils/audio';
import { listProps } from '../../../utils/lists';

// An audio album's recordings in the composer (roadmap row 205), in the
// order they will be posted, each with its name: its file's until another
// is typed, the server reading the file's own title first. One taken out
// leaves the rest; with one left, it is a sound alone.
const AlbumRecordings = ({
  album, onRename, onRemove, disabled = false,
}) => {
  const list = listProps(album);
  return (
    <Box {...list} sx={{ ...list.sx, mt: 1 }} aria-label={i18n.t('audio:player.recordings')}>
      {album.map((recording, at) => {
        const number = at + 1;
        return (
          <Box
            component="li"
            key={recording.key}
            sx={{ display: 'flex', alignItems: 'center', gap: 1 }}
          >
            <TextField
              variant="standard"
              size="small"
              fullWidth
              value={recording.name}
              placeholder={audioFiles.nameOf(recording.file)}
              disabled={disabled}
              onChange={(event) => { onRename(at, event.target.value); }}
              slotProps={{
                htmlInput: {
                  maxLength: 255,
                  'aria-label': i18n.t('audio:album.name', { number }),
                },
              }}
            />
            {!disabled &&
              <IconButton
                size="small"
                aria-label={i18n.t('audio:album.remove', { number })}
                title={i18n.t('audio:album.remove', { number })}
                onClick={() => { onRemove(at); }}
              >
                <CloseIcon fontSize="small" />
              </IconButton>}
          </Box>
        );
      })}
    </Box>
  );
};

AlbumRecordings.propTypes = {
  // Each { key, file, name }.
  album: PropTypes.arrayOf(PropTypes.shape({
    key: PropTypes.string.isRequired,
    file: PropTypes.object.isRequired,
    name: PropTypes.string.isRequired,
  })).isRequired,
  onRename: PropTypes.func.isRequired,
  onRemove: PropTypes.func.isRequired,
  disabled: PropTypes.bool,
};

export default AlbumRecordings;
