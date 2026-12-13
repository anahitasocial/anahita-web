import React from 'react';
import PropTypes from 'prop-types';

import Box from '@mui/material/Box';
import Divider from '@mui/material/Divider';
import IconButton from '@mui/material/IconButton';

import CarouselIcon from '@mui/icons-material/ViewCarouselOutlined';
// Masonry: MUI's Dashboard, tiles of unequal sizes, as a collection's.
import MasonryIcon from '@mui/icons-material/DashboardOutlined';
import GridIcon from '@mui/icons-material/GridViewOutlined';
import SlideshowIcon from '@mui/icons-material/SlideshowOutlined';

import i18n from '../languages';
import {
  CAROUSEL,
  GRID,
  MASONRY,
  PHOTO_VIEWS,
} from '../containers/media/Read/usePhotoView';

// How a post of several photos is shown on its own page, as a feed's
// layout is chosen: icons, the chosen one in the text's colour and the
// others quieter. After them, apart, Slide show, which is not a way of
// laying the photos out but a thing to do with them (the user,
// 2026-12-07). A profile's Photos card offers Carousel and Grid alone: a
// masonry in a narrow card looks odd (the user, 2026-12-13).
const LABELS = {
  [CAROUSEL]: ['photos:views.carousel', CarouselIcon],
  [MASONRY]: ['photos:views.masonry', MasonryIcon],
  [GRID]: ['photos:views.grid', GridIcon],
};

const PhotoViewToggle = ({
  view, onChoose, onSlideshow = null, views = PHOTO_VIEWS,
}) => {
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
        {views.map((each) => {
          const [label, Icon] = LABELS[each];
          return <React.Fragment key={each}>{choice(each, i18n.t(label), Icon)}</React.Fragment>;
        })}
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
  // Which views, in this order.
  views: PropTypes.arrayOf(PropTypes.oneOf(PHOTO_VIEWS)),
};

export default PhotoViewToggle;
