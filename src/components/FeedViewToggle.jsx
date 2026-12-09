import React from 'react';
import PropTypes from 'prop-types';

import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';

import ColumnsIcon from '@mui/icons-material/ViewColumnOutlined';
import StreamIcon from '@mui/icons-material/ViewStreamOutlined';
import BesideIcon from '@mui/icons-material/VerticalSplitOutlined';
// Masonry: MUI's Dashboard, tiles of unequal sizes.
import MasonryIcon from '@mui/icons-material/DashboardOutlined';
import TimelineIcon from '@mui/icons-material/ViewTimelineOutlined';

import i18n from '../languages';
import { COLUMNS, STREAM } from '../containers/feeds/useFeedView';

// The pair of buttons that chooses how a feed is laid out: two icons, the
// chosen one in the text's colour and the other quieter, with no outline.
// Outlined, beside the tabs' own line, they were one line too many (the
// user, 2026-11-21). A collection's are named for what they are there
// (`collection`): Side by side, its details beside its posts, and Masonry,
// its posts alone (the user, 2026-12-07); a timeline's second is
// Timeline, its posts alone down its line of dates (`dated`).
const FeedViewToggle = ({
  view = '',
  onChoose = () => {},
  collection = false,
  dated = false,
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
      {collection ?
        choice(STREAM, i18n.t('collections:views.beside'), BesideIcon) :
        choice(STREAM, i18n.t('customFeeds:home.viewStream'), StreamIcon)}
      {collection && dated &&
        choice(COLUMNS, i18n.t('timelines:views.line'), TimelineIcon)}
      {collection && !dated &&
        choice(COLUMNS, i18n.t('collections:views.masonry'), MasonryIcon)}
      {!collection &&
        choice(COLUMNS, i18n.t('customFeeds:home.viewColumns'), ColumnsIcon)}
    </Box>
  );
};

FeedViewToggle.propTypes = {
  view: PropTypes.string,
  onChoose: PropTypes.func,
  // A collection's page: Side by side and Masonry.
  collection: PropTypes.bool,
  // A timeline's page: Side by side and Timeline.
  dated: PropTypes.bool,
  sx: PropTypes.object,
};

export default FeedViewToggle;
