import focal from '../focal';

describe('focal points (roadmap row 136)', () => {
  it('places a point as Mastodon does', () => {
    expect(focal.position([0, 0])).toBe('50% 50%');
    expect(focal.position(null)).toBe('50% 50%');
    expect(focal.position([-1, 1])).toBe('0% 0%');
    expect(focal.position([1, -1])).toBe('100% 100%');
    expect(focal.position([0.5, 0.5])).toBe('75% 25%');
  });

  it('reads a point from any size that carries one', () => {
    expect(focal.pointOf({ large: { url: 'a', focalPoint: [0.2, -0.4] }, small: { url: 'b' } }))
      .toEqual([0.2, -0.4]);
    expect(focal.pointOf({ large: { url: 'a' } })).toEqual([0, 0]);
    expect(focal.pointOf(undefined)).toEqual([0, 0]);
    expect(focal.pointOf({ large: { url: 'a', focalPoint: [3, 0] } })).toEqual([0, 0]);
  });

  it('turns a tap into a point, and back', () => {
    expect(focal.fromShare(0.5, 0.5)).toEqual([0, 0]);
    expect(focal.fromShare(0, 0)).toEqual([-1, 1]);
    expect(focal.fromShare(0.75, 0.25)).toEqual([0.5, 0.5]);
    expect(focal.fromShare(1.2, -0.1)).toEqual([1, 1]);
    expect(focal.toShare([0.5, 0.5])).toEqual([0.75, 0.25]);
  });

  it('moves a point by a step, never past an edge', () => {
    expect(focal.nudge([0, 0], 0.1, 0)).toEqual([0.1, 0]);
    expect(focal.nudge([0.95, -0.95], 0.1, -0.1)).toEqual([1, -1]);
  });
});
