import React, {
  useCallback, useEffect, useLayoutEffect, useRef, useState,
} from 'react';
import PropTypes from 'prop-types';

import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import Dialog from '@mui/material/Dialog';
import Divider from '@mui/material/Divider';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import useMediaQuery from '@mui/material/useMediaQuery';
import CloseIcon from '@mui/icons-material/Close';
import TextIcon from '@mui/icons-material/NotesOutlined';

import i18n from '../../languages';
import ViewPostButton from '../../components/ViewPostButton';
import { formatDated } from '../../utils/timelineDates';
import { isStill } from '../../components/useSlideRow';
import StepButton from '../media/Stepper/Lightbox/StepButton';
import { nameOf, pictureOf } from './ArrangeDialog';
import { TimelineCard } from './TimelineList';

// The stage: each post's place on it, on a wide screen, and on a mobile
// the screen less the room its neighbours peek in by.
// A picture at 480 pixels where the window is tall enough, else 320, its
// caption beside it in a column of 320; on a narrow screen, the picture
// across the card, its caption under it, and the card the screen less the
// room its neighbours peek in by.
const PICTURE = { tall: 480, short: 320, tallFrom: 860 };
const CAPTION = 320;
const PEEK = 32;
// The rail: each post's place along the line of dates, and its thumbnail.
const RAIL = { wide: 112, mobile: 88 };
const THUMB = { wide: 56, mobile: 48 };
// One movement for the stage and the rail together: quick to start, slow
// to settle, as a carousel's.
const MOTION = '420ms cubic-bezier(0.22, 1, 0.36, 1)';
const STILL = { '@media (prefers-reduced-motion: reduce)': { transition: 'none' } };

// The stage's sides and the rail's ends, faded, so that what is not on show
// dissolves into the edges: on the stage, from the sides of the card on
// show, which is left whole, out to the edges of the screen.
const FADE = {
  stage: (width) => {
    const half = width / 2;
    return `linear-gradient(to right, transparent, #000 calc(50% - ${half}px), ` +
      `#000 calc(50% + ${half}px), transparent)`;
  },
  rail: 'linear-gradient(to right, transparent, #000 16%, #000 84%, transparent)',
};

// Where a step button sits, beside the stage.
const SIDE = {
  position: 'absolute',
  top: '50%',
  transform: 'translateY(-50%)',
  borderRadius: '50%',
  bgcolor: 'background.paper',
  border: 1,
  borderColor: 'divider',
};

// The link to a post's page, on top of its card, in its top corner: the
// card's own padding, then 8 more. Its icon alone, in the text's colour,
// with no outline and on nothing of its own (the user, 2026-12-14).
const ON_CARD = {
  position: 'absolute',
  top: 24,
  right: 16,
  bgcolor: 'transparent',
};

// The stage's places and the picture in each, for the window as it is.
const layoutOf = (mobile) => {
  const picture = window.innerHeight >= PICTURE.tallFrom ? PICTURE.tall : PICTURE.short;
  // A card's own padding on either side.
  const stage = picture + CAPTION + 16;
  if (mobile || window.innerWidth < stage + (6 * PEEK)) {
    return { stage: Math.max(Math.min(window.innerWidth - (2 * PEEK), 480), 200), picture: 0 };
  }
  return { stage, picture };
};

// A track of places of one width, slid so that the place at `place`, which
// may lie between two while the stage moves, is in the middle of what
// holds it.
const slid = (place, width) => {
  return `translateX(${-((place * width) + (width / 2))}px)`;
};

// How far a mouse may wander and still be a press, and how far a drag must
// go to step on, in pixels.
const TAP = 6;
const FAR = 96;

