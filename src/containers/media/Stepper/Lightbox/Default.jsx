import React, { useEffect, useRef } from 'react';
import PropTypes from 'prop-types';
import { withStyles } from 'tss-react/mui';

import Grid from '@mui/material/Grid';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useTheme } from '@mui/material/styles';

import MediumType from '../../../../proptypes/Medium';
import photoFiles from '../../../../utils/photoFiles';
import { useWarning } from '../../../../components/WarningCover';
import usePlaylistAudio from './usePlaylistAudio';
import Details from './Details';
import Immersive from './Immersive';
import MediaPane from './MediaPane';
import styles from './styles';
import usePortrait from './usePortrait';
import useSwipe from './useSwipe';
import useStepGlide from './useStepGlide';
import hasPictureOf from './hasPicture';
import { listenForSwipes } from '../../../../utils/swipe';

// What scrolls, for Cited by's infinite scroll: the side panel beside the
// picture, or the whole lightbox where the two are stacked.
const ROOT_ID = 'medium-stepper-root';
const DETAILS_ID = 'medium-stepper-details';
const POST_ID = 'medium-stepper-post';

// A post in the lightbox: its picture or video in a pane, and the post
// beside it, or under it on a narrow screen. Where it has neither, the post
// alone, in the middle.
//
// What the picture does, found, zoomed and panned, is usePortrait's; how
// it is swiped through is useSwipe's. MediaPane and Details draw them.
const MediumStepperLightboxDefault = ({
  classes,
  medium,
  index = 0,
  fileIndex = 0,
  handleFileIndex = null,
  actions,
  menu,
  stats,
  locations,
  replies,
  editing,
  form,
  hasNext,
  hasPrev,
  handleNext,
  handlePrev,
  handleClose = null,
  alone = false,
  toggleAlone = null,
  origin = null,
}) => {
  const isStacked = useMediaQuery(useTheme().breakpoints.down('md'));
  const fileCount = photoFiles.countOf(medium);
  // A post with several images shows them as a row to swipe through.
  const hasRow = fileCount > 1;
  // Its content warning (row 122): a veil over the picture, its words
  // blurred, until View; each post of the theatre behind its own.
  const warned = useWarning(medium);
  usePlaylistAudio(medium, warned.hidden);

  const picture = usePortrait({ medium, fileIndex });
  const swipe = useSwipe({
    medium,
    fileIndex,
    fileCount,
    hasRow,
    isZoomed: picture.isZoomed,
    handleFileIndex,
    hasNext,
    hasPrev,
    handleNext,
    handlePrev,
  });

  const { hasPortrait } = picture;
  const hasPicture = hasPortrait || Boolean(medium && medium.video);

  // A post with no picture, words alone, is swiped through on a mobile as
  // a picture is: left for the next, right for the one before. Kept in a
  // ref, so that the listener, added once, steps from the post as it is.
  const rootRef = useRef(null);
  const swiped = useRef(null);
  swiped.current = (direction) => {
    if (direction > 0 && hasNext) handleNext();
    if (direction < 0 && hasPrev) handlePrev();
  };
  // Stepped to, it glides in (useStepGlide.js).
  useStepGlide(rootRef, medium.id, index);
  const reads = isStacked && !editing && !hasPictureOf(medium);
  useEffect(() => {
    const root = rootRef.current;
    if (!reads || !root) {
      return undefined;
    }
    return listenForSwipes(root, (direction) => { swiped.current(direction); });
  }, [reads]);

  // On a mobile, the whole screen is the picture's (Immersive.jsx); being
  // edited, it is the post with its form, as here, and so is a post with no
  // picture: words to read, in a card, with the bar above to close it.
  if (isStacked && !editing && handleClose && hasPictureOf(medium)) {
    return (
      <Immersive
        medium={medium}
        index={index}
        fileIndex={fileIndex}
        handleFileIndex={handleFileIndex}
        actions={actions}
        menu={menu}
        stats={stats}
        replies={replies}
        hasNext={hasNext}
        hasPrev={hasPrev}
        handleNext={handleNext}
        handlePrev={handlePrev}
        handleClose={handleClose}
        origin={origin}
      />
    );
  }

  // Words alone, on a wide screen: two columns.
  const words = !hasPicture && !isStacked;
  const detailsProps = {
    classes,
    medium,
    warned,
    hasPicture,
    hasPortrait,
    actions,
    menu,
    stats,
    locations,
    replies,
    editing,
    form,
    hasNext,
    hasPrev,
    handleNext,
    handlePrev,
    scrollableTarget: isStacked ? ROOT_ID : DETAILS_ID,
  };

  return (
    <div className={classes.root} id={ROOT_ID} ref={rootRef}>
      <Grid container>
        <MediaPane
          classes={classes}
          medium={medium}
          fileIndex={fileIndex}
          fileCount={fileCount}
          hasRow={hasRow}
          warned={warned}
          picture={picture}
          swipe={swipe}
          hasNext={hasNext}
          hasPrev={hasPrev}
          handleNext={handleNext}
          handlePrev={handlePrev}
          alone={alone}
          toggleAlone={toggleAlone}
          handleClose={handleClose}
        />
        {/* A post with no picture, on a wide screen: the post in the
            middle of the left, what is said about it on the right, as a
            photo's (the user, 2026-12-08). */}
        {words &&
        <Grid size={{ xs: 12, md: 8 }}>
          <div className={`${classes.details} ${classes.postColumn}`} id={POST_ID}>
            <Details {...detailsProps} part="post" />
          </div>
        </Grid>}
        {/* Kept while the picture is alone, so the replies and what was
            typed are there when it is shown again (row 202). */}
        <Grid
          size={{ xs: 12, md: hasPicture || words ? 4 : 12 }}
          sx={alone ? { display: 'none' } : undefined}
        >
          <div className={classes.details} id={DETAILS_ID}>
            <Details
              {...detailsProps}
              part={words ? 'about' : 'all'}
            />
          </div>
        </Grid>
      </Grid>
    </div>
  );
};

MediumStepperLightboxDefault.propTypes = {
  classes: PropTypes.object.isRequired,
  actions: PropTypes.node,
  stats: PropTypes.node,
  menu: PropTypes.node,
  medium: MediumType.isRequired,
  // Where the post is in the list, for the side it comes in from.
  index: PropTypes.number,
  // Which image of a post with several is on show.
  fileIndex: PropTypes.number,
  // Told which image has been swiped to.
  handleFileIndex: PropTypes.func,
  locations: PropTypes.node,
  // The thread of replies under the post.
  replies: PropTypes.node,
  form: PropTypes.node,
  editing: PropTypes.bool,
  hasNext: PropTypes.bool.isRequired,
  hasPrev: PropTypes.bool.isRequired,
  handleNext: PropTypes.func.isRequired,
  handlePrev: PropTypes.func.isRequired,
  // Closes the lightbox: given, it is the whole screen on a mobile.
  handleClose: PropTypes.func,
  // The picture alone in the window, without the post beside it, and the
  // way there and back; null where it cannot be (useAlone.js, row 202).
  alone: PropTypes.bool,
  toggleAlone: PropTypes.func,
  origin: PropTypes.node,
};

export default withStyles(MediumStepperLightboxDefault, styles);
