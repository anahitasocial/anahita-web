/* eslint-env jest */
import { picturesShown } from '../../../components/PictureGrid';

describe('how many related photos the grid shows', () => {
  it('is nine at most, and never a row half full', () => {
    expect(picturesShown(12)).toBe(9);
    expect(picturesShown(11)).toBe(9);
    expect(picturesShown(9)).toBe(9);
    expect(picturesShown(8)).toBe(6);
    expect(picturesShown(4)).toBe(3);
    expect(picturesShown(2)).toBe(2);
  });
});
