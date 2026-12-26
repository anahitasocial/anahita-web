// The size of a round picture, and of the initials in it when there is no
// picture: two letters at 40% of the circle, so that they keep their room
// as it gets smaller (the user, 2026-12-26). MUI's own 40-pixel avatar has
// its own 20; a circle sized by hand takes this.
export const INITIALS_SHARE = 0.4;

const avatarSize = (side) => {
  return {
    width: side,
    height: side,
    fontSize: Math.round(side * INITIALS_SHARE),
  };
};

export default avatarSize;
