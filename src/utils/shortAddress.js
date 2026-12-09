// How long a bare address in a post is drawn, at most, before "…".
export const SHORT = 30;

// A bare address in a post, written as itself, drawn short (the user,
// 2026-12-08): its host and the start of its path, without "https://" and
// "www.", cut to SHORT letters and "…", as Mastodon and Bluesky draw them.
// The link still goes to the whole address. A link with words of its own,
// or an address short enough, is drawn as it was written: null.
const shortAddress = (words = '', href = '') => {
  const written = String(words || '').trim();
  if (!written || !/^(https?:\/\/|www\.)/i.test(written)) {
    return null;
  }
  // Only an address that reads as where it leads: "[my blog](…)" keeps its
  // words.
  const bare = (address) => {
    return String(address || '').replace(/^https?:\/\//i, '').replace(/^www\./i, '').replace(/\/$/, '');
  };
  if (bare(written) !== bare(href)) {
    return null;
  }
  const shown = bare(written);
  if (shown.length <= SHORT) {
    return shown === written ? null : shown;
  }
  return `${shown.slice(0, SHORT - 1)}…`;
};

export default shortAddress;
