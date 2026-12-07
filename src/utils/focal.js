// Where a picture's subject is (roadmap row 136), so that whatever cuts it
// to a shape of its own keeps the subject in view.
//
// A point is [x, y], each from -1 to 1, across and up, the middle being
// [0, 0]: Mastodon's focalPoint, as the server sends it in every size of a
// picture (`focalPoint`) and takes it back. It is placed with CSS
// object-position, as Mastodon's web app places it: (x + 1) / 2 of the way
// across, (1 - y) / 2 of the way down.

const MIDDLE = [0, 0];

const isPoint = (point) => {
  return Array.isArray(point) && point.length === 2 && point.every((value) => {
    return Number.isFinite(value) && value >= -1 && value <= 1;
  });
};

const isMiddle = (point) => {
  return !isPoint(point) || (point[0] === 0 && point[1] === 0);
};

// Two decimals, as the server keeps it.
const round = (value) => {
  return Math.round(value * 100) / 100;
};

const clamp = (value) => {
  return Math.min(Math.max(value, -1), 1);
};

// The point of a picture, from its sizes as the server sends them
// ({ large: { url, focalPoint }, … }); the middle when none says.
const pointOf = (urls) => {
  const sizes = urls ? Object.values(urls) : [];
  const found = sizes.find((size) => {
    return size && isPoint(size.focalPoint);
  });
  return found ? found.focalPoint : MIDDLE;
};

const percent = (share) => {
  return `${round(share * 100)}%`;
};

// The CSS object-position (or background-position) that keeps the point in
// view.
const position = (point) => {
  if (isMiddle(point)) {
    return '50% 50%';
  }
  const [x, y] = point;
  return `${percent((x + 1) / 2)} ${percent((1 - y) / 2)}`;
};

// The point where somebody tapped, from how far across and down the
// picture it was, each from 0 to 1.
const fromShare = (across, down) => {
  return [round(clamp(across * 2 - 1)), round(clamp(1 - down * 2))];
};

// The point as a share of the picture across and down, for drawing a mark
// on it.
const toShare = (point) => {
  const [x, y] = isPoint(point) ? point : MIDDLE;
  return [(x + 1) / 2, (1 - y) / 2];
};

// The point moved by a step, as arrow keys move it.
const nudge = (point, dx, dy) => {
  const [x, y] = isPoint(point) ? point : MIDDLE;
  return [round(clamp(x + dx)), round(clamp(y + dy))];
};

export default {
  MIDDLE,
  isPoint,
  isMiddle,
  pointOf,
  position,
  fromShare,
  toShare,
  nudge,
};
