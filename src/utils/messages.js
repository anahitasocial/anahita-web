import moment from 'moment';

import i18n from '../languages';
import federation from './federation';
import vanish from './vanish';

// What the Messages pages work out from a chat and its messages (roadmap
// row 123). Plain functions, tested in __tests__/messages.test.js.

// A run of messages by one person breaks after this long a pause.
const RUN_GAP_MINUTES = 5;

// The most names a chat with no name of its own is called by.
const NAMES_SHOWN = 3;

// The people in a chat besides the viewer: those in it and those asked,
// never those asking to join by its link, who are not in it yet.
const peopleOf = (chat) => {
  return ((chat && chat.followers) || []).filter((follower) => {
    return follower.state === 'accepted' || follower.state === 'request';
  });
};

// Those who can be mentioned in a chat: in it, not asked, nor the viewer
// (message-service tells only them).
const mentionableOf = (chat, viewerId) => {
  return ((chat && chat.followers) || []).filter((follower) => {
    return follower.state === 'accepted' && follower.id !== viewerId && follower.alias;
  });
};

// Whether somebody in a chat is on another server.
const isFromElsewhere = (person) => {
  return federation.isRemote(person);
};

const isPerson = (node) => {
  return Boolean(node && typeof node.type === 'string' && node.type.includes('person'));
};

// Whether somebody is on Bluesky: written to through the viewer's own
// Bluesky account, in a chat of two (anahita-services docs/messages.md,
// "Bluesky").
const isOnBluesky = (node) => {
  return isPerson(node) && federation.isRemote(node) && !federation.fromFediverse(node);
};

// Whether a chat can be begun with somebody: a person here, or on a
// server of the fediverse; with `alone`, a chat of two with them only,
// somebody on Bluesky too. Never a group.
const isWritable = (node, { alone = false } = {}) => {
  if (!isPerson(node)) {
    return false;
  }
  if (!federation.isRemote(node) || federation.fromFediverse(node)) {
    return true;
  }
  return alone && isOnBluesky(node);
};

// Whether a chat is a chat on Bluesky: written in as the viewer's own
// Bluesky account; what Bluesky's app manages, its people and its name, is
// not done here, and a message is removed, never deleted.
const isBlueskyChat = (chat) => {
  return Boolean(chat && chat.network === 'atproto');
};

// Whether somebody's messages are drawn quieter: on another server that
// does not say it keeps messages encrypted, as this one does (`sealed`,
// from its NodeInfo, read by the server).
const isQuieter = (person) => {
  return isFromElsewhere(person) && !(person && person.sealed);
};

// Where a chat reaches beyond this server, by where its people are: the
// fediverse, with people on other ActivityPub servers, other Anahita
// servers among them; Bluesky, with people there; both; or neither, for
// a chat that stays here (2026-12-26).
const networksOf = (chat) => {
  const elsewhere = peopleOf(chat).filter(isFromElsewhere);
  return {
    fediverse: elsewhere.some((person) => { return federation.fromFediverse(person); }),
    bluesky: elsewhere.some((person) => { return !federation.fromFediverse(person); }),
  };
};

// Those asking to join by its invite link, which only its admins are sent.
const askingOf = (chat) => {
  return ((chat && chat.followers) || []).filter((follower) => {
    return follower.state === 'asking';
  });
};

const fullName = (person) => {
  return ((person && (person.name || person.alias)) || '').trim();
};

// The first word of a name, as a chat of several calls people.
const firstName = (person) => {
  return fullName(person).split(/\s+/)[0] || '';
};

// What a chat is called: its own name, the other person's in a chat of two,
// or the first few people's.
const titleOf = (chat) => {
  if (chat && chat.name) {
    return chat.name;
  }
  const people = peopleOf(chat);
  if (people.length === 0) {
    return i18n.t('messages:onlyYou');
  }
  if (people.length === 1) {
    return fullName(people[0]);
  }
  const names = people.slice(0, NAMES_SHOWN).map(firstName);
  const more = people.length - names.length;
  return more > 0 ?
    i18n.t('messages:namesAndMore', { names: names.join(', '), count: more }) :
    names.join(', ');
};

// The other person in a chat of two.
const otherOf = (chat) => {
  if (!chat || !chat.direct) {
    return null;
  }
  return peopleOf(chat)[0] || null;
};

// Who added the viewer to a chat of several: its admin, when it has one,
// for only admins add people; null when there are several, and who it was
// is not known.
const adderOf = (chat) => {
  const admins = peopleOf(chat).filter((person) => {
    return person.role === 'admin' && person.state === 'accepted';
  });
  return admins.length === 1 ? admins[0] : null;
};

const isAdmin = (chat) => {
  return Boolean(chat && chat.role === 'admin' && chat.state === 'accepted');
};

