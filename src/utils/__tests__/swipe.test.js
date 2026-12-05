import { keepsTheTouch, swipeDirection, SWIPE } from '../swipe';

const at = (x, y, t = 0) => { return { x, y, t }; };
const WIDTH = 390;

describe('a swipe across a list', () => {
  it('opens the next tab when the finger moves left, the one before when right', () => {
    expect(swipeDirection(at(300, 400), at(200, 410, 200), WIDTH)).toBe(1);
    expect(swipeDirection(at(100, 400), at(200, 390, 200), WIDTH)).toBe(-1);
  });

  it('is not a short, slow or mostly vertical movement', () => {
    expect(swipeDirection(at(300, 400), at(300 - SWIPE.min + 1, 400, 100), WIDTH)).toBe(0);
    expect(swipeDirection(at(300, 400), at(150, 400, SWIPE.maxMs + 1), WIDTH)).toBe(0);
    expect(swipeDirection(at(300, 400), at(200, 500, 200), WIDTH)).toBe(0);
  });

  it('does not begin at the edges, where the phone swipes Back', () => {
    expect(swipeDirection(at(10, 400), at(200, 400, 200), WIDTH)).toBe(0);
    expect(swipeDirection(at(WIDTH - 10, 400), at(200, 400, 200), WIDTH)).toBe(0);
  });

  it('leaves alone a touch that a field, a player or a slider needs', () => {
    document.body.innerHTML = `
      <div id="list">
        <p id="text">A post</p>
        <div role="slider"><span id="thumb"></span></div>
        <textarea id="reply"></textarea>
      </div>`;
    const list = document.getElementById('list');
    expect(keepsTheTouch(document.getElementById('text'), list)).toBe(false);
    expect(keepsTheTouch(document.getElementById('thumb'), list)).toBe(true);
    expect(keepsTheTouch(document.getElementById('reply'), list)).toBe(true);
  });
});
