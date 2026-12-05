/* eslint-env jest */
import cameraDetails from '../cameraDetails';

const fuji = {
  make: 'Fujifilm',
  model: 'X-T5',
  lens: 'XF23mmF2 R WR',
  focalLength: 23,
  focalLength35Mm: 35,
  aperture: 2.8,
  shutter: '1/250',
  iso: 200,
  flash: false,
  takenAt: '2026-11-28T16:42:10-08:00',
};

describe('cameraDetails', () => {
  it('writes the camera and its settings as photographers do', () => {
    expect(cameraDetails.nameOf(fuji)).toBe('Fujifilm X-T5');
    expect(cameraDetails.settingsOf(fuji)).toEqual(['23 mm', 'ƒ/2.8', '1/250 s', 'ISO 200']);
    expect(cameraDetails.nameOf({ model: 'X-T5' })).toBe('X-T5');
    expect(cameraDetails.settingsOf(null)).toEqual([]);
  });

  it('gives the 35 mm equivalent only when it says something more', () => {
    expect(cameraDetails.focalLength35(fuji)).toBe('35 mm');
    // A full-frame camera's is its focal length.
    expect(cameraDetails.focalLength35({ focalLength: 50, focalLength35Mm: 50 })).toBe('');
    expect(cameraDetails.focalLength35({ focalLength: 23 })).toBe('');
    expect(cameraDetails.focalLength35({ focalLength35Mm: 28 })).toBe('28 mm');
  });

  it('says when, by the camera\'s own clock', () => {
    // 16:42 where it was taken, whatever the reader's own time zone.
    expect(cameraDetails.takenOf(fuji, 'YYYY-MM-DD HH:mm')).toBe('2026-11-28 16:42');
    expect(cameraDetails.takenOf({ takenAt: 'not a time' })).toBe('');
    expect(cameraDetails.takenOf(null)).toBe('');
  });

  it('has something to show only when there is something', () => {
    expect(cameraDetails.hasAny(fuji)).toBe(true);
    expect(cameraDetails.hasAny({ flash: true })).toBe(true);
    expect(cameraDetails.hasAny({})).toBe(false);
    expect(cameraDetails.hasAny(null)).toBe(false);
  });
});
