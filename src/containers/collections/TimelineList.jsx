import React, { useEffect, useLayoutEffect, useRef } from 'react';
import PropTypes from 'prop-types';
import { useSelector } from 'react-redux';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardActionArea from '@mui/material/CardActionArea';
import Typography from '@mui/material/Typography';
import useMediaQuery from '@mui/material/useMediaQuery';
import AlbumIcon from '@mui/icons-material/CollectionsOutlined';
import Timeline from '@mui/lab/Timeline';
import TimelineConnector from '@mui/lab/TimelineConnector';
import TimelineContent from '@mui/lab/TimelineContent';
import TimelineDot from '@mui/lab/TimelineDot';
import TimelineItem, { timelineItemClasses } from '@mui/lab/TimelineItem';
import TimelineOppositeContent from '@mui/lab/TimelineOppositeContent';
import TimelineSeparator from '@mui/lab/TimelineSeparator';

import { formatDated } from '../../utils/timelineDates';
import { nameOf, pictureOf } from './ArrangeDialog';
import { AddedBy } from '../../components/WrittenBy';
import TimelineItemMenu from './TimelineItemMenu';
import PostDate from '../../components/PostDate';
import i18n from '../../languages';
import photoFiles from '../../utils/photoFiles';
import useSlideRow from '../../components/useSlideRow';
import { rowStyles, slideStyles } from '../../components/SlideRow';
import utils from '../../utils';

// The lines a post's name may take in its card before it is cut short.
const LINES = 3;

// A post's date, as precise as it is known: 1912, April 1912.
export const DatedLabel = ({ dated = null, align = 'left' }) => {
  if (!dated) {
    return null;
  }
  return (
    <Typography variant="subtitle2" component="p" sx={{ textAlign: align }}>
      {formatDated(dated)}
    </Typography>
  );
};

DatedLabel.propTypes = {
  dated: PropTypes.shape({
    date: PropTypes.string,
    precision: PropTypes.string,
  }),
  align: PropTypes.oneOf(['left', 'right', 'center']),
};

// On a picture, in its top corner: white on a soft dark pill, so that it
// reads on any photo, as on a profile's slides and in the light box.
const ON_PICTURE = {
  position: 'absolute',
  top: 8,
  borderRadius: '12px',
  color: 'common.white',
  bgcolor: 'rgba(0, 0, 0, 0.6)',
};

// An album's photos in the timeline's light box, a row the browser scrolls
// sideways as a profile's photos are (SlideRow.jsx), "2 of 3" in its
// corner (the user, 2026-12-24). A swipe goes through the album first: at
// its last photo the row has nowhere further to go, and the next swipe
// carries on to the stage around it, to the next card; for that the row
// lets a swipe at its end go on (`overscrollBehaviorX`), where a post's
// own row keeps it. The card on show tells the light box where its album
// is, so that the arrow keys and the buttons beside the stage step
// through it first, as the post light box does.
export const AlbumRow = ({
  post, sx, onAlbum = null, corner = 'left',
}) => {
  const files = photoFiles.filesOf(post);
  const count = files.length;
  const {
    scroller, index, show, handleScroll,
  } = useSlideRow(count);
  const told = Boolean(onAlbum);

  useEffect(() => {
    if (onAlbum) {
      onAlbum({
        id: post.id, index, count, show,
      });
    }
  }, [index, told]);

  return (
    <>
      <Box
        ref={scroller}
        dir="ltr"
        data-album-row
        onScroll={handleScroll}
        sx={{
          ...rowStyles(), overscrollBehaviorX: 'auto', width: sx.width, ...(sx.height ? { height: sx.height } : {}),
        }}
      >
        {files.map((file, at) => {
          return (
            <Box
              key={photoFiles.urlOf(file, 'small') || photoFiles.urlOf(file, 'medium')}
              component="img"
              src={photoFiles.urlOf(file, 'medium') || photoFiles.urlOf(file, 'small')}
              alt={photoFiles.altOf(post, at)}
              loading="lazy"
              draggable={false}
              sx={{ ...slideStyles(), ...sx, width: '100%' }}
            />
          );
        })}
      </Box>
      <Typography
        component="span"
        aria-live="polite"
        sx={{
          ...ON_PICTURE,
          [corner]: 8,
          px: 1,
          py: '2px',
          fontSize: 12,
          pointerEvents: 'none',
        }}
      >
        {i18n.t('photos:slides.position', { index: index + 1, total: count })}
      </Typography>
    </>
  );
};

AlbumRow.propTypes = {
  post: PropTypes.object.isRequired,
  // The picture's own size, as a single photo's would be.
  sx: PropTypes.object.isRequired,
  // Told where the row is, while its card is the one on show.
  onAlbum: PropTypes.func,
  corner: PropTypes.oneOf(['left', 'right']),
};

