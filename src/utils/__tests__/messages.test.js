import moment from 'moment';

import messages from '../messages';

const worf = {
  id: 2, name: 'Worf', state: 'accepted', role: 'follower',
};
const dax = {
  id: 3, name: 'Jadzia Dax', state: 'accepted', role: 'admin',
};
const kira = {
  id: 4, name: 'Kira', state: 'request', role: 'follower',
};
const odo = {
  id: 5, name: 'Odo', state: 'asking', role: 'follower',
};
const viewer = { id: 1, name: 'Benjamin' };

describe('a chat', () => {
  it('is called by its name, or by the people in it', () => {
    expect(messages.titleOf({ name: 'Ops', followers: [worf] })).toBe('Ops');
    expect(messages.titleOf({ followers: [worf, dax] })).toBe('Worf, Jadzia');
  });

  it('knows who added the viewer only when it has one admin', () => {
    expect(messages.adderOf({ followers: [worf, dax, kira] })).toBe(dax);
    const sisko = { ...worf, id: 6, role: 'admin' };
    expect(messages.adderOf({ followers: [worf, dax, sisko] })).toBeNull();
    expect(messages.adderOf({ followers: [worf, { ...dax, state: 'request' }] })).toBeNull();
  });

  it('counts those asked, never those asking', () => {
    const ids = messages.peopleOf({ followers: [worf, kira, odo] }).map((p) => { return p.id; });
    expect(ids).toEqual([2, 4]);
    expect(messages.askingOf({ followers: [worf, odo] }).map((p) => { return p.id; })).toEqual([5]);
  });

  it('names a few, then how many more', () => {
    const many = [worf, dax, kira, { id: 6, name: 'Quark', state: 'accepted' }, { id: 7, name: 'Rom', state: 'accepted' }];
    expect(messages.titleOf({ followers: many })).toContain('2');
    expect(messages.titleOf({ followers: many })).toContain('Worf, Jadzia, Kira');
  });

  it('says whose its newest message is', () => {
    const chat = { direct: false, followers: [worf, dax], lastMessage: { authorId: 2, text: 'Today is a good day' } };
    expect(messages.previewOf(chat, viewer)).toContain('Worf');
    const mine = { ...chat, lastMessage: { authorId: 1, text: 'Agreed' } };
    expect(messages.previewOf(mine, viewer)).toContain('Agreed');
    expect(messages.previewOf(mine, viewer)).not.toBe('Agreed');
  });

  it('says how many photos its newest message has, where it has no words', () => {
    const chat = { direct: true, followers: [worf], lastMessage: { authorId: 2, text: '', photos: [{ id: 1 }, { id: 2 }] } };
    expect(messages.previewOf(chat, viewer)).toBe('2 photos');
    expect(messages.photosSaid({ photos: 1 })).toBe('A photo');
    expect(messages.photosSaid({ text: 'Qapla’' })).toBe('');
  });

  it('says its newest message is a voice note', () => {
    const chat = { direct: true, followers: [worf], lastMessage: { authorId: 2, text: '', voiceNote: { id: 3 } } };
    expect(messages.previewOf(chat, viewer)).toBe('Voice note');
    expect(messages.voiceSaid({ voiceNote: true })).toBe('Voice note');
    expect(messages.voiceSaid({ text: 'Qapla’' })).toBe('');
  });

  it('says where it reaches beyond this server, by where its people are', () => {
    const naomi = {
      id: 8, name: 'Naomi Nagata', state: 'accepted', type: 'node.actor.activitypub-service.person.v1',
    };
    const amos = {
      id: 9, name: 'Amos Burton', state: 'accepted', type: 'node.actor.atproto-service.person.v1',
    };
    const none = { fediverse: false, bluesky: false };
    expect(messages.networksOf({ followers: [worf, dax] })).toEqual(none);
    expect(messages.networksOf({ followers: [worf, naomi] })).toEqual({ ...none, fediverse: true });
    expect(messages.networksOf({ followers: [amos] })).toEqual({ ...none, bluesky: true });
    const both = messages.networksOf({ followers: [naomi, amos] });
    expect(both).toEqual({ fediverse: true, bluesky: true });
    // Somebody only asking to join is not in it yet.
    expect(messages.networksOf({ followers: [{ ...naomi, state: 'asking' }] })).toEqual(none);
  });

  it('draws quieter only the people of a server that does not keep messages encrypted', () => {
    const type = 'node.actor.activitypub-service.person.v1';
    expect(messages.isQuieter({ id: 8, type })).toBe(true);
    expect(messages.isQuieter({ id: 8, type, sealed: true })).toBe(false);
    expect(messages.isQuieter(worf)).toBe(false);
  });

  it('begins chats with people here and on the fediverse, and with Bluesky alone, never groups', () => {
    const bluesky = { id: 9, type: 'node.actor.atproto-service.person.v1' };
    expect(messages.isWritable({ id: 7, type: 'node.actor.person-service.person.v1' })).toBe(true);
    expect(messages.isWritable({ id: 8, type: 'node.actor.activitypub-service.person.v1' })).toBe(true);
    expect(messages.isWritable(bluesky)).toBe(false);
    expect(messages.isWritable(bluesky, { alone: true })).toBe(true);
    expect(messages.isOnBluesky(bluesky)).toBe(true);
    expect(messages.isOnBluesky({ id: 8, type: 'node.actor.activitypub-service.person.v1' })).toBe(false);
    expect(messages.isWritable({ id: 10, type: 'node.actor.group-service.group.v1' }, { alone: true })).toBe(false);
    expect(messages.isWritable(null)).toBe(false);
  });

  it('knows a chat on Bluesky by its network', () => {
    expect(messages.isBlueskyChat({ id: 1, network: 'atproto' })).toBe(true);
    expect(messages.isBlueskyChat({ id: 2, network: 'activitypub' })).toBe(false);
    expect(messages.isBlueskyChat(null)).toBe(false);
  });

  it('says a post was shared when there are no words', () => {
    const chat = { direct: true, followers: [worf], lastMessage: { authorId: 2, text: '', post: { id: 9 } } };
    expect(messages.previewOf(chat, viewer)).not.toBe('');
  });
});

