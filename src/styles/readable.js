// Colours made readable (roadmap row 148), for somebody who asked their
// device for more contrast (`prefers-contrast: more`, Increase contrast on
// macOS and iOS; the user, 2026-12-12): a palette's primary and secondary,
// as the theme is made, lightened in dark mode or darkened in
// light mode, keeping their hue, until text in them reads at 4.5 to 1 on
// the page and on a card (WCAG 1.4.3). A colour that reads already is left
// as it is, and the palettes themselves (styles/palettes.js, a theme's own)
// are not changed.
//
// To go back to the palettes' colours as they are, set READABLE_COLOURS to
// false (the user, 2026-12-12: "with the option to revert them").
export const READABLE_COLOURS = true;

// Text's minimum, WCAG AA.
export const MIN_RATIO = 4.5;

const HEX = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;

const toRgb = (hex) => {
  let h = hex.slice(1);
  if (h.length === 3) {
    h = h.split('').map((c) => { return c + c; }).join('');
  }
  return [0, 2, 4].map((i) => { return parseInt(h.slice(i, i + 2), 16) / 255; });
};

const toHex = (rgb) => {
  return `#${rgb.map((v) => {
    return Math.round(Math.min(1, Math.max(0, v)) * 255).toString(16).padStart(2, '0');
  }).join('')}`.toUpperCase();
};

const luminance = (hex) => {
  const [r, g, b] = toRgb(hex).map((v) => {
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return (0.2126 * r) + (0.7152 * g) + (0.0722 * b);
};

// How two colours read against each other, from 1 to 21.
export const contrast = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => { return y - x; });
  return (hi + 0.05) / (lo + 0.05);
};

const toHsl = (hex) => {
  const [r, g, b] = toRgb(hex);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) {
    return [0, 0, l];
  }
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h;
  if (max === r) {
    h = ((g - b) / d) + (g < b ? 6 : 0);
  } else if (max === g) {
    h = ((b - r) / d) + 2;
  } else {
    h = ((r - g) / d) + 4;
  }
  return [h / 6, s, l];
};

const fromHsl = ([h, s, l]) => {
  if (s === 0) {
    return toHex([l, l, l]);
  }
  const q = l < 0.5 ? l * (1 + s) : (l + s) - (l * s);
  const p = (2 * l) - q;
  const channel = (t) => {
    let u = t;
    if (u < 0) u += 1;
    if (u > 1) u -= 1;
    if (u < 1 / 6) return p + ((q - p) * 6 * u);
    if (u < 1 / 2) return q;
    if (u < 2 / 3) return p + ((q - p) * ((2 / 3) - u) * 6);
    return p;
  };
  return toHex([channel(h + (1 / 3)), channel(h), channel(h - (1 / 3))]);
};

// One colour, readable on every one of `grounds`: lighter for a dark mode,
// darker for a light one, a step of lightness at a time, its hue and
// saturation kept. Anything that is not a hex colour is left alone.
export const readable = (colour, grounds, dark) => {
  if (typeof colour !== 'string' || !HEX.test(colour)) {
    return colour;
  }
  const reads = (c) => {
    return grounds.every((ground) => { return contrast(c, ground) >= MIN_RATIO; });
  };
  if (reads(colour)) {
    return colour;
  }
  const [h, s, l] = toHsl(colour);
  for (let step = 1; step <= 100; step += 1) {
    const lightness = dark ? l + ((1 - l) * step) / 100 : l - (l * step) / 100;
    const tried = fromHsl([h, s, lightness]);
    if (reads(tried)) {
      return tried;
    }
  }
  return dark ? '#FFFFFF' : '#000000';
};

// A palette's primary and secondary, each as `{ main }` or a colour,
// readable on its page and its cards.
export const readablePalette = (palette, grounds, dark) => {
  if (!READABLE_COLOURS || !palette) {
    return palette;
  }
  const out = { ...palette };
  ['primary', 'secondary'].forEach((key) => {
    const each = palette[key];
    if (each && typeof each === 'object' && each.main) {
      out[key] = { ...each, main: readable(each.main, grounds, dark) };
    }
  });
  return out;
};
