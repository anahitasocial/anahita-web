// Vanishing messages (roadmap row 132): a chat's timer, in seconds, and the
// messages past their time, which are shown to nobody from then, whether or
// not the server has deleted them yet.

import i18n from '../languages';

// Off, a day, a week and four weeks, as message-service takes them, each
// with the key of its words.
const CHOICES = [0, 86400, 604800, 2419200];
const WORDS = {
  0: 'off', 86400: 'day', 604800: 'week', 2419200: 'weeks',
};

// A timer in words: "1 week", or "Off".
const said = (seconds) => {
  return i18n.t(`messages:vanish.${WORDS[seconds] || 'off'}`);
};

// Whether the viewer may set a chat's timer: either of two in a chat of
// two, an admin in a larger one, in it either way; never on Bluesky.
const mayTime = (chat) => {
  if (!chat || !(chat.id > 0) || chat.network === 'atproto' || chat.state !== 'accepted') {
    return false;
  }
  return Boolean(chat.direct) || chat.role === 'admin';
};

// Whether a message's time has come by now.
const isGone = (message, now = Date.now()) => {
  if (!message || !message.vanishAt) {
    return false;
  }
  const at = new Date(message.vanishAt).getTime();
  return !Number.isNaN(at) && at <= now;
};

// The messages still to be shown.
const shown = (list = [], now = Date.now()) => {
  return list.filter((message) => { return !isGone(message, now); });
};

// When the next of these goes, in milliseconds from now; null when none
// will.
const nextIn = (list = [], now = Date.now()) => {
  let next = null;
  list.forEach((message) => {
    if (!message || !message.vanishAt) {
      return;
    }
    const at = new Date(message.vanishAt).getTime();
    if (!Number.isNaN(at) && at > now && (next === null || at - now < next)) {
      next = at - now;
    }
  });
  return next;
};

export default {
  CHOICES,
  said,
  mayTime,
  isGone,
  shown,
  nextIn,
};
