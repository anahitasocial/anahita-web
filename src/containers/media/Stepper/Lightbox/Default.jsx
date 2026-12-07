import React from 'react';
import PropTypes from 'prop-types';
import { withStyles } from 'tss-react/mui';

import Grid from '@mui/material/Grid';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useTheme } from '@mui/material/styles';

import MediumType from '../../../../proptypes/Medium';
import photoFiles from '../../../../utils/photoFiles';
import { useWarning } from '../../../../components/WarningCover';
import Details from './Details';
import Immersive from './Immersive';
import MediaPane from './MediaPane';
import styles from './styles';
import usePortrait from './usePortrait';
import useSwipe from './useSwipe';

// What scrolls, for Cited by's infinite scroll: the side panel beside the
// picture, or the whole lightbox where the two are stacked.
const ROOT_ID = 'medium-stepper-root';
const DETAILS_ID = 'medium-stepper-details';

// A post in the lightbox: its picture or video in a pane, and the post
// beside it, or under it on a narrow screen. Where it has neither, the post
// alone, in the middle.
//
// What the picture does, found, zoomed and panned, is usePortrait's; how
// it is swiped through is useSwipe's. MediaPane and Details draw them.
const MediumStepperLightboxDefault = ({
  classes,
  medium,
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
  slideshow = null,
}) => {
  const isStacked = useMediaQuery(useTheme().breakpoints.down('md'));
  const fileCount = photoFiles.countOf(medium);
  // A post with several images shows them as a row to swipe through.
  const hasRow = fileCount > 1;
  // Its content warning (row 122): a veil over the picture, its words
  // blurred, until View; each post of the theatre behind its own.
  const warned = useWarning(medium);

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

  // On a mobile, the whole screen is the picture's (Immersive.jsx); being
  // edited, it is the post with its form, as here.
  if (isStacked && !editing && handleClose) {
    return (
      <Immersive
        medium={medium}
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
        slideshow={slideshow}
      />
    );
  }

  return (
    <div className={classes.root} id={ROOT_ID}>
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
          slideshow={slideshow}
        />
        {/* Kept while the picture is alone, so the replies and what was
            typed are there when it is shown again (row 202). */}
        <Grid
          size={{ xs: 12, md: hasPicture ? 4 : 12 }}
          sx={alone ? { display: 'none' } : undefined}
        >
          <div className={classes.details} id={DETAILS_ID}>
            <Details
              classes={classes}
              medium={medium}
              warned={warned}
              hasPicture={hasPicture}
              hasPortrait={hasPortrait}
              actions={actions}
              menu={menu}
              stats={stats}
              locations={locations}
              replies={replies}
              editing={editing}
              form={form}
              hasNext={hasNext}
              hasPrev={hasPrev}
              handleNext={handleNext}
              handlePrev={handlePrev}
              scrollableTarget={isStacked ? ROOT_ID : DETAILS_ID}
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
  slideshow: PropTypes.object,
};

export default withStyles(MediumStepperLightboxDefault, styles);
