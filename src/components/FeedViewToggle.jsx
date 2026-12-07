import React from 'react';
import PropTypes from 'prop-types';

import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';

import ColumnsIcon from '@mui/icons-material/ViewColumnOutlined';
import StreamIcon from '@mui/icons-material/ViewStreamOutlined';
import SlideshowIcon from '@mui/icons-material/SlideshowOutlined';
import BesideIcon from '@mui/icons-material/VerticalSplitOutlined';
// Masonry: MUI's Dashboard, tiles of unequal sizes.
import MasonryIcon from '@mui/icons-material/DashboardOutlined';
// Grid: MUI's GridView, squares of one size.
import GridIcon from '@mui/icons-material/GridViewOutlined';

import i18n from '../languages';
import { COLUMNS, GRID, STREAM } from '../containers/feeds/useFeedView';

// The pair of buttons that chooses how a feed is laid out: two icons, the
// chosen one in the text's colour and the other quieter, with no outline.
// Outlined, beside the tabs' own line, they were one line too many (the
// user, 2026-11-21). An album's has a third, Slide show, which opens its
// slide show rather than laying it out (the user, 2026-12-07); on a mobile,
// with no layouts to choose, it is there alone (`views` false). A
// collection's are named for what they are there (`collection`): Side by
// side, its details beside its posts, and Masonry, its posts alone (the user,
// 2026-12-07). An album's have Grid after them, its pictures alone in
// squares of one size (`grid`; the user, 2026-12-07).
const FeedViewToggle = ({
  view = '',
  onChoose = () => {},
  onSlideshow = null,
  views = true,
  collection = false,
  grid = false,
  sx = null,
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
          // Pressing the one that is on leaves it on.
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
    <Box
      role="group"
      aria-label={i18n.t('customFeeds:home.view')}
      sx={{
        display: 'flex', gap: 1, flexShrink: 0, ...sx,
      }}
    >
      {views && (collection ?
        choice(STREAM, i18n.t('collections:views.beside'), BesideIcon) :
        choice(STREAM, i18n.t('customFeeds:home.viewStream'), StreamIcon))}
      {views && (collection ?
        choice(COLUMNS, i18n.t('collections:views.masonry'), MasonryIcon) :
        choice(COLUMNS, i18n.t('customFeeds:home.viewColumns'), ColumnsIcon))}
      {views && grid && choice(GRID, i18n.t('collections:views.grid'), GridIcon)}
      {onSlideshow &&
        <IconButton
          size="small"
          aria-label={i18n.t('albums:slideshow.open')}
          title={i18n.t('albums:slideshow.open')}
          onClick={onSlideshow}
          // An action, not a layout: always in the text's colour, a step
          // apart from the two views.
          sx={{ color: 'text.primary', ml: views ? 1 : 0 }}
        >
          <SlideshowIcon fontSize="small" />
        </IconButton>}
    </Box>
  );
};

FeedViewToggle.propTypes = {
  view: PropTypes.string,
  onChoose: PropTypes.func,
  // Opens an album's slide show.
  onSlideshow: PropTypes.func,
  // Whether the two layouts are offered.
  views: PropTypes.bool,
  // A collection's page: Side by side and Masonry.
  collection: PropTypes.bool,
  // An album's: Grid as well.
  grid: PropTypes.bool,
  sx: PropTypes.object,
};

export default FeedViewToggle;
