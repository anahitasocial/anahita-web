import React from 'react';
import PropTypes from 'prop-types';

import Box from '@mui/material/Box';
import Divider from '@mui/material/Divider';
import IconButton from '@mui/material/IconButton';

import CarouselIcon from '@mui/icons-material/ViewCarouselOutlined';
import StackedIcon from '@mui/icons-material/ViewAgendaOutlined';
// Masonry: MUI's Dashboard, tiles of unequal sizes, as a collection's.
import MasonryIcon from '@mui/icons-material/DashboardOutlined';
import GridIcon from '@mui/icons-material/GridViewOutlined';
import SlideshowIcon from '@mui/icons-material/SlideshowOutlined';

import i18n from '../languages';
import {
  CAROUSEL,
  GRID,
  MASONRY,
  STACKED,
} from '../containers/media/Read/usePhotoView';

// How a post of several photos is shown on its own page, as a feed's
// layout is chosen: icons, the chosen one in the text's colour and the
// others quieter. After them, apart, Slide show, which is not a way of
// laying the photos out but a thing to do with them (the user,
// 2026-12-07).
const PhotoViewToggle = ({ view, onChoose, onSlideshow = null }) => {
  const choice = (value, label, Icon) => {
    const chosen = view === value;
    return (
      <IconButton
        size="small"
        aria-label={label}
        title={label}
        aria-pressed={chosen}
        onClick={() => {
          if (!chosen) {
            onChoose(value);
          }
        }}
        sx={{ color: chosen ? 'text.primary' : 'text.disabled' }}
      >
        <Icon fontSize="small" />
      </IconButton>
    );
  };

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
      <Box
        role="group"
        aria-label={i18n.t('customFeeds:home.view')}
        sx={{ display: 'flex', gap: 1 }}
      >
        {choice(CAROUSEL, i18n.t('photos:views.carousel'), CarouselIcon)}
        {choice(STACKED, i18n.t('photos:views.stacked'), StackedIcon)}
        {choice(MASONRY, i18n.t('photos:views.masonry'), MasonryIcon)}
        {choice(GRID, i18n.t('photos:views.grid'), GridIcon)}
      </Box>
      {onSlideshow &&
        <>
          <Divider orientation="vertical" flexItem />
          <IconButton
            size="small"
            aria-label={i18n.t('photos:slideshow.open')}
            title={i18n.t('photos:slideshow.open')}
            onClick={onSlideshow}
            sx={{ color: 'text.secondary' }}
          >
            <SlideshowIcon fontSize="small" />
          </IconButton>
        </>}
    </Box>
  );
};

PhotoViewToggle.propTypes = {
  view: PropTypes.string.isRequired,
  onChoose: PropTypes.func.isRequired,
  onSlideshow: PropTypes.func,
};

export default PhotoViewToggle;
