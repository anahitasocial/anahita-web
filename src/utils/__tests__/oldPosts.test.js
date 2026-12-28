import oldPosts from '../oldPosts';

describe('old posts', () => {
  it('reads a choice in the card\'s order, at 10 likes and reposts unless chosen', () => {
    expect(oldPosts.fromServer({ afterDays: 365, keep: ['saved', 'pinned', 'drafts'] })).toEqual({
      afterDays: 365,
      keep: ['pinned', 'saved'],
      minInteractions: 10,
    });
    expect(oldPosts.fromServer()).toEqual({ afterDays: 0, keep: [], minInteractions: 10 });
  });

  it('keeps one thing more or less, in order', () => {
    const choice = { afterDays: 30, keep: ['articles'], minInteractions: 10 };
    expect(oldPosts.withKeep(choice, 'pinned', true).keep).toEqual(['pinned', 'articles']);
    expect(oldPosts.withKeep(choice, 'articles', false).keep).toEqual([]);
  });

  it('says off is off, whatever it keeps, and tells other choices apart', () => {
    const off = { afterDays: 0, keep: [], minInteractions: 10 };
    const on = { afterDays: 90, keep: ['pinned'], minInteractions: 10 };
    expect(oldPosts.isSame(off, { ...off, keep: ['pinned'] })).toBe(true);
    expect(oldPosts.isSame(on, { ...on })).toBe(true);
    expect(oldPosts.isSame(on, { ...on, afterDays: 30 })).toBe(false);
    expect(oldPosts.isSame(on, { ...on, keep: [] })).toBe(false);
  });
});
