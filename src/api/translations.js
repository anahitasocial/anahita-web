import axios from 'axios';

// Posts and profiles translated into the reader's language, by the server's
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

// A profile's About text in a language: { content, from, provider }.
const addProfile = (profileId, language) => {
  return axios.post('/translations/profiles', { profileId, language });
};

// The language of each post and profile named that the server knows, said
// or detected: [{ id, language }].
const detections = (ids) => {
  return axios.get('/translations/detections', { params: { ids: ids.join(',') } });
};

export default {
  languages,
  add,
  addProfile,
  detections,
};
