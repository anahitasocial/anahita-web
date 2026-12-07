import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import PropTypes from 'prop-types';
import moment from 'moment';

import Box from '@mui/material/Box';
import Dialog from '@mui/material/Dialog';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import useMediaQuery from '@mui/material/useMediaQuery';
import { keyframes } from '@mui/material/styles';
import CloseIcon from '@mui/icons-material/Close';
import FullScreenIcon from '@mui/icons-material/Fullscreen';
import FullScreenExitIcon from '@mui/icons-material/FullscreenExit';
import NextIcon from '@mui/icons-material/ChevronRight';
import PauseIcon from '@mui/icons-material/Pause';
import PlayIcon from '@mui/icons-material/PlayArrow';
import PreviousIcon from '@mui/icons-material/ChevronLeft';

import i18n from '../../languages';
import cameraDetails from '../../utils/cameraDetails';
import photoFiles from '../../utils/photoFiles';
import plainText from '../../utils/plainText';
import utils from '../../utils';
import useFullScreen, { tooltipInFullScreen } from '../media/Stepper/Lightbox/useFullScreen';

// How long each picture stays, and how long one takes to fade into the
// next: slow, so that it is calm.
export const SLIDE_MS = 7000;
export const FADE_MS = 1600;
// How long the buttons stay after the mouse or a finger last moved.
const AWAKE_MS = 2500;
const SWIPE = 50;

const fadeIn = keyframes`
  from { opacity: 0; }
  to { opacity: 1; }
`;

// The picture drifts closer, a little, while it is shown.
const drift = keyframes`
  from { transform: scale(1); }
  to { transform: scale(1.05); }
`;

// Every picture of the posts, in order, as large as there is, with what is
// said over it: the post's title and words, as plain words, and when the
// photo was taken, where its author shares that, else when it was posted.
export const slidesOf = (posts) => {
  return (posts || []).flatMap((post) => {
    const files = photoFiles.filesOf(post);
    const count = Math.max(files.length, 1);
    const posted = post.createdAt ? moment.utc(post.createdAt).local().format('LL') : '';
    return Array.from({ length: count }, (unused, index) => {
      const file = files[index];
      return {
        key: `${post.id}-${index}`,
        src: photoFiles.urlOf(file, 'large') || photoFiles.urlOf(file, 'medium') ||
          (index === 0 ? utils.node.getPortraitURL(post, 'large') : ''),
        alt: photoFiles.altOf(post, index),
        title: post.title || '',
        description: plainText(post.content),
        date: cameraDetails.takenOf(photoFiles.cameraOf(post, index)) || posted,
      };
    }).filter((slide) => { return slide.src; });
  });
};

// One picture and its words, laid over the one before as it fades in.
// The one going keeps drifting, under, and its words go first.
const Slide = ({
  slide, leaving, still, mobile,
}) => {
  const fade = still ? 400 : FADE_MS;
  const hasWords = Boolean(slide.title || slide.description || slide.date);
  return (
    <Box
      sx={{
        position: 'absolute',
        inset: 0,
        animation: `${fadeIn} ${fade}ms ease-in-out both`,
      }}
    >
      <Box
        component="img"
        src={slide.src}
        alt={slide.alt || slide.title || ''}
        sx={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'contain',
          animation: still ? 'none' : `${drift} ${SLIDE_MS + (2 * FADE_MS)}ms linear both`,
        }}
      />
      {hasWords &&
        <Box
          sx={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 0,
            px: mobile ? 2 : 6,
            pt: 12,
            pb: mobile ? 'calc(24px + env(safe-area-inset-bottom))' : 6,
            color: 'common.white',
            background: 'linear-gradient(to top, rgba(0, 0, 0, 0.64), rgba(0, 0, 0, 0))',
            opacity: leaving ? 0 : 1,
            transition: `opacity ${fade / 2}ms ease-in-out`,
            animation: leaving ? 'none' : `${fadeIn} ${fade}ms ease-in-out ${fade / 2}ms both`,
          }}
        >
          <Box sx={{ maxWidth: '60ch' }}>
            {slide.title &&
              <Typography variant={mobile ? 'subtitle1' : 'h6'} component="p" sx={{ fontWeight: 400 }}>
                {slide.title}
              </Typography>}
            {slide.description &&
              <Typography
                variant="body2"
                sx={{
                  mt: slide.title ? 1 : 0,
                  opacity: 0.88,
                  display: '-webkit-box',
                  WebkitLineClamp: 3,
                  WebkitBoxOrient: 'vertical',
                  overflow: 'hidden',
                }}
              >
                {slide.description}
              </Typography>}
            {slide.date &&
              <Typography variant="caption" component="p" sx={{ mt: 1, opacity: 0.72, letterSpacing: 0.4 }}>
                {slide.date}
              </Typography>}
          </Box>
        </Box>}
    </Box>
  );
};

