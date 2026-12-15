import { cardsOf } from '../List';

const belt = { id: 1, title: 'The Belt, by year', draft: true };
const ceres = { id: 2, title: 'Ceres station' };
const tycho = { id: 3, title: 'Tycho station' };
const items = { allIds: [2, 3], byId: { 2: ceres, 3: tycho } };

const shown = (cards) => {
  return cards.map(({ node, isPinned }) => { return `${node.id}${isPinned ? ' pinned' : ''}`; });
};

describe('cardsOf', () => {
  // THE RULE THIS GUARDS: a pinned draft is drawn once, among the drafts,
  // and said to be pinned (banu.io, 2026-12-14).
  it('draws a pinned draft once', () => {
    expect(shown(cardsOf(items, [belt, ceres], [belt]))).toEqual(['1 pinned', '2 pinned', '3']);
  });

  it('draws drafts, then the pinned, then the rest', () => {
    expect(shown(cardsOf(items, [tycho], [belt]))).toEqual(['1', '3 pinned', '2']);
  });

  it('draws one in the drafts and in the list once', () => {
    const listed = { allIds: [1, 2], byId: { 1: belt, 2: ceres } };
    expect(shown(cardsOf(listed, [], [belt]))).toEqual(['1', '2']);
  });
});
