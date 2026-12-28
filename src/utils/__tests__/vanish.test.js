import messages from '../messages';
import vanish from '../vanish';

describe('vanishing messages', () => {
  it('lets either of two, or an admin of more, set the timer; never on Bluesky', () => {
    expect(vanish.mayTime({
      id: 1, direct: true, state: 'accepted', role: 'follower',
    })).toBe(true);
    expect(vanish.mayTime({
      id: 1, direct: false, state: 'accepted', role: 'admin',
    })).toBe(true);
    expect(vanish.mayTime({
      id: 1, direct: false, state: 'accepted', role: 'follower',
    })).toBe(false);
    expect(vanish.mayTime({
      id: 1, direct: true, state: 'request', role: 'follower',
    })).toBe(false);
    expect(vanish.mayTime({
      id: 1, direct: true, state: 'accepted', network: 'atproto',
    })).toBe(false);
    expect(vanish.mayTime({ id: 0, direct: true, state: 'accepted' })).toBe(false);
  });

  it('hides what is past its time, and says when the next goes', () => {
    const now = Date.parse('2026-12-28T12:00:00Z');
    const list = [
      { id: 3, vanishAt: '2026-12-28T12:05:00Z' },
      { id: 2, vanishAt: '2026-12-28T11:59:00Z' },
      { id: 1 },
    ];
    expect(vanish.shown(list, now).map((m) => { return m.id; })).toEqual([3, 1]);
    expect(vanish.nextIn(list, now)).toBe(5 * 60 * 1000);
    expect(vanish.nextIn([{ id: 1 }], now)).toBe(null);
  });

  it('says who set the timer, and to what', () => {
    const viewer = { id: 1, name: 'Roy Trenneman' };
    const chat = { direct: true, followers: [{ id: 2, name: 'Maurice Moss', state: 'accepted' }] };
    expect(messages.noticeText(chat, { authorId: 1, notice: 'vanish', vanishAfter: 604800 }, viewer))
      .toBe('You set vanishing messages to 1 week.');
    expect(messages.noticeText(chat, { authorId: 2, notice: 'vanish' }, viewer))
      .toBe('Maurice turned off vanishing messages.');
  });
});
