import {
  afterEach, describe, expect, it,
} from 'vitest';
import { canRecord, MAX_SECONDS } from '../useVoiceRecorder';

// Voice notes (roadmap row 256): the microphone is offered only where the
// browser can record, and a voice note is five minutes at most, as
// message-service takes it.
describe('recording a voice note', () => {
  const was = { recorder: window.MediaRecorder, devices: navigator.mediaDevices };
  afterEach(() => {
    window.MediaRecorder = was.recorder;
    Object.defineProperty(navigator, 'mediaDevices', { value: was.devices, configurable: true });
  });

  it('is five minutes at most', () => {
    expect(MAX_SECONDS).toBe(300);
  });

  it('is offered only where the browser has a microphone and a recorder', () => {
    Object.defineProperty(navigator, 'mediaDevices', { value: undefined, configurable: true });
    window.MediaRecorder = undefined;
    expect(canRecord()).toBe(false);

    Object.defineProperty(navigator, 'mediaDevices', { value: { getUserMedia: () => {} }, configurable: true });
    expect(canRecord()).toBe(false);

    window.MediaRecorder = function MediaRecorder() {};
    window.MediaRecorder.isTypeSupported = (kind) => { return kind === 'audio/mp4'; };
    expect(canRecord()).toBe(true);
  });
});
