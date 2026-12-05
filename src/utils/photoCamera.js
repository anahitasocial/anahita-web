// How a photo was taken, read from the original in this browser, for a
// photo that is drawn again before it is sent (utils/preparePhoto), which
// leaves its EXIF behind (roadmap row 192, the services' docs/photos.md,
// "Camera details"). Sent with it; the server reads a photo sent as it is
// for itself.
//
// These details and nothing else: the camera and lens, focal length and
// its 35 mm equivalent, aperture, shutter, ISO, flash and when. Never where it was taken, a
// serial number or the owner's name, which are not even read. The server
// holds what is sent to the same rules as what it reads itself, and shows
// and sends it only while the person shares it (Settings › Privacy).
//
// exifr is loaded only when a photo is drawn again, as for photoPosition.

// How much of a photo is read: its metadata is at the start.
const HEAD_BYTES = 256 * 1024;

// The tags read, as exifr names them, and nothing else: ExifTool's names,
// which are EXIF's but for FocalLengthIn35mmFormat, EXIF's
// FocalLengthIn35mmFilm.
const PICKED = [
  'Make', 'Model', 'LensModel', 'FocalLength', 'FocalLengthIn35mmFormat',
  'FNumber', 'ExposureTime', 'ISO', 'Flash', 'DateTimeOriginal', 'OffsetTimeOriginal',
];

const numberOf = (value) => {
  const number = Array.isArray(value) ? value[0] : value;
  return Number.isFinite(number) ? number : undefined;
};

const textOf = (value) => {
  return typeof value === 'string' && value.trim() ? value.trim() : undefined;
};

// What exifr read, as the server takes it (anahita-libs/camera, Tags), or
// null when it says nothing.
export const tagsOf = (read) => {
  if (!read) {
    return null;
  }
  const tags = {
    make: textOf(read.Make),
    model: textOf(read.Model),
    lens: textOf(read.LensModel),
    focal_length: numberOf(read.FocalLength),
    focal_length_35mm: numberOf(read.FocalLengthIn35mmFormat),
    f_number: numberOf(read.FNumber),
    exposure_time: numberOf(read.ExposureTime),
    iso: numberOf(read.ISO),
    flash: Number.isInteger(read.Flash) ? read.Flash : undefined,
    taken: textOf(read.DateTimeOriginal),
    offset: textOf(read.OffsetTimeOriginal),
  };
  Object.keys(tags).forEach((key) => {
    if (tags[key] === undefined) {
      delete tags[key];
    }
  });
  return Object.keys(tags).length > 0 ? tags : null;
};

// The tags of this file, as JSON to send, or '' when it has none or they
// cannot be read.
const read = async (file) => {
  if (!file || (!/^image\//.test(file.type || '') && !/\.hei[cf]$/i.test(file.name || ''))) {
    return '';
  }
  try {
    const exifr = await import('exifr');
    const parse = exifr.parse || (exifr.default && exifr.default.parse);
    // As written: dates as EXIF writes them, the flash as its number.
    const found = await parse(await file.slice(0, HEAD_BYTES).arrayBuffer(), {
      pick: PICKED,
      gps: false,
      reviveValues: false,
      translateValues: false,
    });
    const tags = tagsOf(found);
    return tags ? JSON.stringify(tags) : '';
  } catch (e) {
    return '';
  }
};

export default {
  read,
};