// A post's thumbnail on the rail: its picture in a small square, or, for
// words alone, a quiet mark; the line runs through its middle, its date
// under it. Pressed, it comes on stage.
const Thumb = ({
  post, current, size, width, onClick,
}) => {
  const picture = pictureOf(post);
  const date = post.dated ? formatDated(post.dated) : '';
  return (
    <Box
      sx={{
        // Over the line, which runs behind it.
        position: 'relative',
        width,
        flexShrink: 0,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
      }}
    >
      <ButtonBase
        onClick={onClick}
        aria-label={[date, nameOf(post)].filter(Boolean).join(', ')}
        aria-current={current ? 'true' : undefined}
        sx={{
          width: size,
          height: size,
          borderRadius: 1,
          overflow: 'hidden',
          bgcolor: 'background.paper',
          border: 1,
          borderColor: 'divider',
          opacity: current ? 1 : 0.55,
          transform: current ? 'scale(1.15)' : 'none',
          outline: current ? 2 : 0,
          outlineStyle: 'solid',
          outlineColor: 'text.primary',
          outlineOffset: 2,
          transition: `opacity ${MOTION}, transform ${MOTION}`,
          '&:hover': { opacity: 1 },
          ...STILL,
        }}
      >
        {picture ?
          <Box
            component="img"
            src={picture}
            alt=""
            loading="lazy"
            sx={{
              width: '100%', height: '100%', objectFit: 'cover', display: 'block',
            }}
          /> :
          <TextIcon fontSize="small" sx={{ color: 'text.secondary' }} />}
      </ButtonBase>
      <Typography
        variant="caption"
        component="p"
        sx={{
          mt: 2,
          px: 1,
          textAlign: 'center',
          color: current ? 'text.primary' : 'text.secondary',
          fontWeight: current ? 500 : 400,
          display: '-webkit-box',
          WebkitLineClamp: 2,
          WebkitBoxOrient: 'vertical',
          overflow: 'hidden',
          transition: `color ${MOTION}`,
          ...STILL,
        }}
      >
        {date}
      </Typography>
    </Box>
  );
};

Thumb.propTypes = {
  post: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.number, PropTypes.string]).isRequired,
    dated: PropTypes.object,
  }).isRequired,
  current: PropTypes.bool.isRequired,
  size: PropTypes.number.isRequired,
  width: PropTypes.number.isRequired,
  onClick: PropTypes.func.isRequired,
};

