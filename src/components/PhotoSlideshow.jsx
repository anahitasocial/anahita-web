import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import PropTypes from 'prop-types';

import Box from '@mui/material/Box';
import Dialog from '@mui/material/Dialog';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import useMediaQuery from '@mui/material/useMediaQuery';
import CloseIcon from '@mui/icons-material/Close';
import FullScreenIcon from '@mui/icons-material/Fullscreen';
import FullScreenExitIcon from '@mui/icons-material/FullscreenExit';
import NextIcon from '@mui/icons-material/ChevronRight';
import PauseIcon from '@mui/icons-material/Pause';
import PlayIcon from '@mui/icons-material/PlayArrow';
import PreviousIcon from '@mui/icons-material/ChevronLeft';

import MediumType from '../proptypes/Medium';
import i18n from '../languages';
import cameraDetails from '../utils/cameraDetails';
import photoFiles from '../utils/photoFiles';
import utils from '../utils';
import { rowStyles, slideStyles } from './SlideRow';
import { scrollRow } from './useSlideRow';
import useFirstLoaded from './useFirstLoaded';
import useFullScreen, { tooltipInFullScreen } from '../containers/media/Stepper/Lightbox/useFullScreen';

// How long each picture stays before the next slides in: slow, so that
// it is calm.
export const SLIDE_MS = 7000;
// How long the buttons stay after the mouse or a finger last moved.
const AWAKE_MS = 2500;

// Every photo of the post, in order, as large as there is, with what is
// said over it: the post's title, what its author said the photo shows,
// and when it was taken, where its author shares that.
export const slidesOf = (medium) => {
  const files = photoFiles.filesOf(medium);
  return files.map((file, index) => {
    // Its sizes from 'large' down, each tried in turn, as in the light box:
    // a photo from before this platform may have no 'large' (2026-12-13).
    const srcs = utils.node.getPortraitURLs(photoFiles.asSingle(medium, index), 'large');
    return {
      key: `${medium.id}-${file.id || index}`,
      src: srcs[0] || '',
      srcs,
      alt: photoFiles.altOf(medium, index),
      title: medium.title || '',
      description: photoFiles.descriptionOf(medium, index),
      date: cameraDetails.takenOf(photoFiles.cameraOf(medium, index)) || '',
    };
  }).filter((slide) => { return slide.src; });
};

// One picture and its words, as wide as the row. The picture is the first
// of its sizes that loads (useFirstLoaded), and nothing until then.
const Slide = ({ slide, mobile, hidden }) => {
  const hasWords = Boolean(slide.title || slide.description || slide.date);
  const src = useFirstLoaded(slide.srcs);
  return (
    <Box
      aria-hidden={hidden || undefined}
      sx={{ ...slideStyles(), position: 'relative', height: '100%' }}
    >
      {src &&
        <Box
          component="img"
          src={src}
          alt={slide.alt || slide.title || ''}
          draggable={false}
          sx={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'contain',
          }}
        />}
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
    // Its sizes, from 'large' down, tried in turn.
    srcs: PropTypes.arrayOf(PropTypes.string).isRequired,
    alt: PropTypes.string,
    title: PropTypes.string,
    description: PropTypes.string,
    date: PropTypes.string,
  }).isRequired,
  mobile: PropTypes.bool.isRequired,
  // The copy of the first photo after the last, for going round.
  hidden: PropTypes.bool,
};