// Who wrote a message, from the chat's followers or the viewer.
const authorOf = (chat, message, viewer) => {
  if (viewer && message.authorId === viewer.id) {
    return viewer;
  }
  return ((chat && chat.followers) || []).find((follower) => {
    return follower.id === message.authorId;
  }) || null;
};

// A notice, in words: who did it and what.
const noticeText = (chat, message, viewer) => {
  const mine = Boolean(viewer && message.authorId === viewer.id);
  const name = mine ? '' : firstName(authorOf(chat, message, viewer));
  const who = mine ? 'you' : 'them';
  switch (message.notice) {
    case 'group_asked':
      return i18n.t(`messages:notice.asked.${who}.${message.keep ? 'kept' : 'deleted'}`, { name });
    case 'group_stopped':
      return i18n.t(`messages:notice.stopped.${who}`, { name });
    case 'vanish':
      if (!message.vanishAfter) {
        return i18n.t(`messages:notice.vanish.${who}.off`, { name });
      }
      return i18n.t(`messages:notice.vanish.${who}.on`, { name, after: vanish.said(message.vanishAfter) });
    default:
      return '';
  }
};

// How many photos a message has, in words, or '' for none: a message
// sends them as a list, a quote of one as a count (roadmap row 250).
const photosSaid = (message) => {
  const photos = message && message.photos;
  const count = Array.isArray(photos) ? photos.length : Number(photos) || 0;
  return count > 0 ? i18n.t('messages:photos', { count }) : '';
};

// "Voice note", for a message that is one, in the list of chats and in a
// quote of it (roadmap row 256); "" for one that is not.
const voiceSaid = (message) => {
  return message && message.voiceNote ? i18n.t('messages:voiceNote') : '';
};

// One line for a chat's newest message, as the list shows it.
const previewOf = (chat, viewer) => {
  const message = chat && chat.lastMessage;
  if (!message) {
    return '';
  }
  if (message.notice) {
    return noticeText(chat, message, viewer);
  }
  const words = (message.text || '').replace(/\s+/g, ' ').trim();
  const said = words || photosSaid(message) || voiceSaid(message) || i18n.t('messages:sharedAPost');
  const mine = Boolean(viewer && message.authorId === viewer.id);
  if (mine) {
    return i18n.t('messages:youSaid', { words: said });
  }
  // In a chat of more than two, whose it is.
  if (!chat.direct) {
    const name = firstName(authorOf(chat, message, viewer));
    if (name) {
      return i18n.t('messages:theySaid', { name, words: said });
    }
  }
  return said;
};

// When a chat last moved, as its row shows it: the time today, the day this
// week, the date otherwise.
const shortWhen = (value, now = moment()) => {
  const when = moment(value);
  if (!when.isValid()) {
    return '';
  }
  if (when.isSame(now, 'day')) {
    return when.format('LT');
  }
  if (now.diff(when, 'days') < 7) {
    return when.format('ddd');
  }
  if (when.isSame(now, 'year')) {
    return when.format('MMM D');
  }
  return when.format('ll');
};

// The line between days in a chat.
const dayLabel = (value, now = moment()) => {
  const when = moment(value);
  if (when.isSame(now, 'day')) {
    return i18n.t('messages:today');
  }
  if (when.isSame(moment(now).subtract(1, 'day'), 'day')) {
    return i18n.t('messages:yesterday');
  }
  if (when.isSame(now, 'year')) {
    return when.format('dddd, MMMM D');
  }
  return when.format('LL');
};

// A chat's messages, newest first as the server sends them, laid out
// newest first too, for a column drawn from the bottom up: each message
// with whether it begins and ends a run of one person's, and a line for
// each day before its first message. Given the newest message the viewer
// had read (`readId`), a line goes before the first one since from somebody
// else, as Signal draws it: theirs alone, never told to anybody. There is
// no line when nothing older is there above it.
const firstNewOf = (messages, readId, viewerId) => {
  if (readId === null || readId === undefined) {
    return 0;
  }
  for (let i = messages.length - 1; i > 0; i -= 1) {
    const one = messages[i];
    if (one.id > readId && !one.notice && one.authorId !== viewerId) {
      return i < messages.length - 1 ? one.id : 0;
    }
  }
  const newest = messages[0];
  if (messages.length > 1 && newest.id > readId && !newest.notice && newest.authorId !== viewerId) {
    return newest.id;
  }
  return 0;
};

