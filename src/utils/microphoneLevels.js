import audioPlayer from './audioPlayer';

// How loud a microphone is, ten times a second, from 0 to 255
// (audioPlayer.loudnessOf), measured by the browser's own analyser, on the
// device: for the waveform drawn while somebody records, in a post's
// composer (roadmap row 184) and in a message (row 256). `onLevel` is given
// each reading. Answers what stops it; where the browser has no analyser,
// nothing is measured, and the recording is the same.
//
// How many microphones are being measured, so that a message's sounds keep
// quiet while somebody records (utils/messageSounds.js).
let open = 0;
const isListening = () => { return open > 0; };

const listen = (microphone, onLevel, every = 100) => {
  const Context = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext);
  if (!Context) {
    return () => {};
  }
  try {
    const context = new Context();
    const analyser = context.createAnalyser();
    // A window longer than the time between readings (8192 samples, a
    // sixth of a second at 48 kHz), so that no sound falls between two.
    analyser.fftSize = 8192;
    context.createMediaStreamSource(microphone).connect(analyser);
    if (context.resume) {
      context.resume().catch(() => {});
    }
    const bytes = new Uint8Array(analyser.fftSize);
    const timer = window.setInterval(() => {
      analyser.getByteTimeDomainData(bytes);
      onLevel(audioPlayer.loudnessOf(bytes));
    }, every);
    open += 1;
    let stopped = false;
    return () => {
      if (!stopped) {
        stopped = true;
        open -= 1;
      }
      window.clearInterval(timer);
      if (context.close) {
        context.close().catch(() => {});
      }
    };
  } catch (e) {
    return () => {};
  }
};

export default { listen, isListening };