Slide.propTypes = {
  slide: PropTypes.shape({
    src: PropTypes.string.isRequired,
    alt: PropTypes.string,
    title: PropTypes.string,
    description: PropTypes.string,
    date: PropTypes.string,
  }).isRequired,
  leaving: PropTypes.bool.isRequired,
  still: PropTypes.bool.isRequired,
  mobile: PropTypes.bool.isRequired,
};

// An album's slide show (roadmap row 66; the user, 2026-12-07): its
// pictures alone, one at a time, over the whole screen where the browser
// allows it and the whole window otherwise. Each fades slowly into the
// next and drifts a little closer while it is shown; over its foot are the
// post's title and words and the photo's date, where there are any. It
// plays from the start, round again after the last. The buttons fade
// away while nothing moves: Previous, Pause, Next, Full screen and Close.
// The arrows, Space and a swipe step it by hand; Esc closes it. Where the
// viewer asks for less motion, nothing drifts and the fades are short.
const Slideshow = ({
  posts, label = '', onClose,
}) => {
  const slides = useMemo(() => { return slidesOf(posts); }, [posts]);
  const total = slides.length;
  const mobile = useMediaQuery((theme) => { return theme.breakpoints.down('sm'); });
  const still = useMediaQuery('(prefers-reduced-motion: reduce)', { noSsr: true });
  const [index, setIndex] = useState(0);
  const [previous, setPrevious] = useState(null);
  const [playing, setPlaying] = useState(true);
  const [awake, setAwake] = useState(true);
  const paneRef = useRef(null);
  const sleepRef = useRef(null);
  const touchRef = useRef(null);
  const { canFullScreen, isFullScreen, toggleFullScreen } = useFullScreen(paneRef);

  const go = useCallback((to) => {
    if (total < 2) return;
    const next = (to + total) % total;
    setPrevious(index);
    setIndex(next);
  }, [index, total]);

  // On by itself, round again after the last.
  useEffect(() => {
    if (!playing || total < 2) return undefined;
    const timer = window.setTimeout(() => { go(index + 1); }, SLIDE_MS);
    return () => { window.clearTimeout(timer); };
  }, [playing, index, total, go]);

  // The one before is let go once the new one has faded in over it.
  useEffect(() => {
    if (previous === null) return undefined;
    const timer = window.setTimeout(() => { setPrevious(null); }, still ? 400 : FADE_MS);
    return () => { window.clearTimeout(timer); };
  }, [previous, still]);

  // The next picture fetched while this one is shown.
  useEffect(() => {
    if (total > 1) {
      const image = new window.Image();
      image.src = slides[(index + 1) % total].src;
    }
  }, [index, slides, total]);

  // The whole screen, where the browser has it: opened by a press, so it
  // may ask.
  useEffect(() => {
    if (canFullScreen && !mobile) {
      toggleFullScreen();
    }
  }, []);

  const wake = useCallback(() => {
    setAwake(true);
    window.clearTimeout(sleepRef.current);
    sleepRef.current = window.setTimeout(() => { setAwake(false); }, AWAKE_MS);
  }, []);

  useEffect(() => {
    wake();
    return () => { window.clearTimeout(sleepRef.current); };
  }, [wake]);

  const onKeyDown = (event) => {
    if (event.key === 'ArrowRight') { go(index + 1); wake(); }
    if (event.key === 'ArrowLeft') { go(index - 1); wake(); }
    if (event.key === ' ') {
      event.preventDefault();
      setPlaying((before) => { return !before; });
      wake();
    }
  };

  if (total === 0) {
    return null;
  }

  const button = (title, icon, onClick, extra = {}) => {
    return (
      <Tooltip title={title} slotProps={tooltipInFullScreen}>
        <IconButton aria-label={title} onClick={() => { onClick(); wake(); }} sx={{ color: 'common.white' }} {...extra}>
          {icon}
        </IconButton>
      </Tooltip>
    );
  };

  const layers = [previous, index].filter((at) => { return at !== null && at !== undefined; });

  return (
    <Dialog
      open
      fullScreen
      onClose={onClose}
      onKeyDown={onKeyDown}
      aria-label={label || i18n.t('albums:slideshow.open')}
      slotProps={{ paper: { sx: { bgcolor: 'common.black', backgroundImage: 'none' } } }}
    >
      <Box
        ref={paneRef}
        role="region"
        aria-roledescription={i18n.t('albums:slideshow.open')}
        onPointerMove={wake}
        onTouchStart={(event) => {
          touchRef.current = event.touches[0].clientX;
          wake();
        }}
        onTouchEnd={(event) => {
          const from = touchRef.current;
          touchRef.current = null;
          if (from === null) return;
          const moved = event.changedTouches[0].clientX - from;
          if (moved < -SWIPE) go(index + 1);
          if (moved > SWIPE) go(index - 1);
        }}
        sx={{
          position: 'relative',
          width: '100%',
          height: '100%',
          overflow: 'hidden',
          bgcolor: 'common.black',
          cursor: awake ? 'default' : 'none',
        }}
      >
        {layers.map((at) => {
          return (
            <Slide
              key={slides[at].key}
              slide={slides[at]}
              leaving={at !== index}
              still={still}
              mobile={mobile}
            />
          );
        })}
        <Box
          sx={{
            position: 'absolute',
            top: 0,
            right: 0,
            display: 'flex',
            alignItems: 'center',
            gap: 1,
            p: mobile ? 1 : 2,
            pt: mobile ? 'calc(8px + env(safe-area-inset-top))' : 2,
            opacity: awake ? 1 : 0,
            transition: 'opacity 600ms ease-in-out',
            borderRadius: 4,
          }}
        >
          {total > 1 && button(i18n.t('albums:slideshow.previous'), <PreviousIcon />, () => { go(index - 1); })}
          {total > 1 && button(
            i18n.t(playing ? 'albums:slideshow.pause' : 'albums:slideshow.play'),
            playing ? <PauseIcon /> : <PlayIcon />,
            () => { setPlaying((before) => { return !before; }); },
            { 'aria-pressed': playing },
          )}
          {total > 1 && button(i18n.t('albums:slideshow.next'), <NextIcon />, () => { go(index + 1); })}
          {canFullScreen && !mobile && button(
            i18n.t(isFullScreen ? 'media:stepper.exitFullScreen' : 'media:stepper.fullScreen'),
            isFullScreen ? <FullScreenExitIcon /> : <FullScreenIcon />,
            toggleFullScreen,
          )}
          {button(i18n.t('commons:close'), <CloseIcon />, onClose)}
        </Box>
      </Box>
    </Dialog>
  );
};

Slideshow.propTypes = {
  // The album's posts, in its order.
  posts: PropTypes.arrayOf(PropTypes.shape({
    id: PropTypes.number.isRequired,
  })).isRequired,
  // The album's title, for whoever cannot see it.
  label: PropTypes.string,
  onClose: PropTypes.func.isRequired,
};

export default Slideshow;