const layOut = (messages = [], { readId = null, viewerId = null } = {}) => {
  const items = [];
  const firstNew = firstNewOf(messages, readId, viewerId);
  messages.forEach((message, index) => {
    const older = messages[index + 1] || null;
    const newer = messages[index - 1] || null;
    const at = moment(message.createdAt);
    const sameRun = (other) => {
      return Boolean(other) &&
        !other.notice && !message.notice &&
        other.authorId === message.authorId &&
        moment(other.createdAt).isSame(at, 'day') &&
        Math.abs(moment(other.createdAt).diff(at, 'minutes')) < RUN_GAP_MINUTES;
    };
    items.push({
      kind: message.notice ? 'notice' : 'message',
      key: `m-${message.id}`,
      message,
      first: !sameRun(older) || message.id === firstNew,
      last: !sameRun(newer) || (Boolean(newer) && newer.id === firstNew),
    });
    if (message.id === firstNew) {
      items.push({ kind: 'new', key: 'new' });
    }
    if (!older || !moment(older.createdAt).isSame(at, 'day')) {
      items.push({ kind: 'day', key: `d-${at.format('YYYY-MM-DD')}`, date: message.createdAt });
    }
  });
  return items;
};

// Words and links, for a message's text: each part either plain or a link.
// Only http and https addresses are links; nothing is fetched for them.
const LINK = /\bhttps?:\/\/[^\s<]+[^\s<.,:;"')\]!?]/gi;

const escaped = (words) => { return words.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); };

// Words, with `@alias` wherever it mentions that person, as message-service
// reads a mention (anahita-libs ParseMentions): after a space or at the
// start, and not followed by more of a name or a server.
const mentionParts = (text, alias) => {
  if (!alias) {
    return [{ text }];
  }
  const named = new RegExp(`(^|\\s)(@${escaped(alias)})(?![\\w@.-]*[\\w-])`, 'gi');
  const parts = [];
  let from = 0;
  text.replace(named, (whole, space, mention, at) => {
    const start = at + space.length;
    if (start > from) {
      parts.push({ text: text.slice(from, start) });
    }
    parts.push({ text: mention, mention: true });
    from = start + mention.length;
    return whole;
  });
  if (from < text.length) {
    parts.push({ text: text.slice(from) });
  }
  return parts;
};

// A message's words in parts: links, and where it mentions `alias`, the
// viewer, marked.
const linkParts = (text = '', alias = '') => {
  const parts = [];
  let from = 0;
  text.replace(LINK, (href, at) => {
    if (at > from) {
      parts.push(...mentionParts(text.slice(from, at), alias));
    }
    parts.push({ text: href, href });
    from = at + href.length;
    return href;
  });
  if (from < text.length) {
    parts.push(...mentionParts(text.slice(from), alias));
  }
  return parts;
};

// Merges a fresh first page into what is held: new messages added, those
// deleted since taken out, older pages kept.
const merge = (held = [], fresh = []) => {
  if (fresh.length === 0) {
    return held;
  }
  const oldestFresh = fresh[fresh.length - 1].id;
  const older = held.filter((message) => {
    return message.id < oldestFresh;
  });
  return [...fresh, ...older];
};

// A chat not begun yet, with people chosen and nothing written: drawn as a
// chat is, and made when its first message is sent.
const draftOf = (people = []) => {
  return {
    id: 0,
    direct: people.length === 1,
    name: '',
    followers: people.map((person) => {
      return {
        id: person.id,
        type: person.type,
        name: person.name,
        alias: person.alias,
        avatarUrls: person.avatarUrls,
        role: 'follower',
        state: 'accepted',
      };
    }),
  };
};

// Whether a refusal is for a session signed in before messages were
// offered, whose token lacks their scopes: signing in again mends it.
const isMissingScope = (error) => {
  const response = error && error.response;
  return Boolean(response && response.status === 403 && response.data &&
    response.data.error === 'insufficient_scope');
};

// The height of the bar at the top of the list and of a chat, its line
// under it included, so that the two meet as one bar across the card: a
// chat's 48-pixel picture with 12 pixels above and below.
const HEADER_HEIGHT = 73;

// A chat has ten people at most, the viewer among them (message-service).
const MOST = 10;

// Sent on the window when the count on the messages button rises, so that
// an open chat asks for its newest at once (Button.jsx, Chat.jsx).
const ARRIVED_EVENT = 'anahita-messages-arrived';

export default {
  ARRIVED_EVENT,
  HEADER_HEIGHT,
  MOST,
  RUN_GAP_MINUTES,
  draftOf,
  isMissingScope,
  adderOf,
  peopleOf,
  isFromElsewhere,
  isWritable,
  isOnBluesky,
  isBlueskyChat,
  isQuieter,
  networksOf,
  mentionableOf,
  askingOf,
  titleOf,
  otherOf,
  isAdmin,
  authorOf,
  noticeText,
  previewOf,
  photosSaid,
  voiceSaid,
  shortWhen,
  dayLabel,
  layOut,
  linkParts,
  merge,
};
