import React from 'react';
import PropTypes from 'prop-types';

import MediumType from '../../../../proptypes/Medium';

import Default from './Default';

const MediumStepperLightbox = ({ medium, ...props }) => {
  const { objectType } = medium;

  switch (objectType) {
    default:
      return (
        <Default medium={medium} {...props} />
      );
  }
};

MediumStepperLightbox.propTypes = {
  actions: PropTypes.node,
  menu: PropTypes.node,
  medium: MediumType.isRequired,
  locations: PropTypes.node,
  replies: PropTypes.node,
  hasNext: PropTypes.bool,
  hasPrev: PropTypes.bool,
  handleNext: PropTypes.func,
  handlePrev: PropTypes.func,
  handleClose: PropTypes.func,
  // The picture alone in the window, and the way there and back (row 202).
  alone: PropTypes.bool,
  toggleAlone: PropTypes.func,
  // An album's slide show: Play and pause over the picture.
  slideshow: PropTypes.object,
};

export default MediumStepperLightbox;
