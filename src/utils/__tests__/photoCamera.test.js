/* eslint-env jest */
import photoCamera, { tagsOf } from '../photoCamera';

// exifr itself is not under test: what it answers for each file is, and
// what it was asked for.
const mockAnswers = new Map();
const mockAsked = [];
vi.mock('exifr', () => {
  return {
    parse: (file, options) => {
      mockAsked.push(options);
      if (mockAnswers.get(file) === 'throws') {
        return Promise.reject(new Error('unreadable'));
      }
      return Promise.resolve(mockAnswers.get(file));
    },
  };
});

const image = (name, type = 'image/jpeg') => {
  const photo = { name, type };
  photo.slice = () => {
    return { arrayBuffer: () => { return Promise.resolve(photo); } };
  };
  return photo;
};

describe('photoCamera', () => {
  it('sends the details as the server takes them, and nothing else', async () => {
    const photo = image('a.heic', '');
    mockAnswers.set(photo, {
      Make: 'Apple',
      Model: 'iPhone 15 Pro',
      LensModel: 'iPhone 15 Pro back triple camera 6.765mm f/1.78',
      FocalLength: 6.765,
      FocalLengthIn35mmFormat: 24,
      FNumber: 1.78,
      ExposureTime: 0.008,
      ISO: 64,
      Flash: 16,
      DateTimeOriginal: '2026:11:28 09:00:00',
      OffsetTimeOriginal: '-08:00',
      Software: '18.1',
      latitude: 49.28,
    });
    const sent = JSON.parse(await photoCamera.read(photo));
    expect(sent).toEqual({
      make: 'Apple',
      model: 'iPhone 15 Pro',
      lens: 'iPhone 15 Pro back triple camera 6.765mm f/1.78',
      focal_length: 6.765,
      focal_length_35mm: 24,
      f_number: 1.78,
      exposure_time: 0.008,
      iso: 64,
      flash: 16,
      taken: '2026:11:28 09:00:00',
      offset: '-08:00',
    });
    const asked = mockAsked[mockAsked.length - 1];
    expect(asked.gps).toBe(false);
    expect(asked.pick).not.toContain('GPSLatitude');
    expect(asked.pick).not.toContain('Software');
  });

  it('sends nothing for a photo with nothing, one that cannot be read, or what is not a photo', async () => {
    const bare = image('b.jpg');
    mockAnswers.set(bare, undefined);
    const broken = image('c.jpg');
    mockAnswers.set(broken, 'throws');
    expect(await photoCamera.read(bare)).toBe('');
    expect(await photoCamera.read(broken)).toBe('');
    expect(await photoCamera.read(image('d.txt', 'text/plain'))).toBe('');
    expect(await photoCamera.read(null)).toBe('');
  });

  it('leaves out what is not what it should be', () => {
    expect(tagsOf({
      Make: '  ', ISO: [200, 0], Flash: 'Fired', FNumber: 'f/2',
    })).toEqual({ iso: 200 });
    expect(tagsOf({})).toBe(null);
  });
});
