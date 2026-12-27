import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';

import api from '../api';
import i18n from '../languages';
import { base, isOffered } from '../utils/translations';
import { detectedLanguage } from './detectedLanguages';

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

// A post's or a profile's translation, for whoever is signed in: whether
// Translate is offered, the translation once asked for, and the way back to
// the original. A translation is the server's, made once for everybody;
// here it is only shown or not.
//
// node is the post, the profile or the message; says, the language it says
// it is in, or '' for the one the server detects, asked only where it has
// words to tell it by; add(id, language) asks for the translation; and
// privately, for a message, which only a translator the server runs itself
// may be given: Translate is offered by what those have.
const useTranslation = (node, {
  says = '', hasWords = false, add, privately = false,
}) => {
  const signedIn = useSelector((state) => { return state.session.isAuthenticated; });
  const [languages, setLanguages] = useState(known);
  const [detected, setDetected] = useState({ id: null, language: '' });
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
  const id = node && node.id;
  // Asked only where a translation could be offered: the reader's language
  // is one the server translates into.
  const detecting = Boolean(signedIn && id && !says && hasWords && languages &&
    (languages.to || []).includes(base(reader)));

  useEffect(() => {
    if (!detecting) {
      return undefined;
    }
    let live = true;
    detectedLanguage(id).then((language) => {
      if (live) {
        setDetected({ id, language });
      }
    });
    return () => { live = false; };
  }, [detecting, id]);

  const language = says || (detected.id === id ? detected.language : '');
  const offering = privately ? (languages && languages.private) : languages;
  const offered = Boolean(signedIn && id) && isOffered(offering, language, reader);

  const translate = () => {
    setFailed(false);
    if (translation) {
      setShown(true);
      return;
    }
    setBusy(true);
    add(id, reader).then(({ data }) => {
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
    // The language it is in, said or detected.
    language,
    // The translation, while it is shown.
    translation: shown ? translation : null,
    busy,
    failed,
    translate,
    showOriginal: () => { setShown(false); },
  };
};

export default useTranslation;
