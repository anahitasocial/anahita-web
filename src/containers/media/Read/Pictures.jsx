import React from 'react';
import PropTypes from 'prop-types';

import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import CardContent from '@mui/material/CardContent';
import CardMedia from '@mui/material/CardMedia';

import MediumType from '../../../proptypes/Medium';
import AltBadge from '../../../components/AltBadge';
import CameraDetails from '../../../components/CameraDetails';
import PhotoSlides from '../../../components/PhotoSlides';
import Progress from '../../../components/Progress';
import RemovedPictures from '../../../components/RemovedPictures';
import VideoElsewhere from '../../../components/VideoElsewhere';
import i18n from '../../../languages';
import photoFiles from '../../../utils/photoFiles';
import PeopleInPost from '../PeopleInPost';
import PhotoViews from './PhotoViews';
import { CAROUSEL } from './usePhotoView';

// The top of a post's own page, above who wrote it: an article's cover, a
// post's photo or photos, or the poster of a video from elsewhere, and who
// is in it. What there is to show is worked out by useMediumRead (`read`).
const Pictures = ({
  classes,
  medium,
  read,
  cover = null,
  handleView = null,
  camera = null,
  onIndexChange = null,
  view = CAROUSEL,
}) => {
  const {
    portrait,
    elsewhere,
    coverUrl,
    hasSlides,
    isRemoved,
    isLoaded,
  } = read;
  // A post of several photos, on its own page, as its viewer chose to see
  // them; in the carousel everywhere else.
  const laidOut = hasSlides && view !== CAROUSEL && photoFiles.hasSeveral(medium);

  const portraitMedia = (
    <CardMedia
      component="img"
      title={medium.title}
      alt={photoFiles.altOf(medium)}
      image={portrait}
    />
  );

  return (
    <>
      {cover}
      {!cover && coverUrl &&
      <CardMedia
        className={classes.cover}
        title={medium.title}
        image={coverUrl}
        src="picture"
      />}
      {isRemoved &&
      <RemovedPictures medium={medium} auto />}
      {laidOut &&
      <PhotoViews medium={medium} view={view} onOpen={handleView} />}
      {hasSlides && !laidOut &&
      <PhotoSlides
        medium={medium}
        size="large"
        // The light box opens at the photo pressed.
        onOpen={handleView ? (at) => {
          handleView(at);
        } : null}
        onIndexChange={onIndexChange}
      />}
      {/* One photo opens in the theatre too, as several do, to be seen
        larger and zoomed into (asked for again by the user on
        2026-10-17). */}
      {elsewhere &&
      <VideoElsewhere
        node={medium}
        elsewhere={elsewhere}
        poster={hasSlides ? '' : (portrait || '')}
        alt={photoFiles.altOf(medium)}
        description={photoFiles.descriptionOf(medium)}
        title={medium.title || ''}
      />}
      {!hasSlides && portrait && isLoaded && !elsewhere &&
      <Box sx={{ position: 'relative' }}>
        {handleView ?
          <ButtonBase
            onClick={handleView}
            aria-label={i18n.t('media:stepper.open')}
            sx={{ display: 'block', width: '100%' }}
          >
            {portraitMedia}
          </ButtonBase> :
          portraitMedia}
        <AltBadge text={photoFiles.descriptionOf(medium)} />
      </Box>}
      {!hasSlides && !isLoaded &&
      <CardContent>
        <Progress />
      </CardContent>}
      {/* How the one in view was taken, where its author shares it (roadmap
        row 192), then who is in it (row 103): what is said of the picture,
        right under it. */}
      {/* Laid out, every photo is in view at once: how each was taken is
        in the light box. */}
      {!medium.video && !laidOut && <CameraDetails camera={camera} />}
      {!medium.video && <PeopleInPost medium={medium} />}
    </>
  );
};

Pictures.propTypes = {
  classes: PropTypes.object.isRequired,
  medium: MediumType.isRequired,
  // What useMediumRead gives.
  read: PropTypes.object.isRequired,
  // An article's cover as its author may change it, in place of the
  // picture alone.
  cover: PropTypes.node,
  // Opens the post in the theatre, at the photo given by its place.
  handleView: PropTypes.func,
  // How the photo in view was taken, as the services answer it.
  camera: PropTypes.object,
  // Told which photo is in view, as the slides change.
  onIndexChange: PropTypes.func,
  // How a post of several photos is laid out (usePhotoView).
  view: PropTypes.string,
};

export default Pictures;
