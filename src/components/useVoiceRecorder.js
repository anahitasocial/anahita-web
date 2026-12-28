import {
  useCallback, useEffect, useRef, useState,
} from 'react';

// The longest voice note, in seconds: message-service's (roadmap row 256).
export const MAX_SECONDS = 300;

// What the browser records in, the first it can: Opus in WebM in Chrome
// and Firefox, AAC in MP4 in Safari. message-service makes either into the
// one file it keeps.
const KINDS = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus'];

const kindOf = () => {
  if (typeof window === 'undefined' || !window.MediaRecorder) {
    return null;
  }
  if (!window.MediaRecorder.isTypeSupported) {
    return '';
  }
  return KINDS.find((kind) => { return window.MediaRecorder.isTypeSupported(kind); }) || '';
};

// Whether this browser can record at all: a microphone to ask for and a
// recorder.
export const canRecord = () => {
  return Boolean(typeof navigator !== 'undefined' && navigator.mediaDevices &&
    navigator.mediaDevices.getUserMedia && kindOf() !== null);
};

// Records a voice note from the microphone (roadmap row 256): `start` asks
// for it, the first time the browser asks the person; `stop` answers the
// recording, a Blob, and how long it is; `cancel` throws it away. It stops
// by itself at MAX_SECONDS, and waits to be sent. `state` is idle,
// starting, recording or stopped; `seconds` how long it has run.
const useVoiceRecorder = () => {
  const [state, setState] = useState('idle');
  const [seconds, setSeconds] = useState(0);
  const recorder = useRef(null);
  const stream = useRef(null);
  const chunks = useRef([]);
  const began = useRef(0);
  const ticker = useRef(null);
  const finished = useRef(null);

  const release = useCallback(() => {
    window.clearInterval(ticker.current);
    ticker.current = null;
    if (stream.current) {
      stream.current.getTracks().forEach((track) => { track.stop(); });
      stream.current = null;
    }
  }, []);

  // The recording, once the recorder has handed over its last part.
  const done = useCallback(() => {
    return finished.current || Promise.resolve(null);
  }, []);

  const stop = useCallback(() => {
    const r = recorder.current;
    if (r && r.state !== 'inactive') {
      r.stop();
    }
    return done();
  }, [done]);

  const start = useCallback(() => {
    if (state !== 'idle') {
      return Promise.resolve();
    }
    setState('starting');
    return navigator.mediaDevices.getUserMedia({ audio: true }).then((media) => {
      stream.current = media;
      const kind = kindOf();
      const r = new window.MediaRecorder(media, {
        ...(kind ? { mimeType: kind } : {}),
        audioBitsPerSecond: 32000,
      });
      chunks.current = [];
      r.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          chunks.current.push(event.data);
        }
      };
      finished.current = new Promise((resolve) => {
        r.onstop = () => {
          release();
          const length = Math.min(MAX_SECONDS, (Date.now() - began.current) / 1000);
          const blob = chunks.current.length > 0 ?
            new Blob(chunks.current, { type: r.mimeType || kind || 'audio/webm' }) : null;
          resolve(blob ? { blob, seconds: length } : null);
        };
      });
      recorder.current = r;
      began.current = Date.now();
      setSeconds(0);
      r.start(1000);
      setState('recording');
      ticker.current = window.setInterval(() => {
        const now = Math.floor((Date.now() - began.current) / 1000);
        setSeconds(Math.min(now, MAX_SECONDS));
        if (now >= MAX_SECONDS) {
          setState('stopped');
          r.stop();
        }
      }, 250);
    }).catch((error) => {
      release();
      setState('idle');
      throw error;
    });
  }, [state, release]);

  const reset = useCallback(() => {
    recorder.current = null;
    finished.current = null;
    chunks.current = [];
    setSeconds(0);
    setState('idle');
  }, []);

  const cancel = useCallback(() => {
    const r = recorder.current;
    if (r && r.state !== 'inactive') {
      r.onstop = () => { release(); };
      r.stop();
    }
    release();
    reset();
  }, [release, reset]);

  // Leaving the chat stops the microphone.
  useEffect(() => {
    return () => {
      const r = recorder.current;
      if (r && r.state !== 'inactive') {
        r.onstop = null;
        r.stop();
      }
      release();
    };
  }, [release]);

  return {
    state, seconds, start, stop, cancel, reset,
  };
};

export default useVoiceRecorder;
