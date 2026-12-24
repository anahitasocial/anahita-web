import React from 'react';
import PropTypes from 'prop-types';

import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import CaptionsIcon from '@mui/icons-material/ClosedCaptionOutlined';
import CloseIcon from '@mui/icons-material/Close';

import LanguageButton from '../../../components/LanguageButton';
import i18n from '../../../languages';
import captionFiles from '../../../utils/captionFiles';
import { listProps } from '../../../utils/lists';

// The caption files added to a video in the composer (roadmap row 231),
// each with its language: made elsewhere, in a video editor or a
// captioning tool, and only shown here. One larger than where the post
// goes takes, Bluesky's 20,000 bytes where it goes there, says so under
// it before it is sent.
const CaptionFiles = ({
  captions, maxBytes, onLanguage, onRemove, disabled = false,
}) => {
  const list = listProps(captions);
  return (
    <Box {...list} sx={{ ...list.sx, mt: 1 }} aria-label={i18n.t('videos:captions.title')}>
      {captions.map((caption, at) => {
        const tooLarge = caption.file.size > maxBytes;
        return (
          <Box component="li" key={caption.key}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <CaptionsIcon fontSize="small" color="action" />
              <Typography variant="body2" noWrap sx={{ flexGrow: 1, minWidth: 0 }}>
                {caption.file.name}
              </Typography>
              <LanguageButton
                value={caption.lang}
                onChange={(lang) => { onLanguage(at, lang); }}
                disabled={disabled}
              />
              {!disabled &&
                <IconButton
                  size="small"
                  aria-label={i18n.t('videos:captions.remove', { name: caption.file.name })}
                  title={i18n.t('videos:captions.remove', { name: caption.file.name })}
                  onClick={() => { onRemove(at); }}
                >
                  <CloseIcon fontSize="small" />
                </IconButton>}
            </Box>
            {tooLarge &&
              <Typography variant="caption" color="error" component="p" role="alert">
                {i18n.t(
                  maxBytes < captionFiles.MAX_BYTES ? 'videos:captions.tooLargeBluesky' : 'videos:captions.tooLarge',
                  { size: captionFiles.sizeOf(maxBytes) },
                )}
              </Typography>}
          </Box>
        );
      })}
    </Box>
  );
};

CaptionFiles.propTypes = {
  // Each { key, file, lang }.
  captions: PropTypes.arrayOf(PropTypes.shape({
    key: PropTypes.string.isRequired,
    file: PropTypes.object.isRequired,
    lang: PropTypes.string.isRequired,
  })).isRequired,
  // The largest a file may be where the post goes.
  maxBytes: PropTypes.number.isRequired,
  onLanguage: PropTypes.func.isRequired,
  onRemove: PropTypes.func.isRequired,
  disabled: PropTypes.bool,
};

export default CaptionFiles;