// A photo post's slide show (roadmap row 66; 2026-12-07): its
// photos alone, one at a time, over the whole screen where the browser
// allows it and the whole window otherwise. Each slides in from the side
// as on a post's carousel (2026-12-12): the same row the
// browser scrolls and brings to rest on one photo (SlideRow.jsx), so a
// finger or a trackpad moves it too. Over each photo's foot are the post's
// title, what the photo shows and its date, where there are any. It plays
// from the photo it is opened on, round again after the last: a copy of
// the first follows the last, and once it is reached the row is put back
// at the first without a slide, so it goes on to the right. The buttons
// fade away while nothing moves: Previous, Pause, Next, Full screen and
// Close. The arrows and Space step it by hand; Esc closes it. Where the
// viewer asks for less motion, a step is a jump. `onStep` is told which
// photo is on show, for the address.
//
// A message's photos open here too (roadmap row 250), given as `slides`
// with no post, and `still`: they do not play, nor go round, nor take the
// whole screen by themselves, and stop at either end. `actions(index)`
// puts what may be done with the photo on show before Close: Download.
const PhotoSlideshow = ({
  medium = null,
  slides: given = null,
  label: named = '',
  still = false,
  actions = null,
  onClose,
  start = 0,
  onStep = null,
}) => {
  const slides = useMemo(() => { return given || slidesOf(medium); }, [given, medium]);
  const label = named || (medium && medium.title) || i18n.t('photos:mTitle');
  const total = slides.length;
  const mobile = useMediaQuery((theme) => { return theme.breakpoints.down('sm'); });
  const first = Math.min(Math.max(start, 0), Math.max(total - 1, 0));
  const [index, setIndex] = useState(first);
  const [playing, setPlaying] = useState(!still);
  const [awake, setAwake] = useState(true);
  const paneRef = useRef(null);
  const rowRef = useRef(null);
  const sleepRef = useRef(null);
  const { canFullScreen, isFullScreen, toggleFullScreen } = useFullScreen(paneRef);
  const goesRound = !still && total > 1;

  // Opened at its photo, without a slide, as soon as the row is there:
  // the dialog puts it in the page after this has drawn.
  const placed = useRef(false);
  const setRow = useCallback((row) => {
    rowRef.current = row;
    if (row && !placed.current) {
      placed.current = true;
      scrollRow(row, first, false);
    }
  }, []);

  // Where it is, for the address.
  useEffect(() => {
    if (onStep) {
      onStep(index);
    }
  }, [index]);

  // Which photo is on show, from where the row has been scrolled to,
  // whoever scrolled it. At rest on the copy of the first, it is put back
  // on the first itself.
  const handleScroll = () => {
    const row = rowRef.current;
    if (!row || !row.clientWidth) return;
    const at = Math.round(Math.abs(row.scrollLeft) / row.clientWidth);
    if (goesRound && at >= total) {
      if (Math.abs(Math.abs(row.scrollLeft) - (total * row.clientWidth)) < 1) {
        scrollRow(row, 0, false);
        setIndex(0);
      }
      return;
    }
    setIndex(at);
  };

  const go = useCallback((to) => {
    const row = rowRef.current;
    if (!row || total < 2) return;
    if (still) {
      // Held at either end.
      scrollRow(row, Math.min(Math.max(to, 0), total - 1));
      return;
    }
    if (to < 0) {
      // Before the first is the last, at once.
      scrollRow(row, total - 1, false);
      return;
    }
    // After the last, the copy of the first slides in.
    scrollRow(row, Math.min(to, total));
  }, [total, still]);

  // On by itself, round again after the last.
  useEffect(() => {
    if (!playing || total < 2) return undefined;
    const timer = window.setTimeout(() => { go(index + 1); }, SLIDE_MS);
    return () => { window.clearTimeout(timer); };
  }, [playing, index, total, go]);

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
    if (canFullScreen && !mobile && !still) {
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
    if (event.key === 'ArrowRight') { event.preventDefault(); go(index + 1); wake(); }
    if (event.key === 'ArrowLeft') { event.preventDefault(); go(index - 1); wake(); }
    if (event.key === ' ' && !still) {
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

  return (
    <Dialog
      open
      fullScreen
      onClose={onClose}
      onKeyDown={onKeyDown}
      aria-label={label}
      slotProps={{ paper: { sx: { bgcolor: 'common.black', backgroundImage: 'none' } } }}
    >
      <Box
        ref={paneRef}
        role="region"
        aria-roledescription={i18n.t('photos:slideshow.open')}
        onPointerMove={wake}
        onTouchStart={wake}
        sx={{
          position: 'relative',
          width: '100%',
          height: '100%',
          overflow: 'hidden',
          bgcolor: 'common.black',
          cursor: awake ? 'default' : 'none',
        }}
      >
        <Box
          ref={setRow}
          onScroll={handleScroll}
          sx={{ ...rowStyles(), height: '100%' }}
        >
          {slides.map((slide) => {
            return <Slide key={slide.key} slide={slide} mobile={mobile} />;
          })}
          {goesRound &&
            <Slide key={`${slides[0].key}-again`} slide={slides[0]} mobile={mobile} hidden />}
        </Box>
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
          {total > 1 && button(i18n.t('photos:slides.previous'), <PreviousIcon />, () => { go(index - 1); })}
          {total > 1 && !still && button(
            i18n.t(playing ? 'photos:slideshow.pause' : 'photos:slideshow.play'),
            playing ? <PauseIcon /> : <PlayIcon />,
            () => { setPlaying((before) => { return !before; }); },
            { 'aria-pressed': playing },
          )}
          {total > 1 && button(i18n.t('photos:slides.next'), <NextIcon />, () => { go(index + 1); })}
          {canFullScreen && !mobile && button(
            i18n.t(isFullScreen ? 'media:stepper.exitFullScreen' : 'media:stepper.fullScreen'),
            isFullScreen ? <FullScreenExitIcon /> : <FullScreenIcon />,
            toggleFullScreen,
          )}
          {actions && actions(index, button)}
          {button(i18n.t('commons:close'), <CloseIcon />, onClose)}
        </Box>
      </Box>
    </Dialog>
  );
};

PhotoSlideshow.propTypes = {
  // The post whose photos it shows; or, with none, `slides`, as slidesOf
  // makes them.
  medium: MediumType,
  slides: PropTypes.arrayOf(PropTypes.object),
  // What it is called to a screen reader, without a post.
  label: PropTypes.string,
  // Held, not played: a message's photos.
  still: PropTypes.bool,
  // Given the index on show and the bar's own button maker, what goes
  // before Close.
  actions: PropTypes.func,
  onClose: PropTypes.func.isRequired,
  // The photo it opens on, counted from 0.
  start: PropTypes.number,
  // Told which photo is on show.
  onStep: PropTypes.func,
};

export default PhotoSlideshow;
