import api from '../api';

// The language of posts and profiles that do not say it, as the server
// detects it (anahita-services docs/translation.md): asked of it together,
// so that the cards drawn at once are one request, and kept for the page.
// '' where it is not known.

// The most asked about in one request, as the server takes them.
const most = 50;

const known = new Map();
let waiting = new Map();
let timer = null;

const send = () => {
  timer = null;
  const batch = waiting;
  waiting = new Map();
  const ids = [...batch.keys()];
  for (let i = 0; i < ids.length; i += most) {
    const some = ids.slice(i, i + most);
    api.translations.detections(some).then(({ data }) => {
      const found = new Map((data || []).map((each) => {
        return [String(each.id), each.language];
      }));
      some.forEach((id) => { batch.get(id)(found.get(id) || ''); });
    }).catch(() => {
      some.forEach((id) => { batch.get(id)(''); });
    });
  }
};

// The language of a post or a profile: a promise of a language tag without
// a region, or ''.
export const detectedLanguage = (id) => {
  const key = String(id);
  if (!known.has(key)) {
    known.set(key, new Promise((resolve) => { waiting.set(key, resolve); }));
    if (!timer) {
      timer = setTimeout(send, 0);
    }
  }
  return known.get(key);
};

// For tests: forgets what was asked.
export const forget = () => {
  known.clear();
  waiting = new Map();
  clearTimeout(timer);
  timer = null;
};

export default detectedLanguage;
