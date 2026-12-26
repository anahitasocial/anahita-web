import suggested from '../suggested';

const amos = { id: 1, name: 'Amos Burton', alias: 'amos' };
const naomi = { id: 2, name: 'Naomi Nagata', alias: 'naomi' };
const alex = { id: 3, name: 'Alex Kamal', alias: 'alex' };
const clarissa = { id: 4, name: 'Clarissa Mao', alias: 'peaches' };
const bobbie = { id: 5, name: 'Bobbie Draper', alias: 'bobbie@social.example' };

describe('who is suggested', () => {
  it('puts recent chats first, then mutuals, then followers, then the rest followed', () => {
    const list = suggested.order({
      recent: [bobbie],
      followers: [clarissa, naomi],
      following: [alex, naomi, bobbie],
    });
    expect(list.map((p) => { return p.id; })).toEqual([5, 2, 4, 3]);
  });

  it('suggests nobody twice, and nobody left out', () => {
    const list = suggested.order({
      recent: [amos, amos],
      followers: [amos, naomi],
      following: [naomi],
      without: [2],
    });
    expect(list.map((p) => { return p.id; })).toEqual([1]);
  });

  it('takes the other person of each chat of two', () => {
    const chats = [
      { direct: true, followers: [{ id: 9 }, naomi] },
      { direct: false, followers: [{ id: 9 }, amos, alex] },
      { direct: true, followers: [{ id: 9 }, bobbie] },
    ];
    expect(suggested.recentOf(chats, 9)).toEqual([naomi, bobbie]);
  });

  it('matches what is typed in a name or a handle', () => {
    expect(suggested.matches(clarissa, 'mao')).toBe(true);
    expect(suggested.matches(clarissa, 'PEACH')).toBe(true);
    expect(suggested.matches(bobbie, '@bobbie@social')).toBe(true);
    expect(suggested.matches({ name: 'Chrisjen Avasarala', alias: 'chrisjen' }, 'avasarala')).toBe(true);
    expect(suggested.matches({ name: 'Elvi Okoyé', alias: 'elvi' }, 'okoye')).toBe(true);
    expect(suggested.matches(amos, 'naomi')).toBe(false);
  });
});
