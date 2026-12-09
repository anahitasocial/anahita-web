import React from 'react';
import PropTypes from 'prop-types';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardActionArea from '@mui/material/CardActionArea';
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
import { nameOf, pictureOf } from './ArrangeDialog';

// The lines a post's name may take in its card before it is cut short.
const LINES = 3;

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

// A post in a timeline, small, so that many are seen at once: its picture
// in a square beside what it is called, the picture on the side of the
// line. Pressed, it opens in the light box, where its own card is.
export const TimelineCard = ({
  post, onOpen, size = 96, flip = false,
}) => {
  const picture = pictureOf(post);
  return (
    <Card variant="outlined">
      <CardActionArea
        onClick={() => { onOpen(post.id); }}
        sx={{
          display: 'flex',
          flexDirection: flip ? 'row-reverse' : 'row',
          alignItems: 'stretch',
          justifyContent: 'flex-start',
          minHeight: size,
        }}
      >
        {picture &&
          <Box
            component="img"
            src={picture}
            alt=""
            loading="lazy"
            sx={{
              width: size, height: size, objectFit: 'cover', flexShrink: 0, display: 'block',
            }}
          />}
        <Box sx={{ p: 2, minWidth: 0, alignSelf: 'center' }}>
          <Typography
            variant="body2"
            dir="auto"
            sx={{
              display: '-webkit-box',
              WebkitLineClamp: LINES,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
              overflowWrap: 'anywhere',
              textAlign: flip ? 'right' : 'left',
            }}
          >
            {nameOf(post)}
          </Typography>
        </Box>
      </CardActionArea>
    </Card>
  );
};

TimelineCard.propTypes = {
  post: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.number, PropTypes.string]).isRequired,
  }).isRequired,
  onOpen: PropTypes.func.isRequired,
  // The picture's side, in pixels.
  size: PropTypes.number,
  // Its picture on the right: a card on the left of the line.
  flip: PropTypes.bool,
};

// A timeline's posts down one line of dates (roadmap row 66, MUI's
// Timeline), in the order the server keeps them, oldest or newest first,
// each a small card, so that the events are followed at a glance (the
// user, 2026-12-08). Where there is room, the cards alternate on either
// side of the line, each date and label across from its card; in one
// column, and on a mobile, the line is at the left and each date above its
// card.
const TimelineList = ({ posts, wide = false, onOpen }) => {
  const isWide = useMediaQuery((theme) => { return theme.breakpoints.up('md'); });
  const alternate = wide && isWide;

  if (!alternate) {
    return (
      <Timeline
        position="right"
        sx={{
          py: 0,
          // Off the screen's edge on a mobile, its dots whole.
          px: 2,
          m: 0,
          [`& .${timelineItemClasses.root}:before`]: { flex: 0, p: 0 },
        }}
      >
        {posts.map((post, place) => {
          return (
            <TimelineItem key={`timeline-item-${post.id}`}>
              <TimelineSeparator>
                <TimelineDot variant="outlined" />
                {place < posts.length - 1 && <TimelineConnector />}
              </TimelineSeparator>
              <TimelineContent sx={{ pt: 1, pr: 0, pb: 3, minWidth: 0 }}>
                <Box sx={{ mb: 1 }}>
                  <DatedLabel dated={post.dated} />
                </Box>
                <TimelineCard post={post} onOpen={onOpen} size={80} />
              </TimelineContent>
            </TimelineItem>
          );
        })}
      </Timeline>
    );
  }

  return (
    <Timeline position="alternate" sx={{ p: 0, m: 0, mx: 'auto', maxWidth: 1024 }}>
      {posts.map((post, place) => {
        // The first on the right, then the left, and so on (MUI's
        // alternate): a card on the left has its picture on its right, by
        // the line.
        const left = place % 2 === 1;
        return (
          <TimelineItem key={`timeline-item-${post.id}`}>
            <TimelineOppositeContent sx={{ m: 'auto 0' }}>
              <DatedLabel dated={post.dated} align={left ? 'left' : 'right'} />
            </TimelineOppositeContent>
            <TimelineSeparator>
              <TimelineConnector sx={{ visibility: place === 0 ? 'hidden' : 'visible' }} />
              <TimelineDot variant="outlined" />
              <TimelineConnector
                sx={{ visibility: place === posts.length - 1 ? 'hidden' : 'visible' }}
              />
            </TimelineSeparator>
            <TimelineContent sx={{ py: 1, minWidth: 0 }}>
              <TimelineCard post={post} onOpen={onOpen} flip={left} />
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
  // Whether the page gives it room for its cards on either side.
  wide: PropTypes.bool,
  // Opens a post in the light box.
  onOpen: PropTypes.func.isRequired,
};

export default TimelineList;
