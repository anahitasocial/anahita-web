import messagePhotos from '../messagePhotos';

const base = process.env.REACT_APP_API_BASE_URL.replace(/\/+$/, '');

const photo = {
  id: 7,
  width: 2048,
  height: 1365,
  description: 'The docks at Tycho Station',
  urls: {
    original: 'https://api.social.example/messages/chats/3/photos/7/original',
    large: 'https://api.social.example/messages/chats/3/photos/7/large',
    medium: 'https://api.social.example/messages/chats/3/photos/7/medium',
    small: 'https://api.social.example/messages/chats/3/photos/7/small',
  },
};

describe('a message photo', () => {
  it('is fetched at the app’s own API base, where the sign-in goes with it', () => {
    expect(messagePhotos.urlOf(photo, 'medium')).toBe(`${base}/messages/chats/3/photos/7/medium`);
    expect(messagePhotos.local('https://api.social.example/abuse-reports/cases/1/reports/2/messages/3/photos/0'))
      .toBe(`${base}/abuse-reports/cases/1/reports/2/messages/3/photos/0`);
    expect(messagePhotos.local('https://elsewhere.example/picture.jpg')).toBe('https://elsewhere.example/picture.jpg');
    expect(messagePhotos.urlOf(photo, 'xlarge')).toBe('');
  });

  it('shows the browser’s own copy while it is being sent', () => {
    expect(messagePhotos.urlOf({ ...photo, previewUrl: 'blob:here' }, 'medium')).toBe('blob:here');
  });

  it('tries its sizes from the one wanted down', () => {
    expect(messagePhotos.urlsFrom(photo, 'large')).toEqual([
      `${base}/messages/chats/3/photos/7/large`,
      `${base}/messages/chats/3/photos/7/medium`,
      `${base}/messages/chats/3/photos/7/small`,
    ]);
  });

  it('keeps its shape alone, between a tall 3 by 4 and a wide 2 by 1', () => {
    expect(messagePhotos.ratioOf(photo)).toBeCloseTo(2048 / 1365);
    expect(messagePhotos.ratioOf({ width: 700, height: 1400 })).toBe(0.75);
    expect(messagePhotos.ratioOf({ width: 3000, height: 500 })).toBe(2);
    expect(messagePhotos.ratioOf({})).toBe(1);
  });

  it('sits in a grid of two columns, the first of three across the top', () => {
    expect(messagePhotos.layoutOf(1)).toEqual([{ column: 2, ratio: null }]);
    expect(messagePhotos.layoutOf(2).map((place) => { return place.column; })).toEqual([1, 1]);
    expect(messagePhotos.layoutOf(3)[0]).toEqual({ column: 2, ratio: 2 });
    expect(messagePhotos.layoutOf(4)).toHaveLength(4);
  });

  it('opens in the slide show with its description, and saves under its id', () => {
    const [slide] = messagePhotos.slidesOf([photo]);
    expect(slide.description).toBe('The docks at Tycho Station');
    expect(slide.srcs[0]).toBe(`${base}/messages/chats/3/photos/7/large`);
    expect(messagePhotos.fileNameOf(photo, 'image/png')).toBe('photo-7.png');
    expect(messagePhotos.fileNameOf(photo, 'image/jpeg')).toBe('photo-7.jpg');
  });
});
