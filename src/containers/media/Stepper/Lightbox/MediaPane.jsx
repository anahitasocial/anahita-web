import React, { useEffect, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import clsx from 'clsx';

import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import Grid from '@mui/material/Grid';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';

import CloseIcon from '@mui/icons-material/Close';
import FullScreenIcon from '@mui/icons-material/Fullscreen';
import FullScreenExitIcon from '@mui/icons-material/FullscreenExit';
import InfoIcon from '@mui/icons-material/Info';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import ZoomOutIcon from '@mui/icons-material/ZoomOutOutlined';

import MediumType from '../../../../proptypes/Medium';
import PhotoSlideImage from '../../../../components/PhotoSlideImage';
import VideoPlayer from '../../../../components/VideoPlayer';
import { WarningVeil } from '../../../../components/WarningCover';
import i18n from '../../../../languages';
import photoFiles from '../../../../utils/photoFiles';
import StepButton, { labelOf } from './StepButton';
import useFullScreen, { tooltipInFullScreen } from './useFullScreen';
import { isTypingTarget } from './useAlone';
import { usePlaylist } from '../playlistContext';

// How long the mouse is still before what is over a picture alone fades.
const IDLE_AFTER = 2500;

// A button that zooms into the picture it holds. Fitted, a real button
// carries the affordance and gives the keyboard a way in.
const ZoomButton = ({
  className,
  label,
  children,
  ...props
}) => {
  return (
    <button
      type="button"
      className={className}
      title={label}
      aria-label={label}
      {...props}
    >
      {children}
    </button>
  );
};

ZoomButton.propTypes = {
  className: PropTypes.string.isRequired,
  label: PropTypes.string.isRequired,
  children: PropTypes.node.isRequired,
};

// The lightbox's left-hand pane, beside the post: a video playing where a
// photo would be, or the picture, fitted or zoomed into, with the arrows
// to the post before and after over it. A post with several images shows
// them as a row to swipe through; zoomed, it is the one image at full
// size, as for any photo. Nothing for a post with neither.
//
// What it draws comes from usePortrait (`picture`) and useSwipe (`swipe`).
// A video's width over its height, 16:9 when it is not known.
export const ratioOf = (video) => {
  return video.width && video.height ? video.width / video.height : 16 / 9;
};

const MediaPane = ({
  classes,
  medium,
  fileIndex,
  fileCount,
  hasRow,
  warned,
  picture,
  swipe,
  hasNext,
  hasPrev,
  handleNext,
  handlePrev,
  onTap = null,
  alone = false,
  toggleAlone = null,
  handleClose = null,
}) => {
  // On a mobile (Immersive.jsx) the screen is the picture's: a tap is the
  // lightbox's to answer, and what is over the picture is in its bars.
  const immersive = Boolean(onTap);
  const playlist = usePlaylist();
  const {
    hasPortrait,
    src,
    isPortraitLoaded,
    canZoom,
    isZoomed,
    isZoomLoading,
    isPanning,
    paneRef,
    handleZoomToggle,
  } = picture;
  const zoomLabel = i18n.t(isZoomed ? 'media:stepper.zoomOut' : 'media:stepper.zoomIn');
  // On a desktop, the picture alone over the whole screen (row 197).
  // The pane is what goes full screen; a zoomed picture scrolls inside it
  // (paneRef), so that what is over it stays in its corners.
  const frameRef = useRef(null);
  const { canFullScreen, isFullScreen, toggleFullScreen } = useFullScreen(frameRef);
  const fullScreenLabel = i18n.t(isFullScreen ?
    'media:stepper.exitFullScreen' : 'media:stepper.fullScreen');
  // The post beside the picture, hidden and shown again (row 202): the
  // picture alone in the browser's window.
  const detailsLabel = i18n.t(alone ?
    'media:stepper.showDetails' : 'media:stepper.hideDetails');

  // F is full screen, as on most photo sites: on a desktop, for a picture.
  useEffect(() => {
    if (immersive || !canFullScreen || !hasPortrait) return undefined;
    const onKey = (event) => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      if (isTypingTarget(event.target)) return;
      if (event.code === 'KeyF') {
        event.preventDefault();
        toggleFullScreen();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
    };
  }, [immersive, canFullScreen, hasPortrait, toggleFullScreen]);

  // The picture alone, or full screen: what is over it, and the cursor,
  // fade while the mouse is still, and come back as it moves or a key is
  // pressed.
  const fades = alone || isFullScreen;
  const [idle, setIdle] = useState(false);
  const idleTimer = useRef(null);
  useEffect(() => {
    if (!fades) {
      setIdle(false);
      return undefined;
    }
    const wake = () => {
      setIdle(false);
      window.clearTimeout(idleTimer.current);
      idleTimer.current = window.setTimeout(() => { setIdle(true); }, IDLE_AFTER);
    };
    wake();
    window.addEventListener('mousemove', wake);
    window.addEventListener('keydown', wake);
    return () => {
      window.clearTimeout(idleTimer.current);
      window.removeEventListener('mousemove', wake);
      window.removeEventListener('keydown', wake);
    };
  }, [fades]);
  const fading = fades && idle && classes.overlayIdle;

  // A video plays where a photo would be shown; the arrows to step are
  // under the post, as for anything without a picture.
  if (!hasPortrait) {
    return medium.video ? (
      <Grid
        // Keyed, so that a video and a photo are never the same pane.
        key="video"
        className={clsx(classes.mediaPane, immersive && classes.mediaPaneImmersive)}
        size={{ xs: 12, md: 8 }}
        // On a mobile, the whole space between the bars is the video's, as
        // a photo's is: the pane is a container, the video as wide as it or
        // as tall, whichever comes first, its cog on the picture (the user,
        // 2026-12-24).
        sx={immersive ? { containerType: 'size' } : undefined}
      >
        <Box
          sx={{
            width: immersive ? `min(100cqw, calc(100cqh * ${ratioOf(medium.video)}))` : '100%',
            mx: 'auto',
            // As tall as the pane at most, so a portrait video keeps its
            // controls in view (styles.js: the pane's two heights).
            '& video': {
              display: 'block',
              width: '100%',
              maxHeight: immersive ? '100cqh' : { xs: '60vh', md: 'calc(100vh - 49px)' },
              objectFit: 'contain',
            },
          }}
        >
          <VideoPlayer
            video={medium.video}
            title={medium.title}
            // In a playlist (row 245), it starts by itself, unless a
            // content warning is over it, and the next follows its end.
            autoPlay={Boolean(playlist) && !warned.hidden}
            onEnded={playlist ? playlist.ended : null}
          />
        </Box>
        {/* Its content warning over it (row 122), for each post. */}
        <WarningVeil state={warned} />
      </Grid>
    ) : null;
  }

  const image = src ? (
    <img
      className={clsx(
        classes.portrait,
        isPortraitLoaded && classes.portraitLoaded,
        isZoomed && classes.portraitZoomed,
      )}
      alt={photoFiles.altOf(medium, fileIndex)}
      src={src}
      draggable={false}
      onLoad={picture.handleImageLoad}
      onError={picture.handleImageError}
    />
  ) : null;

  // The arrows over the picture, to the post before and after.
  const overlayStep = (way, onClick, disabled, placeClass) => {
    return (
      <div className={clsx(classes.overlayNav, placeClass, fading)}>
        <Tooltip title={labelOf(way)} slotProps={tooltipInFullScreen}>
          <span>
            <StepButton
              way={way}
              className={classes.overlayNavButton}
              onClick={onClick}
              disabled={disabled}
            />
          </span>
        </Tooltip>
      </div>
    );
  };

  return (
    <Grid
      key="portrait"
      ref={frameRef}
      className={clsx(
        classes.mediaPane,
        immersive && classes.mediaPaneImmersive,
        alone && classes.mediaPaneAlone,
        fades && idle && classes.cursorIdle,
      )}
      onTouchStart={swipe.handleTouchStart}
      onTouchEnd={swipe.handleTouchEnd}
      size={{ xs: 12, md: alone ? 12 : 8 }}
    >
      <WarningVeil state={warned} />
      {(isZoomLoading || (!isPortraitLoaded && !(hasRow && !isZoomed))) &&
        <CircularProgress className={classes.spinner} />}
      {/* Top left, with the picture alone: the way out of the lightbox,
          whose bar is gone. */}
      {alone && handleClose &&
        <div className={clsx(classes.closeCorner, fading)}>
          <Tooltip title={i18n.t('commons:close')} slotProps={tooltipInFullScreen}>
            <IconButton
              className={classes.overlayNavButton}
              aria-label={i18n.t('commons:close')}
              onClick={handleClose}
              size="large"
            >
              <CloseIcon />
            </IconButton>
          </Tooltip>
        </div>}
      {fileCount > 1 && !isZoomed && !immersive &&
        <span
          className={clsx(
            classes.fileCount,
            alone && handleClose && classes.fileCountAlone,
            fading,
          )}
          aria-live="polite"
        >
          {i18n.t('photos:slides.position', {
            index: fileIndex + 1,
            total: fileCount,
          })}
        </span>}
      {/* Zoomed, the picture at full size scrolls in a layer of its own,
          which takes the click so a pan does not register as one. */}
      {isZoomed &&
        <div
          ref={paneRef}
          // Panned with a mouse only; the keyboard's way back is the
          // zoom-out button over it.
          role="presentation"
          className={clsx(classes.zoomed, isPanning && classes.zoomedPanning)}
          onMouseDown={picture.handleMouseDown}
          onMouseMove={picture.handleMouseMove}
          onMouseUp={picture.handleMouseUp}
          onMouseLeave={picture.handleMouseUp}
        >
          {image}
        </div>}
      {!isZoomed && hasRow &&
        <div
          // A row of its own for each post, so it starts where that post
          // should and not where the last one was left.
          key={`files-${medium.id}`}
          ref={swipe.rowRef}
          className={classes.fileRow}
          // Left to right whatever the page, so the arithmetic that reads
          // the position holds.
          dir="ltr"
          onScroll={swipe.handleRowScroll}
        >
          {photoFiles.filesOf(medium).map((file, at) => {
            return (
              <div
                className={classes.fileSlide}
                key={file.id || at}
              >
                <ZoomButton
                  className={classes.zoomButton}
                  label={zoomLabel}
                  // Only the image on show takes the keyboard, and only it
                  // can be zoomed.
                  tabIndex={at === fileIndex ? 0 : -1}
                  disabled={!canZoom && !immersive}
                  onClick={() => {
                    if (at !== fileIndex) return;
                    if (immersive) onTap();
                    else handleZoomToggle();
                  }}
                >
                  <PhotoSlideImage
                    medium={medium}
                    index={at}
                    size="large"
                    imageClassName={classes.fileImage}
                  />
                </ZoomButton>
              </div>
            );
          })}
        </div>}
      {!isZoomed && !hasRow && (canZoom || immersive) && image &&
        <ZoomButton
          className={classes.zoomButton}
          label={zoomLabel}
          onClick={immersive ? onTap : handleZoomToggle}
        >
          {image}
        </ZoomButton>}
      {!isZoomed && !hasRow && !canZoom && !immersive && image}
      {/* Top right: full screen and back, and out of a zoom. */}
      {!immersive && (canFullScreen || isZoomed || toggleAlone) &&
        <div className={clsx(classes.zoomExit, fading)}>
          {toggleAlone && !isFullScreen &&
            <Tooltip title={detailsLabel} slotProps={tooltipInFullScreen}>
              <IconButton
                className={classes.overlayNavButton}
                aria-label={detailsLabel}
                aria-keyshortcuts="I"
                aria-pressed={!alone}
                onClick={toggleAlone}
                size="large"
              >
                {alone ? <InfoOutlinedIcon /> : <InfoIcon />}
              </IconButton>
            </Tooltip>}
          {canFullScreen &&
            <Tooltip title={fullScreenLabel} slotProps={tooltipInFullScreen}>
              <IconButton
                className={classes.overlayNavButton}
                aria-label={fullScreenLabel}
                aria-keyshortcuts="F"
                onClick={toggleFullScreen}
                size="large"
              >
                {isFullScreen ? <FullScreenExitIcon /> : <FullScreenIcon />}
              </IconButton>
            </Tooltip>}
          {isZoomed &&
            <Tooltip title={zoomLabel} slotProps={tooltipInFullScreen}>
              <IconButton
                className={classes.overlayNavButton}
                aria-label={zoomLabel}
                onClick={handleZoomToggle}
                size="large"
              >
                <ZoomOutIcon />
              </IconButton>
            </Tooltip>}
        </div>}
      {/* None where there is nothing to step to: a picture alone. */}
      {!isZoomed && !immersive && (hasPrev || hasNext) &&
        overlayStep('prev', handlePrev, !hasPrev, classes.overlayNavPrev)}
      {!isZoomed && !immersive && (hasPrev || hasNext) &&
        overlayStep('next', handleNext, !hasNext, classes.overlayNavNext)}
    </Grid>
  );
};

MediaPane.propTypes = {
  classes: PropTypes.object.isRequired,
  medium: MediumType.isRequired,
  // Which image of a post with several is on show, and how many it has.
  fileIndex: PropTypes.number.isRequired,
  fileCount: PropTypes.number.isRequired,
  // Whether its images are a row to swipe through.
  hasRow: PropTypes.bool.isRequired,
  // Its content warning, from useWarning.
  warned: PropTypes.object.isRequired,
  // What usePortrait and useSwipe give.
  picture: PropTypes.object.isRequired,
  swipe: PropTypes.object.isRequired,
  hasNext: PropTypes.bool.isRequired,
  hasPrev: PropTypes.bool.isRequired,
  handleNext: PropTypes.func.isRequired,
  handlePrev: PropTypes.func.isRequired,
  // On a mobile, what a tap on the picture does (Immersive.jsx).
  onTap: PropTypes.func,
  // On a desktop, the picture alone in the window, the way there and back,
  // and out of the lightbox, whose bar is gone then (row 202).
  alone: PropTypes.bool,
  toggleAlone: PropTypes.func,
  handleClose: PropTypes.func,
};

export default MediaPane;
