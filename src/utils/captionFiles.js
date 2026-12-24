import postLanguage from './postLanguage';

// Caption files added to a video in the composer (roadmap row 231): .vtt
// or .srt files, made elsewhere, in a video editor or a captioning tool.
// The server checks them again, makes SRT into WebVTT and holds each to
// where the post goes (anahita-services' docs/videos.md, Captions).

// The largest kept where a post goes to no network that takes less.
const MAX_BYTES = 1024 * 1024;
// The largest Bluesky takes (app.bsky.embed.video's captions). A post is
// held to the smallest limit of the networks it goes to.
const BLUESKY_MAX_BYTES = 20000;

const EXTENSIONS = ['.vtt', '.srt'];

// What the file picker offers.
const ACCEPT = [...EXTENSIONS, 'text/vtt'].join(',');

// Whether a file is one, by its name: browsers rarely know a type for
// either.
const isCaptionFile = (file) => {
  const name = `${(file && file.name) || ''}`.toLowerCase();
  return EXTENSIONS.some((extension) => { return name.endsWith(extension); });
};

// The language a file's name says, as video editors and downloaders name
// them, "holden.fr.srt" or "holden.pt-BR.vtt", or `fallback`, the post's.
const languageOf = (file, fallback) => {
  const parts = `${(file && file.name) || ''}`.split('.');
  const tag = parts.length > 2 ? parts[parts.length - 2] : '';
  if (!/^[a-z]{2,3}([-_][a-z0-9]{2,8})?$/i.test(tag)) {
    return fallback;
  }
  // Only a language the menu offers: "one" in "season.one.vtt" is a
  // language's code too.
  const primary = postLanguage.primaryOf(tag);
  return postLanguage.CODES.includes(primary) ? primary : fallback;
};

// The largest a file may be, by whether the post goes to Bluesky.
const maxFor = (goesToBluesky) => {
  return goesToBluesky ? BLUESKY_MAX_BYTES : MAX_BYTES;
};

// "20 KB", "1 MB".
const sizeOf = (bytes) => {
  if (bytes >= 1024 * 1024) {
    return `${Math.round(bytes / (1024 * 1024))} MB`;
  }
  return `${Math.round(bytes / 1000)} KB`;
};

// Why the server refused a caption file, in words: its key and the
// largest a file may be, which a refusal for size says (`max_bytes`).
const refusalOf = (failure, i18n) => {
  const data = (failure && failure.response && failure.response.data) || {};
  const key = {
    captions_too_large: 'videos:captions.tooLarge',
    not_captions: 'videos:captions.notCaptions',
    too_many_captions: 'videos:captions.tooMany',
  }[data.error] || 'videos:captions.failed';
  return i18n.t(key, { size: sizeOf(Number(data.max_bytes) || MAX_BYTES) });
};

export default {
  MAX_BYTES,
  BLUESKY_MAX_BYTES,
  ACCEPT,
  isCaptionFile,
  languageOf,
  maxFor,
  sizeOf,
  refusalOf,
};
