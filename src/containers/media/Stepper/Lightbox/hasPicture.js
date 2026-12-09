import photoFiles from '../../../../utils/photoFiles';
import utils from '../../../../utils';

// Whether a post has something for the lightbox's picture pane: a photo, a
// picture of its own, or a video. One without is its words alone: on a
// mobile, a card to read with a bar to close it, not the dark screen a
// picture has (Default.jsx, Stepper.jsx).
const hasPicture = (medium) => {
  return Boolean(medium) && (photoFiles.countOf(medium) > 0 || Boolean(medium.video) ||
    Boolean(utils.node.getPortraitURL(medium)));
};

export default hasPicture;
