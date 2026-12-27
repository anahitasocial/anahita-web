import axios from 'axios';

// Posts translated into the reader's language, by the server's
// translation-service (anahita-services docs/translation.md). Optional: a
// server without it answers 404 or 502, and there is no Translate.

// What may be translated here: { from, to }, language tags without a
// region.
const languages = () => {
  return axios.get('/translations/languages');
};

// A post in a language: { title, content, altTexts, from, provider }.
const add = (postId, language) => {
  return axios.post('/translations', { postId, language });
};

export default {
  languages,
  add,
};
