import { useEffect, useState } from 'react';

import api from '../api/videos';
import i18n from '../languages';

// What a track is called in the browser's CC menu: its own name, or its
// language's in the viewer's language, or "Captions" when nobody said.
export const captionLabel = (caption, language = i18n.language) => {
  if (caption.label) {
    return caption.label;
  }
  if (caption.lang) {
    try {
      const name = new Intl.DisplayNames([language], { type: 'language' }).of(caption.lang);
      if (name) {
        return name.charAt(0).toLocaleUpperCase(language) + name.slice(1);
      }
    } catch (error) {
      // A language the browser does not know: said as it was given.
      return caption.lang;
    }
  }
  return i18n.t('videos:player.captions');
};

// A video's captions or subtitles, made elsewhere (roadmap row 231), for
// its <track>s: each read with a request of the app's own, with the
// session, and given an address of the page's own (blob:). A track at the
// API's address, another origin, would need the video to be read across
// origins, and storage to allow it, on every server. One that cannot be
// read is left out. The addresses are let go when the video goes.
// The videos client is imported directly, as VideoElsewhere's is.
const useCaptionTracks = (captions = []) => {
  const [tracks, setTracks] = useState([]);
  const key = captions.map((caption) => { return caption.url; }).join('|');

  useEffect(() => {
    if (!captions.length) {
      setTracks([]);
      return undefined;
    }
    let gone = false;
    const made = [];
    Promise.all(captions.map((caption) => {
      return api.captions(caption.url).then((response) => {
        if (gone) {
          return null;
        }
        const src = URL.createObjectURL(response.data);
        made.push(src);
        return { ...caption, src, label: captionLabel(caption) };
      }, () => { return null; });
    })).then((read) => {
      if (!gone) {
        setTracks(read.filter(Boolean));
      }
    });
    return () => {
      gone = true;
      made.forEach((src) => { URL.revokeObjectURL(src); });
    };
  }, [key]);

  return tracks;
};

export default useCaptionTracks;
