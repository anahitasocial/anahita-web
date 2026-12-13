import React, { useCallback, useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import striptags from 'striptags';

import Dialog from '@mui/material/Dialog';
import Divider from '@mui/material/Divider';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Toolbar from '@mui/material/Toolbar';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useTheme } from '@mui/material/styles';

import CloseIcon from '@mui/icons-material/Close';

import Lightbox from './Stepper/Lightbox';
import i18n from '../../languages';
import photoFiles from '../../utils/photoFiles';
import utils from '../../utils';
import warnings from '../../utils/warnings';
// Arrow keys belong to whatever the viewer is typing in before the theatre.
import useAlone, { isTypingTarget } from './Stepper/Lightbox/useAlone';

const { getURL } = utils.node;

// A post's pictures in the theatre, over the page they are on, as a photo
// post's are on its own: full screen, to be seen larger, zoomed into, and
// stepped or swiped through, its writer and words beside them. It steps
// through this post's pictures only, and has no tabs. A reply's
// (ReplyTheatre.jsx, with its heart), and a photo post embedded in an
// article (PostEmbed.jsx, row 197).
const Theatre = ({
  post,
  at = 0,
  actions = null,
  onClose,
}) => {
  const [fileIndex, setFileIndex] = useState(at);
  const count = photoFiles.countOf(post);
  const hasNext = fileIndex < count - 1;
  const hasPrev = fileIndex > 0;

  const handleNext = useCallback(() => {
    if (hasNext) setFileIndex(fileIndex + 1);
  }, [fileIndex, hasNext]);
  const handlePrev = useCallback(() => {
    if (hasPrev) setFileIndex(fileIndex - 1);
  }, [fileIndex, hasPrev]);

  useEffect(() => {
    const onKey = (event) => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      if (isTypingTarget(event.target)) return;
      if (event.code === 'ArrowRight') handleNext();
      if (event.code === 'ArrowLeft') handlePrev();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
    };
  }, [handleNext, handlePrev]);

  // Called by its warning where it has one, as the post's theatre is.
  const warning = warnings.of(post);
  const title = warnings.has(warning) ?
    warnings.say(warning, i18n.t.bind(i18n)) :
    striptags(post.content || '').substring(0, 60);

  // On a mobile the lightbox has the whole screen and its own bars; on a
  // desktop, the picture alone in the window has no bar either (row 202).
  const isStacked = useMediaQuery(useTheme().breakpoints.down('md'));
  const {
    alone,
    canAlone,
    toggleAlone,
    closeWith,
  } = useAlone({ medium: post });
  const hasBar = !isStacked && !alone;

  return (
    <Dialog open fullScreen onClose={closeWith(onClose)} aria-labelledby="theatre-title">
      {hasBar &&
      <Toolbar variant="dense" sx={{ flexShrink: 0, px: 1 }}>
        <Tooltip title={i18n.t('commons:close')}>
          <IconButton aria-label={i18n.t('commons:close')} onClick={onClose} edge="start" size="large">
            <CloseIcon />
          </IconButton>
        </Tooltip>
        <Typography
          id="theatre-title"
          variant="subtitle1"
          sx={{
            flexGrow: 1, minWidth: 0, mx: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
          }}
        >
          {title}
        </Typography>
        {/* The post on its own page, said in plain words: "permalink" is
            a word few people know (the user, 2026-12-12). */}
        <Button
          component="a"
          href={getURL(post)}
          variant="outlined"
          size="small"
          sx={{ flexShrink: 0, whiteSpace: 'nowrap' }}
        >
          {i18n.t('media:stepper.viewPost')}
        </Button>
      </Toolbar>}
      {hasBar && <Divider />}
      <Lightbox
        medium={post}
        handleClose={onClose}
        alone={alone}
        toggleAlone={canAlone ? toggleAlone : null}
        fileIndex={fileIndex}
        handleFileIndex={setFileIndex}
        hasNext={hasNext}
        hasPrev={hasPrev}
        handleNext={handleNext}
        handlePrev={handlePrev}
        actions={actions}
      />
    </Dialog>
  );
};

Theatre.propTypes = {
  post: PropTypes.object.isRequired,
  // Which of its pictures it opens on.
  at: PropTypes.number,
  // What can be done with it, beside its words.
  actions: PropTypes.node,
  onClose: PropTypes.func.isRequired,
};

export default Theatre;
