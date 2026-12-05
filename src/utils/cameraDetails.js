import moment from 'moment';

// How a photo was taken, as the services answer it on each of a photo
// post's files (`camera`), written as photographers write it (roadmap row
// 192). Only there when its author shares them, or as the server it came
// from sent them.

// The camera, "Fujifilm X-T5", or as much of it as is known.
const nameOf = (camera) => {
  if (!camera) {
    return '';
  }
  return [camera.make, camera.model].filter(Boolean).join(' ');
};

const focalLength = (camera) => {
  return camera.focalLength ? `${camera.focalLength} mm` : '';
};

// What a full-frame camera would need for the same view, "35 mm", and
// only where it says something the focal length does not: a full-frame
// camera's own is the same.
const focalLength35 = (camera) => {
  if (!camera.focalLength35Mm || camera.focalLength35Mm === Math.round(camera.focalLength || 0)) {
    return '';
  }
  return `${camera.focalLength35Mm} mm`;
};

const aperture = (camera) => {
  return camera.aperture ? `ƒ/${camera.aperture}` : '';
};

const shutter = (camera) => {
  return camera.shutter ? `${camera.shutter} s` : '';
};

const iso = (camera) => {
  return camera.iso ? `ISO ${camera.iso}` : '';
};

// The settings, each as it is written, in the order they are read:
// "23 mm", "ƒ/2.8", "1/250 s", "ISO 200".
const settingsOf = (camera) => {
  if (!camera) {
    return [];
  }
  return [focalLength(camera), aperture(camera), shutter(camera), iso(camera)].filter(Boolean);
};

// When it was taken, as the camera's clock said, in this language's way:
// the day ('LL') or the day and time ('LLL'). The clock's own time, not
// moved to the reader's: it is the time where the photo was taken.
const takenOf = (camera, format = 'LL') => {
  const at = camera && camera.takenAt ? moment(camera.takenAt.slice(0, 19), 'YYYY-MM-DDTHH:mm:ss', true) : null;
  return at && at.isValid() ? at.format(format) : '';
};

// Whether there is anything to show.
const hasAny = (camera) => {
  return Boolean(camera) && Boolean(
    nameOf(camera) || camera.lens || settingsOf(camera).length > 0 ||
    typeof camera.flash === 'boolean' || takenOf(camera),
  );
};

export default {
  nameOf,
  focalLength,
  focalLength35,
  aperture,
  shutter,
  iso,
  settingsOf,
  takenOf,
  hasAny,
};
