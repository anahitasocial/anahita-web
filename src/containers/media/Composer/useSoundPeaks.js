import { useEffect, useState } from 'react';

import audioPlayer from '../../../utils/audioPlayer';

// The waveform and length of a sound chosen or recorded in the composer,
// measured in the browser from the file itself (roadmap row 184), so that
// it is listened to back in the same player as a posted one. Nothing is
// fetched: the file is the browser's own. Where the browser cannot decode
// it, there are no peaks, and the player draws even bars.
const useSoundPeaks = (file) => {
  const [measured, setMeasured] = useState({ peaks: null, duration: 0 });

  useEffect(() => {
    setMeasured({ peaks: null, duration: 0 });
    const Context = typeof window !== 'undefined' &&
      (window.AudioContext || window.webkitAudioContext);
    if (!file || !Context) {
      return undefined;
    }

    let gone = false;
    const context = new Context();
    file.arrayBuffer()
      .then((bytes) => { return context.decodeAudioData(bytes); })
      .then((sound) => {
        if (!gone) {
          setMeasured({
            peaks: audioPlayer.peaksOf(sound.getChannelData(0)),
            duration: sound.duration,
          });
        }
      })
      .catch(() => {})
      .finally(() => {
        if (context.close) {
          context.close().catch(() => {});
        }
      });

    return () => {
      gone = true;
    };
  }, [file]);

  return measured;
};

export default useSoundPeaks;
