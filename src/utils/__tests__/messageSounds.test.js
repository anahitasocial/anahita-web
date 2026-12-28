import {
  afterEach, beforeEach, describe, expect, it, vi,
} from 'vitest';
import messageSounds from '../messageSounds';
import microphoneLevels from '../microphoneLevels';
import audioPlayer from '../audioPlayer';

// A message's two sounds, made by the browser (2026-12-27): played once
// for each message, and not at all when turned off, while somebody records
// or listens, or in a browser that cannot.
describe('message sounds', () => {
  const was = window.AudioContext;
  let notes;

  const param = () => {
    return {
      value: 0,
      setValueAtTime: () => {},
      linearRampToValueAtTime: () => {},
      exponentialRampToValueAtTime: () => {},
    };
  };

  beforeEach(() => {
    notes = [];
    messageSounds.forget();
    window.localStorage.removeItem('anahita-message-sounds');
    window.AudioContext = function AudioContext() {
      const node = () => { return { connect: (next) => { return next; } }; };
      return {
        state: 'running',
        currentTime: 0,
        destination: {},
        createOscillator: () => {
          const osc = {
            ...node(), type: '', frequency: param(), start: () => {}, stop: () => {},
          };
          notes.push(osc);
          return osc;
        },
        createBiquadFilter: () => { return { ...node(), type: '', frequency: param() }; },
        createGain: () => { return { ...node(), gain: param() }; },
      };
    };
  });

  afterEach(() => {
    window.AudioContext = was;
    vi.restoreAllMocks();
  });

  it('plays the tick as one note and the chime as two', () => {
    expect(messageSounds.play('sent')).toBe(true);
    expect(notes.map((osc) => { return osc.frequency.value; })).toEqual([880]);
    expect(messageSounds.play('received')).toBe(true);
    expect(notes.map((osc) => { return osc.frequency.value; })).toEqual([880, 1320, 1760]);
  });

  it('is not heard twice for one message', () => {
    expect(messageSounds.play('received')).toBe(true);
    expect(messageSounds.play('received')).toBe(false);
    expect(messageSounds.play('received', { unless: 0 })).toBe(true);
  });

  it('is quiet when turned off, and heard again when turned on', () => {
    messageSounds.setOn(false);
    expect(messageSounds.isOn()).toBe(false);
    expect(messageSounds.play('sent')).toBe(false);
    messageSounds.setOn(true);
    expect(messageSounds.play('sent')).toBe(true);
  });

  it('is quiet while somebody records or listens to a sound', () => {
    vi.spyOn(microphoneLevels, 'isListening').mockReturnValue(true);
    expect(messageSounds.play('sent')).toBe(false);
    microphoneLevels.isListening.mockReturnValue(false);
    vi.spyOn(audioPlayer, 'isPlaying').mockReturnValue(true);
    expect(messageSounds.play('sent')).toBe(false);
    expect(notes).toEqual([]);
  });

  it('plays nothing, and throws nothing, where the browser cannot', () => {
    window.AudioContext = undefined;
    expect(messageSounds.play('sent')).toBe(false);
  });
});
