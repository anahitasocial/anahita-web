import React from 'react';
import PropTypes from 'prop-types';

import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import PauseIcon from '@mui/icons-material/Pause';
import PlayIcon from '@mui/icons-material/PlayArrow';

import i18n from '../../../languages';

// Play and pause an album's slide show, over the picture (useSlideshow).
const SlideshowButton = ({ slideshow, className = undefined, color = undefined }) => {
  const label = i18n.t(slideshow.playing ? 'albums:slideshow.pause' : 'albums:slideshow.play');
  return (
    <Tooltip title={label}>
      <IconButton
        className={className}
        color={color}
        aria-label={label}
        aria-pressed={slideshow.playing}
        onClick={slideshow.toggle}
        size="large"
      >
        {slideshow.playing ? <PauseIcon /> : <PlayIcon />}
      </IconButton>
    </Tooltip>
  );
};

SlideshowButton.propTypes = {
  slideshow: PropTypes.shape({
    playing: PropTypes.bool.isRequired,
    toggle: PropTypes.func.isRequired,
  }).isRequired,
  className: PropTypes.string,
  color: PropTypes.string,
};

export default SlideshowButton;
