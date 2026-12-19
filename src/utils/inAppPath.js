// Whether an address is a page of the app itself, to be gone to by its own
// router, without loading the app again: what plays, a draft, a scroll go on
// (the user, 2026-12-19). It is the path to go to, or null for an address
// that must be loaded as a page of its own: another site's, an email or a
// phone number, and what this site's own server answers in place of the
// app (web-shell): a feed's RSS, its link cards and pictures (`/_shell/`),
// `/.well-known/`, and a file, whose last part has an extension.
const SERVED = [
  /\.rss$/i,
  /^\/_shell(\/|$)/,
  /^\/\.well-known\//,
  /\/[^/]*\.[a-z0-9]{2,5}$/i,
];

const inAppPath = (href, origin = window.location.origin) => {
  if (typeof href !== 'string' || href === '') {
    return null;
  }
  // A path of this site, or an address of it written in full; never one that
  // begins with two slashes, which is another site's.
  const isPath = href.startsWith('/') && !href.startsWith('//');
  if (!isPath && !/^https?:\/\//i.test(href)) {
    return null;
  }
  let address;
  try {
    address = new URL(href, origin);
  } catch (e) {
    return null;
  }
  if (address.origin !== new URL(origin).origin) {
    return null;
  }
  if (SERVED.some((pattern) => { return pattern.test(address.pathname); })) {
    return null;
  }
  return `${address.pathname}${address.search}${address.hash}`;
};

export default inAppPath;
