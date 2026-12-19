/* eslint-env jest */
import audioPlayer from '../audioPlayer';

describe('the waveform', () => {
  it('draws even bars where there are no peaks', () => {
    const drawn = audioPlayer.bars(undefined, 4);
    expect(drawn).toHaveLength(4);
    expect(new Set(drawn).size).toBe(1);
  });

  it('keeps the loudest of each pair, never quite empty', () => {
    expect(audioPlayer.bars([0, 255, 0, 0, 51, 102], 3)).toEqual([1, 0.06, 0.4]);
  });

  it('draws as many bars as asked, from 100 peaks', () => {
    const peaks = Array.from({ length: 100 }, (each, i) => { return i; });
    expect(audioPlayer.bars(peaks)).toHaveLength(audioPlayer.BARS);
  });
});

describe('the times', () => {
  it('reads as minutes and seconds, and hours when there are any', () => {
    expect(audioPlayer.clock(4.7)).toBe('0:04');
    expect(audioPlayer.clock(222)).toBe('3:42');
    expect(audioPlayer.clock(3727)).toBe('1:02:07');
    expect(audioPlayer.clock(undefined)).toBe('0:00');
  });

  it('finds where a press lands, within the waveform', () => {
    expect(audioPlayer.fractionAt(150, 100, 200)).toBe(0.25);
    expect(audioPlayer.fractionAt(50, 100, 200)).toBe(0);
    expect(audioPlayer.fractionAt(400, 100, 200)).toBe(1);
    expect(audioPlayer.fractionAt(150, 100, 0)).toBe(0);
  });
});

describe('the speed', () => {
  it('goes round 1×, 1.5× and 2×', () => {
    expect(audioPlayer.nextSpeed(1)).toBe(1.5);
    expect(audioPlayer.nextSpeed(1.5)).toBe(2);
    expect(audioPlayer.nextSpeed(2)).toBe(1);
    expect(audioPlayer.nextSpeed('nonsense')).toBe(1.5);
    expect(audioPlayer.speedLabel(1.5)).toBe('1.5×');
  });

  it('is kept, and said to every player', () => {
    const heard = [];
    const listen = (event) => { heard.push(event.detail); };
    window.addEventListener(audioPlayer.SPEED_EVENT, listen);
    audioPlayer.setSpeed(2);
    window.removeEventListener(audioPlayer.SPEED_EVENT, listen);
    expect(audioPlayer.speed()).toBe(2);
    expect(heard).toEqual([2]);
    audioPlayer.setSpeed(1);
  });
});

describe('one sound at a time', () => {
  it('stops the one playing when another starts', () => {
    const first = { pause: vi.fn() };
    const second = { pause: vi.fn() };
    audioPlayer.started(first);
    audioPlayer.started(second);
    expect(first.pause).toHaveBeenCalledTimes(1);
    expect(second.pause).not.toHaveBeenCalled();
    audioPlayer.stopped(second);
    audioPlayer.started(first);
    expect(second.pause).not.toHaveBeenCalled();
  });
});

describe('the picture beside the sound', () => {
  const urls = {
    cover: (post) => { return (post.coverUrls && post.coverUrls.medium && post.coverUrls.medium.url) || ''; },
    file: (path) => { return `https://api.example/${path}`; },
    avatar: (actor) => { return (actor.avatarUrls && actor.avatarUrls.medium && actor.avatarUrls.medium.url) || ''; },
  };
  const author = { avatarUrls: { medium: { url: 'avatar.jpg' } } };

  it('is the cover its author gave it, first', () => {
    const post = { author, coverUrls: { medium: { url: 'given.jpg' } } };
    expect(audioPlayer.picture(post, { cover: '/videos/1/files/cover.jpg' }, urls))
      .toEqual({ src: 'given.jpg', isAuthor: false });
  });

  it('is the picture the file carried, then', () => {
    expect(audioPlayer.picture({ author }, { cover: 'x/cover.jpg' }, urls))
      .toEqual({ src: 'https://api.example/x/cover.jpg', isAuthor: false });
  });

  it('is the author\'s profile photo where there is no cover', () => {
    expect(audioPlayer.picture({ author }, {}, urls)).toEqual({ src: 'avatar.jpg', isAuthor: true });
  });

  it('is nothing where there is nothing', () => {
    expect(audioPlayer.picture(null, null, urls)).toEqual({ src: '', isAuthor: false });
  });
});

describe('the waveform of a sound in the browser', () => {
  it('is the loudest of each share, the loudest at 255', () => {
    const samples = [0.1, -0.4, 0, 0, 0.2, 0.05, -0.8, 0.01];
    expect(audioPlayer.peaksOf(samples, 4)).toEqual([127, 0, 63, 255]);
  });

  it('is nothing for silence or no sound', () => {
    expect(audioPlayer.peaksOf([0, 0, 0], 3)).toEqual([0, 0, 0]);
    expect(audioPlayer.peaksOf(null, 2)).toEqual([0, 0]);
  });
});

describe('the waveform while recording', () => {
  it('reads how loud a moment is from an analyser\'s bytes, as ears hear it', () => {
    expect(audioPlayer.loudnessOf([128, 128, 128])).toBe(0);
    expect(audioPlayer.loudnessOf([0, 255])).toBe(255);
    expect(audioPlayer.loudnessOf(null)).toBe(0);
    // On a decibel scale: a quarter of the loudest, ordinary speech, draws
    // most of the height; a whisper, a little.
    expect(audioPlayer.loudnessOf([128, 160])).toBe(194);
    expect(audioPlayer.loudnessOf([128, 129])).toBe(40);
    expect(audioPlayer.loudnessOf([128, 132])).toBe(101);
  });

  it('grows from the left, then moves on', () => {
    expect(audioPlayer.recordingBars([10, 20], 4)).toEqual([10, 20, 0, 0]);
    expect(audioPlayer.recordingBars([1, 2, 3, 4, 5, 6], 4)).toEqual([3, 4, 5, 6]);
    expect(audioPlayer.recordingBars(undefined, 2)).toEqual([0, 0]);
  });
});

// THE RULE THIS GUARDS (the user, 2026-12-19, roadmap row 205): an audio
// album plays its recordings in order, or shuffled, each once, and stops
// after the last.
describe('nextOf', () => {
  it('plays the next in order, and stops after the last', () => {
    expect(audioPlayer.nextOf({ at: 0, count: 3 })).toBe(1);
    expect(audioPlayer.nextOf({ at: 2, count: 3 })).toBe(null);
  });

  it('shuffled, plays one not yet played, each once', () => {
    expect(audioPlayer.nextOf({
      at: 1, count: 4, shuffled: true, played: [0, 1], random: () => { return 0.99; },
    })).toBe(3);
    expect(audioPlayer.nextOf({
      at: 1, count: 4, shuffled: true, played: [0, 1], random: () => { return 0; },
    })).toBe(2);
    expect(audioPlayer.nextOf({
      at: 2, count: 3, shuffled: true, played: [0, 1, 2],
    })).toBe(null);
  });
});