// A post in a timeline, small, so that many are seen at once: its picture
// in a square beside its caption, as a gallery's wall card beside a work,
// whole and with its lines; with none, what the post is called, cut short.
// The picture on the side of the line. Pressed, it opens in the light box,
// along the line (TimelineViewer); its ⋮ over the top corner at its other
// end, so that the whole card is what is pressed and lights up, not all of
// it but a column (the user, 2026-12-13). With nothing to open, there, it
// is only read.
export const TimelineCard = ({
  post, onOpen = null, size = 160, flip = false, menu = null, stacked = false,
  showDate = false, dateTabIndex = undefined, album = false, onAlbum = null,
}) => {
  const picture = pictureOf(post, true);
  const count = photoFiles.countOf(post);
  const corner = flip && !stacked ? 'right' : 'left';
  const square = stacked ? {
    width: '100%', aspectRatio: '1 / 1', objectFit: 'cover', display: 'block',
  } : {
    width: size, height: size, objectFit: 'cover', display: 'block',
  };
  const caption = post.dated && post.dated.caption;
  const Area = onOpen ? CardActionArea : Box;
  let direction = flip ? 'row-reverse' : 'row';
  if (stacked) {
    direction = 'column';
  }
  return (
    <Card
      variant="outlined"
      sx={{
        display: 'flex', flexDirection: direction, alignItems: 'stretch', position: 'relative',
      }}
    >
      <Area
        {...(onOpen ? { onClick: () => { onOpen(post.id); } } : {})}
        sx={{
          display: 'flex',
          flexDirection: direction,
          alignItems: 'stretch',
          justifyContent: 'flex-start',
          minHeight: stacked ? 0 : size,
          flex: 1,
          minWidth: 0,
        }}
      >
        {picture &&
          <Box sx={{ position: 'relative', flexShrink: 0, ...(stacked ? { width: '100%' } : {}) }}>
            {album && count > 1 ?
              <AlbumRow post={post} sx={square} onAlbum={onAlbum} corner={corner} /> :
              <Box component="img" src={picture} alt="" loading="lazy" sx={square} />}
            {/* An album, marked as on a profile's slides: its first photo
                stands for the rest, which the light box steps through (the
                user, 2026-12-24). On the card's outer corner, away from
                its ⋮. */}
            {count > 1 && !album &&
              <AlbumIcon
                titleAccess={i18n.t('photos:slides.album')}
                sx={{
                  ...ON_PICTURE,
                  [corner]: 8,
                  boxSizing: 'content-box',
                  fontSize: 14,
                  p: 0.5,
                }}
              />}
          </Box>}
        <Box
          sx={{
            p: 2,
            // Room for the ⋮ over the corner, on its side.
            ...(menu ? { [flip ? 'pl' : 'pr']: 6 } : {}),
            minWidth: 0,
            alignSelf: stacked ? 'stretch' : 'center',
          }}
        >
          <Typography
            variant="body2"
            dir="auto"
            sx={caption ? {
              whiteSpace: 'pre-line',
              overflowWrap: 'anywhere',
              textAlign: flip ? 'right' : 'left',
            } : {
              display: '-webkit-box',
              WebkitLineClamp: LINES,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
              overflowWrap: 'anywhere',
              textAlign: flip ? 'right' : 'left',
            }}
          >
            {caption || nameOf(post)}
          </Typography>
          {/* Its date under its words, where the card is seen alone, as in
              the light box, and as a post's date is, the way to its own
              page (the user, 2026-12-14); beside the line, the line says
              it. */}
          {showDate && post.dated &&
            <Typography
              variant="body2"
              sx={{ mt: 1, textAlign: flip ? 'right' : 'left' }}
            >
              <PostDate
                to={utils.node.getURL(post)}
                dateTime={post.dated.date}
                words={formatDated(post.dated)}
                tabIndex={dateTabIndex}
              />
            </Typography>}
          {post.addedBy &&
            <Box sx={{ mt: 1 }}>
              <AddedBy node={post} linked={!onOpen} align={flip ? 'right' : 'left'} />
            </Box>}
        </Box>
      </Area>
      {menu &&
        <Box sx={{ position: 'absolute', top: 8, [flip ? 'left' : 'right']: 8 }}>
          {menu}
        </Box>}
    </Card>
  );
};