// A timeline in the light box, as a carousel (roadmap row 66, the user,
// 2026-12-08): on the stage, the post on show as its card is on the page,
// its picture large and its caption, those before and after it faded at
// the edges; under it, the rail, the line of dates with a thumbnail for
// each post on it, the one on show in the middle and marked.
//
// The stage is a row the browser itself scrolls sideways and brings to rest
// on one card for one swipe, as a profile's photos are (SlideRow.jsx): the
// card follows the finger or the trackpad and carries on with its glide,
// and none of that is ours to get wrong. The arrow keys, the buttons beside
// it and the thumbnails scroll it; a mouse, which cannot swipe, drags it.
// The rail follows where the row is, as it moves. The cards are to be read:
// the post itself is on its own page, a step away by the link on top of its
// card (the user, 2026-12-12). Which post is on show is the page's, as the
// light box's is (useCollectionPosts), told once the row is at rest.
const TimelineViewer = ({
  title = '', posts, viewing, onView, onClose,
}) => {
  const mobile = useMediaQuery((theme) => { return theme.breakpoints.down('sm'); });
  const [layout, setLayout] = useState(() => { return layoutOf(mobile); });
  const { stage, picture } = layout;
  const last = posts.length - 1;
  const within = (to) => { return Math.min(Math.max(to, 0), last); };
  const opened = within(Math.max(posts.findIndex((post) => { return post.id === viewing; }), 0));
  // Where the row is, in places: between two while it moves.
  const [at, setAt] = useState(opened);
  const place = within(Math.round(at));
  const row = useRef(null);
  // The row itself, once the dialog has put it on the page, which it does
  // after its first render.
  const [rowNode, setRowNode] = useState(null);
  // One ref for the life of the dialog: a new one each render would be
  // called again each time, and put the row back where it opened.
  const catchRow = useCallback((node) => {
    row.current = node;
    if (node) {
      setRowNode(node);
    }
  }, []);
  const frame = useRef(0);
  const placeRef = useRef(place);
  placeRef.current = place;
  // Where the album on show is, told by its card (AlbumRow): its photo,
  // how many, and how to go to another. Only the card on show's counts.
  const [told, setTold] = useState(null);
  const album = told && posts[place] && told.id === posts[place].id ? told : null;
  const hasNextPhoto = Boolean(album) && album.index < album.count - 1;
  const hasPrevPhoto = Boolean(album) && album.index > 0;

  useEffect(() => {
    const measure = () => { setLayout(layoutOf(mobile)); };
    measure();
    window.addEventListener('resize', measure);
    return () => { window.removeEventListener('resize', measure); };
  }, [mobile]);

  // Opened, and for each new size of the stage: the post on show in the
  // middle, at once.
  useLayoutEffect(() => {
    if (rowNode) {
      rowNode.scrollLeft = placeRef.current * stage;
    }
  }, [rowNode, stage]);

  // The page told which is on show, once the row has come to rest on it.
  useEffect(() => {
    const post = posts[place];
    if (!post || post.id === viewing) {
      return undefined;
    }
    const timer = setTimeout(() => { onView(post.id); }, 200);
    return () => { clearTimeout(timer); };
  }, [place]);

  useEffect(() => {
    return () => { window.cancelAnimationFrame(frame.current); };
  }, []);

  const show = (to) => {
    if (row.current) {
      row.current.scrollTo({ left: within(to) * stage, behavior: isStill() ? 'auto' : 'smooth' });
    }
  };

  // A step on: the album's next photo first, then the next card; back, the
  // same the other way, as in the post light box.
  const next = () => {
    if (hasNextPhoto) {
      album.show(album.index + 1);
    } else {
      show(place + 1);
    }
  };
  const prev = () => {
    if (hasPrevPhoto) {
      album.show(album.index - 1);
    } else {
      show(place - 1);
    }
  };

  const handleScroll = () => {
    window.cancelAnimationFrame(frame.current);
    frame.current = window.requestAnimationFrame(() => {
      if (row.current) {
        setAt(row.current.scrollLeft / stage);
      }
    });
  };

  const handleKey = (event) => {
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      next();
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      prev();
    }
  };

  // A mouse, which cannot swipe, drags the row: it follows the mouse, then,
  // let go, steps on once it has gone far enough, else goes back. A finger
  // and a trackpad are left to the browser.
  const drag = useRef(null);
  const [grabbing, setGrabbing] = useState(false);
  const handlePointerDown = (event) => {
    if (event.pointerType !== 'mouse' || event.button !== 0 || !row.current) {
      return;
    }
    drag.current = {
      x: event.clientX, left: row.current.scrollLeft, id: event.pointerId, moved: false,
    };
  };
  const handlePointerMove = (event) => {
    const from = drag.current;
    if (!from || !row.current) {
      return;
    }
    const dx = event.clientX - from.x;
    if (!from.moved) {
      if (Math.abs(dx) < TAP) {
        return;
      }
      from.moved = true;
      row.current.style.scrollSnapType = 'none';
      row.current.setPointerCapture(from.id);
      setGrabbing(true);
    }
    row.current.scrollLeft = from.left - dx;
  };
  const handlePointerUp = (event) => {
    const from = drag.current;
    if (!from || !from.moved || !row.current) {
      drag.current = null;
      return;
    }
    const dx = event.clientX - from.x;
    const was = within(Math.round(from.left / stage));
    row.current.style.scrollSnapType = '';
    setGrabbing(false);
    show(Math.abs(dx) >= Math.min(FAR, stage / 5) ? was + (dx < 0 ? 1 : -1) : was);
  };
  // The click that ends a drag does not also press what it ended over.
  const handleClickCapture = (event) => {
    if (drag.current && drag.current.moved) {
      event.stopPropagation();
      event.preventDefault();
    }
    drag.current = null;
  };

  const position = i18n.t('media:stepper.position', { index: place + 1, total: posts.length });
  const rail = mobile ? RAIL.mobile : RAIL.wide;
  const thumb = mobile ? THUMB.mobile : THUMB.wide;
  const spacer = { flex: '0 0 auto', width: `calc(50% - ${stage / 2}px)` };

  return (
    <Dialog
      open
      fullScreen
      onClose={onClose}
      onKeyDown={handleKey}
      // The page's own background, darker than the cards in dark mode, as
      // on the timeline's page, not a dialog's raised surface.
      slotProps={{ paper: { sx: { bgcolor: 'background.default', backgroundImage: 'none' } } }}
      aria-labelledby="timeline-viewer-title"
    >
      <Toolbar variant="dense">
        <Tooltip title={i18n.t('commons:close')}>
          <IconButton
            aria-label={i18n.t('commons:close')}
            onClick={onClose}
            edge="start"
            size="large"
          >
            <CloseIcon />
          </IconButton>
        </Tooltip>
        <Typography
          id="timeline-viewer-title"
          variant="subtitle1"
          noWrap
          sx={{ ml: 1, flex: 1, minWidth: 0 }}
        >
          {title}
        </Typography>
        <Typography variant="body2" color="text.secondary" aria-live="polite" sx={{ ml: 2 }}>
          {position}
        </Typography>
      </Toolbar>
      <Divider />
      <Box
        role="group"
        aria-roledescription="carousel"
        aria-label={title}
        sx={{
          flex: 1,
          minHeight: 0,
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
      >
        {/* The stage: up and down for a long caption; sideways is the
            row's. */}
        <Box
          sx={{
            flex: 1,
            minHeight: 0,
            position: 'relative',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            overflowX: 'hidden',
            overflowY: 'auto',
          }}
        >
          {/* The cards, faded towards the stage's sides. */}
          <Box sx={{ maskImage: FADE.stage(stage) }}>
            <Box
              ref={catchRow}
              data-timeline-row
              dir="ltr"
              onScroll={handleScroll}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              onClickCapture={handleClickCapture}
              onDragStart={(event) => { event.preventDefault(); }}
              sx={{
                display: 'flex',
                alignItems: 'center',
                overflowX: 'auto',
                overflowY: 'hidden',
                scrollSnapType: 'x mandatory',
                // A swipe that reaches either end stays here: it does not
                // go on to become the browser's "back".
                overscrollBehaviorX: 'contain',
                scrollbarWidth: 'none',
                '&::-webkit-scrollbar': { display: 'none' },
                userSelect: 'none',
                cursor: grabbing ? 'grabbing' : 'grab',
              }}
            >
              <Box sx={spacer} />
              {posts.map((post, index) => {
                const current = index === place;
                return (
                  <Box
                    key={`timeline-stage-${post.id}`}
                    aria-roledescription="slide"
                    aria-hidden={!current}
                    onClick={current ? undefined : () => { show(index); }}
                    sx={{
                      position: 'relative',
                      flex: '0 0 auto',
                      width: stage,
                      px: 1,
                      py: 2,
                      scrollSnapAlign: 'center',
                      scrollSnapStop: 'always',
                      cursor: current ? 'inherit' : 'pointer',
                      opacity: current ? 1 : 0.25,
                      transform: current ? 'none' : 'scale(0.92)',
                      transition: `opacity ${MOTION}, transform ${MOTION}`,
                      ...STILL,
                    }}
                  >
                    <TimelineCard
                      post={post}
                      size={picture}
                      stacked={!picture}
                      album
                      onAlbum={current ? setTold : null}
                      showDate
                      dateTabIndex={current ? 0 : -1}
                    />
                    {/* The post on its own page: on top of its card, in
                        its corner (the user, 2026-12-12), as in every light
                        box (ViewPostButton). Only the card on show's is
                        pressed. */}
                    <ViewPostButton
                      post={post}
                      tabIndex={current ? 0 : -1}
                      sx={{ ...ON_CARD, pointerEvents: current ? 'auto' : 'none' }}
                    />
                  </Box>
                );
              })}
              <Box sx={spacer} />
            </Box>
          </Box>
          {/* Beside the stage, each on its own round surface, so that the
              faded cards under it do not show through; none at either end,
              where it would do nothing, and none where there is no mouse. */}
          {!mobile && (place > 0 || hasPrevPhoto) &&
            <Box sx={{ ...SIDE, left: 24 }}>
              <StepButton way="prev" onClick={prev} disabled={false} />
            </Box>}
          {!mobile && (place < last || hasNextPhoto) &&
            <Box sx={{ ...SIDE, right: 24 }}>
              <StepButton way="next" onClick={next} disabled={false} />
            </Box>}
        </Box>
        {/* The rail: the line through the thumbnails, faded at its ends,
            following the stage as it moves. */}
        <Box
          sx={{
            position: 'relative',
            pt: 3,
            pb: 4,
            overflow: 'hidden',
            maskImage: FADE.rail,
          }}
        >
          <Box
            sx={{
              position: 'relative',
              left: '50%',
              display: 'flex',
              width: posts.length * rail,
              transform: slid(at, rail),
            }}
          >
            <Box
              aria-hidden
              sx={{
                position: 'absolute',
                top: (thumb / 2) - 1,
                left: rail / 2,
                right: rail / 2,
                height: 2,
                bgcolor: 'divider',
              }}
            />
            {posts.map((post, index) => {
              return (
                <Thumb
                  key={`timeline-rail-${post.id}`}
                  post={post}
                  current={index === place}
                  size={thumb}
                  width={rail}
                  onClick={() => { show(index); }}
                />
              );
            })}
          </Box>
        </Box>
      </Box>
    </Dialog>
  );
};

TimelineViewer.propTypes = {
  // The timeline's title, in the bar.
  title: PropTypes.string,
  // Its posts, in its order, as on its page.
  posts: PropTypes.arrayOf(PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.number, PropTypes.string]).isRequired,
    dated: PropTypes.object,
  })).isRequired,
  // The post on show when it opens.
  viewing: PropTypes.oneOfType([PropTypes.number, PropTypes.string]).isRequired,
  // Told which post is on show, once the row is at rest on it.
  onView: PropTypes.func.isRequired,
  onClose: PropTypes.func.isRequired,
};

export default TimelineViewer;
