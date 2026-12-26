import avatarSize from '../avatarSize';

describe('avatarSize', () => {
  it('gives the initials 40% of the circle', () => {
    expect(avatarSize(48)).toEqual({ width: 48, height: 48, fontSize: 19 });
    expect(avatarSize(40)).toEqual({ width: 40, height: 40, fontSize: 16 });
    expect(avatarSize(24)).toEqual({ width: 24, height: 24, fontSize: 10 });
  });
});
