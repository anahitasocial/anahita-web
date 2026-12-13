import wordFilters from '../wordFilters';
import reducerUtils from '../reducer';

const { filteredChanged } = reducerUtils;

// Word filters (anahita-services row 211): what a post's matches do, when a
// filter has ended, which words can be kept, and the lists after a post is
// filtered from its menu.
describe('wordFilters', () => {
  it('lets Warn win over Blur, and names the filters that warn', () => {
    const post = {
      filtered: [
        { id: 1, name: 'Spoilers', action: 'blur' },
        { id: 2, name: 'Ceres', action: 'warn' },
        { id: 3, name: 'Moka', action: 'warn' },
      ],
    };
    expect(wordFilters.of(post)).toEqual({ action: 'warn', names: 'Ceres, Moka' });
    expect(wordFilters.of({ filtered: [post.filtered[0]] })).toEqual({ action: 'blur', names: 'Spoilers' });
    expect(wordFilters.of({})).toBe(wordFilters.NONE);
  });

  it('knows a filter that has ended', () => {
    const now = Date.parse('2026-12-13T09:00:00Z');
    expect(wordFilters.hasEnded({ endsAt: '2026-12-13T08:59:00Z' }, now)).toBe(true);
    expect(wordFilters.hasEnded({ endsAt: '2026-12-13T09:30:00Z' }, now)).toBe(false);
    expect(wordFilters.hasEnded({}, now)).toBe(false);
  });

  it('keeps words of 2 to 40 letters', () => {
    expect(wordFilters.isWord('a')).toBe(false);
    expect(wordFilters.isWord(' ab ')).toBe(true);
    expect(wordFilters.isWord('é'.repeat(40))).toBe(true);
    expect(wordFilters.isWord('x'.repeat(41))).toBe(false);
  });
});

describe('filteredChanged', () => {
  const list = () => {
    return {
      byId: {
        1: { id: 1 },
        2: { id: 2, parent: { id: 1 } },
        3: { id: 3 },
      },
      allIds: [1, 2, 3],
    };
  };

  it('takes out a post a Hide filter now has, and its reposts', () => {
    const after = filteredChanged(list(), 1, { id: 4, name: 'Boozers', action: 'hide' });
    expect(after.allIds).toEqual([3]);
    expect(after.byId[1]).toBeUndefined();
  });

  it('marks a post a Warn filter now has, and its reposts', () => {
    const match = { id: 4, name: 'Boozers', action: 'warn' };
    const after = filteredChanged(list(), 1, match);
    expect(after.allIds).toEqual([1, 2, 3]);
    expect(after.byId[1].filtered).toEqual([match]);
    expect(after.byId[2].parent.filtered).toEqual([match]);
    expect(after.byId[3].filtered).toBeUndefined();
  });

  it('leaves a list without the post as it was', () => {
    const before = list();
    expect(filteredChanged(before, 9, { id: 4, action: 'warn' })).toBe(before);
  });
});
