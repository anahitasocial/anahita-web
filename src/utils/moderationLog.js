import i18n from '../languages';
import node from './node';

// What an entry of the moderation log says (roadmap row 232): who did what
// to what, in one sentence, and what else was kept, on a line under it.
//
// An entry is as GET /moderation-log sends it: { action, kind, actor,
// target: { type, id, name, node }, subject, details, createdAt }.

// The kinds of action, in the order the filter offers them.
const KINDS = ['profiles', 'posts', 'reports', 'signups', 'servers', 'server'];

// The posts' actions say "a post" in the sentence, and its words under it:
// a post's opening words are too long to read inside a sentence.
const POST_ACTIONS = ['post-deleted', 'warning-set', 'warning-removed'];

// As much of a post's words as the line under a sentence shows.
const WORDS_SHOWN = 80;

const cut = (words) => {
  const letters = Array.from(words.trim());
  if (letters.length <= WORDS_SHOWN) {
    return letters.join('');
  }
  return `${letters.slice(0, WORDS_SHOWN - 1).join('').trim()}…`;
};

// The sentence's key under moderationLog:actions. Two say which way a
// switch went.
const sentenceKey = (entry) => {
  const details = entry.details || {};
  switch (entry.action) {
    case 'allow-only-changed':
      return details.only ? 'allow-only-on' : 'allow-only-off';
    case 'signing-key-changed':
      return details.active ? 'signing-key-on' : 'signing-key-off';
    default:
      return entry.action;
  }
};

// The sentence's key, or the one for an action this app does not know yet.
const i18nKey = (entry) => {
  const key = `moderationLog:actions.${sentenceKey(entry)}`;
  return i18n.exists(key) ? key : 'moderationLog:actions.other';
};

// Who did it: their name, or the server's, or somebody whose profile is
// gone.
const actorName = (entry) => {
  if (!entry.actorId) {
    return i18n.t('moderationLog:theServer');
  }
  return entry.actor ? node.getActorName(entry.actor) : i18n.t('moderationLog:somebody');
};

// Who it was about: their name, while their profile is there.
const subjectName = (entry) => {
  return entry.subject ? node.getActorName(entry.subject) : i18n.t('moderationLog:somebody');
};

// What it was done to, by its name from then.
const targetName = (entry) => {
  const target = entry.target || {};
  return target.name || i18n.t('moderationLog:unnamed');
};

// Where what it was done to is, while it is there; '' when it is gone, or
// is nowhere to go. A report's case is kept, and opens in Reports.
const targetPath = (entry) => {
  const target = entry.target || {};
  if (target.type === 'case' && target.id) {
    return `/admin/reports/${target.id}`;
  }
  return target.node ? node.getURL(target.node) : '';
};

// Where the person it was about is, while their profile is there.
const subjectPath = (entry) => {
  return entry.subject ? node.getURL(entry.subject) : '';
};

// What else was kept, each in a few words: a post's words, a reason, a
// decision, a note, counts.
const detailParts = (entry) => {
  const details = entry.details || {};
  const parts = [];
  const say = (key, options) => {
    parts.push(i18n.t(`moderationLog:details.${key}`, options));
  };

  if (POST_ACTIONS.includes(entry.action) && entry.target && entry.target.name) {
    say('quoted', { words: cut(entry.target.name.replace(/…$/, '')) });
  }
  if (details.warning) {
    parts.push(i18n.t(`warnings:kinds.${details.warning}`, { defaultValue: details.warning }));
  }
  if (details.to) {
    say('to', {
      type: i18n.t(`people:person.usertypeOptions.${details.to}`, { defaultValue: details.to }),
    });
  }
  if (details.admin) {
    say('admin', { handle: details.admin });
  }
  if (typeof details.rules === 'number') {
    say('rules', { count: details.rules });
  }
  if (details.status && entry.action === 'case-decided') {
    parts.push(i18n.t(`abuseReports:statuses.${details.status}`, { defaultValue: details.status }));
    if (details.status === 'actioned' && details.decision && details.decision !== 'none') {
      parts.push(i18n.t(`abuseReports:actions.${details.decision}`, { defaultValue: details.decision }));
    }
  }
  if (details.status && entry.action === 'case-reopened') {
    say('undid', {
      status: i18n.t(`abuseReports:statuses.${details.status}`, { defaultValue: details.status }),
    });
  }
  // An appeal answered: what it was of, the decision and its name.
  if (details.decision && ['appeal-accepted', 'appeal-rejected'].includes(entry.action)) {
    const key = `moderationLog:details.appealOf.${details.decision}`;
    if (i18n.exists(key)) {
      parts.push(i18n.t(key, { name: (entry.target && entry.target.name) || '' }));
    }
  }
  if (details.action && entry.kind === 'signups') {
    parts.push(i18n.t(`signupRules:actions.${details.action}`, { defaultValue: details.action }));
  }
  if (details.until) {
    parts.push(i18n.t('signupRules:until', {
      date: new Date(details.until).toLocaleDateString(i18n.language),
    }));
  }
  if (entry.action === 'servers-imported') {
    say('imported', { refused: details.refused || 0, limited: details.limited || 0 });
  }
  if (entry.action === 'made-public-registered') {
    say('madeRegistered', {
      count: (details.people || 0) + (details.groups || 0) + (details.posts || 0),
    });
  }
  if (details.reason) {
    parts.push(details.reason);
  }
  if (details.note) {
    parts.push(details.note);
  }
  return parts;
};

// When, as the reader writes dates and times.
const when = (entry) => {
  const date = new Date(entry.createdAt);
  return Number.isNaN(date.getTime()) ? '' : date.toLocaleString(i18n.language, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
};

export default {
  KINDS,
  i18nKey,
  actorName,
  subjectName,
  targetName,
  targetPath,
  subjectPath,
  detailParts,
  when,
};