describe('laying out messages', () => {
  const at = (minutes) => { return moment('2026-12-20T10:00:00Z').add(minutes, 'minutes').toISOString(); };

  it('joins one person’s messages close together into a run', () => {
    const list = [
      { id: 4, authorId: 2, createdAt: at(3) },
      { id: 3, authorId: 2, createdAt: at(2) },
      { id: 2, authorId: 2, createdAt: at(1) },
      { id: 1, authorId: 1, createdAt: at(0) },
    ];
    const items = messages.layOut(list).filter((item) => { return item.kind === 'message'; });
    expect(items.map((item) => { return [item.message.id, item.first, item.last]; })).toEqual([
      [4, false, true],
      [3, false, false],
      [2, true, false],
      [1, true, true],
    ]);
  });

  it('breaks a run after a pause and puts a line before each day', () => {
    const list = [
      { id: 3, authorId: 2, createdAt: at(60 * 24) },
      { id: 2, authorId: 2, createdAt: at(10) },
      { id: 1, authorId: 2, createdAt: at(0) },
    ];
    const items = messages.layOut(list);
    expect(items.filter((item) => { return item.kind === 'day'; })).toHaveLength(2);
    const two = items.find((item) => { return item.key === 'm-2'; });
    expect(two.first).toBe(true);
  });

  it('keeps a notice out of runs', () => {
    const list = [
      {
        id: 2, authorId: 2, createdAt: at(1), notice: 'group_asked',
      },
      { id: 1, authorId: 2, createdAt: at(0) },
    ];
    const items = messages.layOut(list);
    expect(items.find((item) => { return item.key === 'm-2'; }).kind).toBe('notice');
    expect(items.find((item) => { return item.key === 'm-1'; }).last).toBe(true);
  });
});

