// Who New message suggests (roadmap row 123), as an app for messages
// does: the people the viewer has chatted with lately, newest first; then
// those they follow who follow them back; then their followers; then the
// rest they follow. Each once, in the first place they come, and nobody
// left out. Plain functions, tested in __tests__/suggested.test.js.

const idOf = (person) => { return person && person.id; };

// The suggestions, in order: `recent` from the viewer's chats, `followers`
// and `following` from their lists; `without` the ids not to suggest, as
// the people in a chat already.
const order = ({
  recent = [], followers = [], following = [], without = [],
}) => {
  const follows = new Set(following.map(idOf));
  const followed = new Set(followers.map(idOf));
  const mutual = following.filter((person) => { return followed.has(person.id); });
  const others = followers.filter((person) => { return !follows.has(person.id); });
  const rest = following.filter((person) => { return !followed.has(person.id); });

  const seen = new Set(without);
  const list = [];
  [recent, mutual, others, rest].forEach((group) => {
    group.forEach((person) => {
      if (person && person.id && !seen.has(person.id)) {
        seen.add(person.id);
        list.push(person);
      }
    });
  });
  return list;
};

// The people of the viewer's chats of two, newest first: each chat's
// other person.
const recentOf = (chats = [], viewerId = 0) => {
  return chats.filter((chat) => { return chat.direct; }).flatMap((chat) => {
    return (chat.followers || []).filter((person) => { return person.id !== viewerId; });
  });
};

// Whether somebody matches what was typed: in their name or their handle,
// letters alike whatever their case and accents, and without the @ typed
// before a handle.
const fold = (s) => {
  return (s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
};

const matches = (person, typed) => {
  const words = fold(typed).trim().replace(/^@/, '');
  if (!words) {
    return true;
  }
  return fold(person.name).includes(words) || fold(person.alias).includes(words);
};

export default {
  order,
  recentOf,
  matches,
};
