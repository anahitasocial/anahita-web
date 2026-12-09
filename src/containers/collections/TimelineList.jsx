import React from 'react';
import PropTypes from 'prop-types';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import useMediaQuery from '@mui/material/useMediaQuery';
import Timeline from '@mui/lab/Timeline';
import TimelineConnector from '@mui/lab/TimelineConnector';
import TimelineContent from '@mui/lab/TimelineContent';
import TimelineDot from '@mui/lab/TimelineDot';
import TimelineItem, { timelineItemClasses } from '@mui/lab/TimelineItem';
import TimelineOppositeContent from '@mui/lab/TimelineOppositeContent';
import TimelineSeparator from '@mui/lab/TimelineSeparator';

import { formatDated } from '../../utils/timelineDates';

// A post's date and label, as precise as its date is known: "April 1912",
// then "Sinking" under it, quieter.
export const DatedLabel = ({ dated = null, align = 'left' }) => {
  if (!dated) {
    return null;
  }
  return (
    <Box sx={{ textAlign: align }}>
      <Typography variant="subtitle2" component="p">
        {formatDated(dated)}
      </Typography>
      {dated.label &&
        <Typography variant="body2" color="text.secondary" dir="auto">
          {dated.label}
        </Typography>}
    </Box>
  );
};

DatedLabel.propTypes = {
  dated: PropTypes.shape({
    date: PropTypes.string,
    precision: PropTypes.string,
    label: PropTypes.string,
  }),
  align: PropTypes.oneOf(['left', 'right']),
};

// A timeline's posts down one line of dates (roadmap row 66, MUI's
// Timeline), in the order the server keeps them: the earliest first, or
// the newest when its owner chose so. Where there is room, each date and
// label is across the line from its card; in one column, and on a mobile,
// above its card, the line at the left. Never alternating: one is read
// after another, down the page.
const TimelineList = ({ posts, wide = false, renderPost }) => {
  const isWide = useMediaQuery((theme) => { return theme.breakpoints.up('md'); });
  const opposite = wide && isWide;

  return (
    <Timeline
      position="right"
      sx={{
        // Off the screen's edge on a mobile, its dots whole.
        py: 0,
        px: opposite ? 0 : 2,
        m: 0,
        maxWidth: opposite ? 1024 : 'none',
        mx: opposite ? 'auto' : 0,
        // In one column the line is at the left, with nothing before it.
        ...(opposite ? {} : {
          [`& .${timelineItemClasses.root}:before`]: { flex: 0, p: 0 },
        }),
      }}
    >
      {posts.map((post, place) => {
        const last = place === posts.length - 1;
        return (
          <TimelineItem key={`timeline-item-${post.id}`}>
            {opposite &&
              <TimelineOppositeContent sx={{ flex: 0.25, pt: 1, pl: 0 }}>
                <DatedLabel dated={post.dated} align="right" />
              </TimelineOppositeContent>}
            <TimelineSeparator>
              <TimelineDot variant="outlined" />
              {!last && <TimelineConnector />}
            </TimelineSeparator>
            <TimelineContent sx={{
              pt: 1, pr: 0, pb: 3, minWidth: 0,
            }}
            >
              {!opposite &&
                <Box sx={{ mb: 1 }}>
                  <DatedLabel dated={post.dated} />
                </Box>}
              {renderPost(post)}
            </TimelineContent>
          </TimelineItem>
        );
      })}
    </Timeline>
  );
};

TimelineList.propTypes = {
  posts: PropTypes.arrayOf(PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.number, PropTypes.string]).isRequired,
    dated: PropTypes.object,
  })).isRequired,
  // Whether the page gives it room for its dates across the line.
  wide: PropTypes.bool,
  // A post's card.
  renderPost: PropTypes.func.isRequired,
};

export default TimelineList;
