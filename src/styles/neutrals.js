// The page's own colours, before a theme's: the page and the paper on it,
// in light mode and in dark (styles/index.js). A theme may give others
// under its palette's background (docs/customising.md).
//
// The dark page is a profile's link card's ground too (roadmap row 172 of
// anahita-web): the build reads it, or the theme's, into index.html
// (vite.config.mjs), and web-shell draws the card on it.
const NEUTRALS = {
  light: { default: '#fafafa', paper: '#fff' },
  dark: { default: '#303030', paper: '#424242' },
};

export default NEUTRALS;