TimelineCard.propTypes = {
  post: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.number, PropTypes.string]).isRequired,
    dated: PropTypes.shape({
      date: PropTypes.string,
      caption: PropTypes.string,
    }),
    // Who put it in, when somebody else did (decision 60).
    addedBy: PropTypes.shape({
      id: PropTypes.number,
    }),
  }).isRequired,
  // Opens the post along the line; none, and the card is only read.
  onOpen: PropTypes.func,
  // The picture's side, in pixels.
  size: PropTypes.number,
  // Its date under its words, for a card seen away from the line.
  showDate: PropTypes.bool,
  // Its date's place in the keyboard's order: -1 in a light box's cards
  // but the one on show.
  dateTabIndex: PropTypes.number,
  // Its picture on the right: a card on the left of the line.
  flip: PropTypes.bool,
  // Its ⋮.
  menu: PropTypes.node,
  // Its picture across the whole card, its caption under it: a mobile's,
  // in the light box.
  stacked: PropTypes.bool,
  // An album as a row of its photos to swipe through, in the light box;
  // elsewhere its first photo, marked.
  album: PropTypes.bool,
  // Told where that row is, by the card on show (AlbumRow).
  onAlbum: PropTypes.func,
};

// How long a card takes to glide to its new place, in milliseconds.
const GLIDE = 320;

const reducedMotion = () => {
  return typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
};

// Each card glides from where it was to its new place when the posts come
// again in another order, after a date is changed or a post taken out
// (FLIP, with the browser's own animation): where each item is on the
// page is kept after every render, and on the next one each is moved back
// there at once, then let go. Not for whoever asks for less motion. A
// ref callback for each item, by its post's id.
const useGlide = (posts) => {
  const nodes = useRef(new Map());
  const places = useRef(new Map());

  useLayoutEffect(() => {
    const motion = !reducedMotion();
    const next = new Map();
    nodes.current.forEach((node, id) => {
      const top = node.getBoundingClientRect().top + window.scrollY;
      next.set(id, top);
      const before = places.current.get(id);
      const by = before === undefined ? 0 : before - top;
      if (motion && Math.abs(by) > 1 && typeof node.animate === 'function') {
        node.animate(
          [{ transform: `translateY(${by}px)` }, { transform: 'none' }],
          { duration: GLIDE, easing: 'cubic-bezier(0.2, 0, 0, 1)' },
        );
      }
    });
    places.current = next;
  }, [posts]);

  return (id) => {
    return (node) => {
      if (node) {
        nodes.current.set(id, node);
      } else {
        nodes.current.delete(id);
      }
    };
  };
};

// A timeline's posts down one line of dates (roadmap row 66, MUI's
// Timeline), in the order the server keeps them, oldest or newest first,
// each a small card, so that the events are followed at a glance (the
// user, 2026-12-08). Where there is room, the cards alternate on either
// side of the line, each date across from its card; in one
// column, and on a mobile, the line is at the left and each date above its
// card.
const TimelineList = ({
  posts, wide = false, onOpen, timeline = null,
}) => {
  const isWide = useMediaQuery((theme) => { return theme.breakpoints.up('md'); });
  const alternate = wide && isWide;
  const mobile = useMediaQuery((theme) => { return theme.breakpoints.down('sm'); });
  const glide = useGlide(posts);
  // A card's ⋮: Edit, Reset and Remove, as far as the viewer may; none for
  // a guest, who may do none of them. The post's own page is its date's, in
  // the light box (the user, 2026-12-14).
  const signedIn = useSelector((state) => {
    return Boolean(state.session.viewer && state.session.viewer.id);
  });
  const menuOf = (post) => {
    return timeline && signedIn ? <TimelineItemMenu timeline={timeline} post={post} /> : null;
  };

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
            <TimelineItem key={`timeline-item-${post.id}`} ref={glide(post.id)}>
              <TimelineSeparator>
                <TimelineDot variant="outlined" />
                {place < posts.length - 1 && <TimelineConnector />}
              </TimelineSeparator>
              <TimelineContent sx={{
                pt: 1, pr: 0, pb: 3, minWidth: 0,
              }}
              >
                <Box sx={{ mb: 1 }}>
                  <DatedLabel dated={post.dated} />
                </Box>
                <TimelineCard
                  post={post}
                  onOpen={onOpen}
                  size={mobile ? 96 : 120}
                  menu={menuOf(post)}
                />
              </TimelineContent>
            </TimelineItem>
          );
        })}
      </Timeline>
    );
  }

  return (
    <Timeline
      position="alternate"
      sx={{
        p: 0, m: 0, mx: 'auto', maxWidth: 1024,
      }}
    >
      {posts.map((post, place) => {
        // The first on the right, then the left, and so on (MUI's
        // alternate): a card on the left has its picture on its right, by
        // the line.
        const left = place % 2 === 1;
        return (
          <TimelineItem key={`timeline-item-${post.id}`} ref={glide(post.id)}>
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
              <TimelineCard post={post} onOpen={onOpen} flip={left} menu={menuOf(post)} />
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
  // The timeline: each card's ⋮, which shows what the viewer may do.
  timeline: PropTypes.shape({
    id: PropTypes.number.isRequired,
  }),
};

export default TimelineList;
