/* eslint-env jest */
import explore from '../explore';

describe('the tabs of Explore', () => {
  it('shows People always, and the rest only when they have something', () => {
    expect(explore.visible({})).toEqual(['people']);
    expect(explore.visible({ groups: true, hashtags: true, events: false }))
      .toEqual(['people', 'groups', 'hashtags']);
  });

  it('puts Posts first when there are any', () => {
    expect(explore.visible({ posts: true, groups: true })).toEqual(['posts', 'people', 'groups']);
    expect(explore.chosen(explore.visible({ posts: true }), undefined)).toBe('posts');
  });

  it('opens the tab asked for when it is shown, the first otherwise', () => {
    expect(explore.chosen(['people', 'groups'], 'groups')).toBe('groups');
    expect(explore.chosen(['people', 'groups'], 'events')).toBe('people');
    expect(explore.chosen(['people'], undefined)).toBe('people');
  });

  it('tells a list that has one from an empty one', () => {
    expect(explore.hasAny({ data: { data: [{}], pagination: { total: 1 } } })).toBe(true);
    expect(explore.hasAny({ data: { data: [], pagination: { total: 0 } } })).toBe(false);
    expect(explore.hasAny({ data: [{}] })).toBe(true);
    expect(explore.hasAny({ data: { data: [{ id: 1 }] } })).toBe(true);
    expect(explore.hasAny(null)).toBe(false);
  });
});