describe('links in a message', () => {
  it('are found, without the full stop after them', () => {
    expect(messages.linkParts('See https://social.example/a. Then')).toEqual([
      { text: 'See ' },
      { text: 'https://social.example/a', href: 'https://social.example/a' },
      { text: '. Then' },
    ]);
  });

  it('are only http and https', () => {
    // eslint-disable-next-line no-script-url
    const script = 'javascript:alert(1)';
    expect(messages.linkParts(script)).toEqual([{ text: script }]);
  });
});

describe('a fresh page', () => {
  it('adds what is new, drops what was deleted, and keeps older pages', () => {
    const held = [{ id: 5 }, { id: 4 }, { id: 3 }, { id: 2 }, { id: 1 }];
    const fresh = [{ id: 6 }, { id: 5 }, { id: 3 }];
    expect(messages.merge(held, fresh).map((m) => { return m.id; })).toEqual([6, 5, 3, 2, 1]);
  });
});

describe('a draft', () => {
  it('is a chat of two with one person, titled by their name', () => {
    const draft = messages.draftOf([{ id: 5, name: 'Worf Mogh', alias: 'worf' }]);
    expect(draft.direct).toBe(true);
    expect(messages.titleOf(draft)).toBe('Worf Mogh');
    expect(messages.otherOf(draft).alias).toBe('worf');
  });

  it('is a chat of several with more', () => {
    const draft = messages.draftOf([
      { id: 5, name: 'Worf Mogh', alias: 'worf' },
      { id: 6, name: 'Jadzia Dax', alias: 'dax' },
    ]);
    expect(draft.direct).toBe(false);
    expect(messages.titleOf(draft)).toBe('Worf, Jadzia');
  });
});

describe('a missing scope', () => {
  it('is a 403 saying insufficient_scope, and nothing else', () => {
    expect(messages.isMissingScope({
      response: { status: 403, data: { error: 'insufficient_scope' } },
    })).toBe(true);
    expect(messages.isMissingScope({ response: { status: 403, data: {} } })).toBe(false);
    expect(messages.isMissingScope({ response: { status: 500 } })).toBe(false);
    expect(messages.isMissingScope(undefined)).toBe(false);
  });
});

describe('the line before what is new', () => {
  const at = (minutes) => { return moment('2026-12-20T10:00:00Z').add(minutes, 'minutes').toISOString(); };
  const list = [
    { id: 4, authorId: 2, createdAt: at(3) },
    { id: 3, authorId: 2, createdAt: at(2) },
    { id: 2, authorId: 1, createdAt: at(1) },
    { id: 1, authorId: 2, createdAt: at(0) },
  ];
  const kinds = (items) => { return items.map((item) => { return item.key; }); };

  it('goes before the first message from somebody else since the viewer read', () => {
    const items = messages.layOut(list, { readId: 2, viewerId: 1 });
    expect(kinds(items)).toEqual(['m-4', 'm-3', 'new', 'm-2', 'm-1', expect.stringMatching(/^d-/)]);
    expect(items.find((item) => { return item.key === 'm-3'; }).first).toBe(true);
  });

  it('is not drawn when everything is read, or nothing older is above it', () => {
    expect(kinds(messages.layOut(list, { readId: 4, viewerId: 1 }))).not.toContain('new');
    expect(kinds(messages.layOut(list, { readId: 0, viewerId: 1 }))).not.toContain('new');
    expect(kinds(messages.layOut(list))).not.toContain('new');
  });

  it('leaves out what the viewer wrote', () => {
    const mine = [{ id: 5, authorId: 1, createdAt: at(4) }, ...list];
    expect(kinds(messages.layOut(mine, { readId: 4, viewerId: 1 }))).not.toContain('new');
  });
});
