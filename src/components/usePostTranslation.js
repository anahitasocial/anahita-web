import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';

import api from '../api';
import i18n from '../languages';
import { isOffered } from '../utils/translations';

// What the server translates, asked once for the page: null until it
// answers, and where it has no translation (404, 502).
let asked = null;
let known = null;

const ask = () => {
  if (!asked) {
    asked = api.translations.languages().then(({ data }) => {
      known = data;
      return data;
    }).catch(() => {
      known = { from: [], to: [] };
      return known;
    });
  }
  return asked;
};

// A post's translation, for whoever is signed in: whether Translate is
// offered, the translation once asked for, and the way back to the
// original. A translation is the server's, made once for everybody; here it
// is only shown or not.
const usePostTranslation = (post) => {
  const signedIn = useSelector((state) => { return state.session.isAuthenticated; });
  const [languages, setLanguages] = useState(known);
  const [translation, setTranslation] = useState(null);
  const [shown, setShown] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!signedIn || languages) {
      return undefined;
    }
    let live = true;
    ask().then((data) => {
      if (live) {
        setLanguages(data);
      }
    });
    return () => { live = false; };
  }, [signedIn, languages]);

  const reader = i18n.language;
  const offered = Boolean(signedIn && post && post.id) &&
    isOffered(languages, post.language, reader);

  const translate = () => {
    setFailed(false);
    if (translation) {
      setShown(true);
      return;
    }
    setBusy(true);
    api.translations.add(post.id, reader).then(({ data }) => {
      setTranslation(data);
      setShown(true);
    }).catch(() => {
      setFailed(true);
    }).finally(() => {
      setBusy(false);
    });
  };

  return {
    offered,
    // The translation, while it is shown.
    translation: shown ? translation : null,
    busy,
    failed,
    translate,
    showOriginal: () => { setShown(false); },
  };
};

export default usePostTranslation;
