import {
  afterEach, describe, expect, it, vi,
} from 'vitest';
import microphoneLevels from '../microphoneLevels';

// The waveform drawn while somebody records (roadmap rows 184 and 256):
// how loud the microphone is, ten times a second, and nothing, never an
// error, where the browser cannot measure it.
describe('microphone levels', () => {
  const was = window.AudioContext;
  afterEach(() => {
    window.AudioContext = was;
    vi.useRealTimers();
  });

  it('measures nothing where the browser has no analyser', () => {
    window.AudioContext = undefined;
    const heard = [];
    const stop = microphoneLevels.listen({}, (level) => { heard.push(level); });
    expect(typeof stop).toBe('function');
    stop();
    expect(heard).toEqual([]);
  });

  it('gives a reading ten times a second, loud and quiet, until stopped', () => {
    vi.useFakeTimers();
    let loud = true;
    const closed = vi.fn(() => { return Promise.resolve(); });
    window.AudioContext = function AudioContext() {
      return {
        createAnalyser: () => {
          return {
            fftSize: 0,
            getByteTimeDomainData: (bytes) => { bytes.fill(loud ? 255 : 128); },
          };
        },
        createMediaStreamSource: () => { return { connect: () => {} }; },
        close: closed,
      };
    };
    const heard = [];
    const stop = microphoneLevels.listen({}, (level) => { heard.push(level); });
    vi.advanceTimersByTime(100);
    loud = false;
    vi.advanceTimersByTime(100);
    stop();
    vi.advanceTimersByTime(500);
    expect(heard).toEqual([255, 0]);
    expect(closed).toHaveBeenCalled();
  });
});
