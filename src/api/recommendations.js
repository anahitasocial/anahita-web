import axios from 'axios';

// Suggestions of who to follow, from the installation's recommendation
// service.
//
// The service is optional. Where there is none the gateway answers with an
// error, and whoever asked takes that as there being no suggestions and
// draws nothing: see utils/recommendations.js#isAbsent.

// Who the viewer might follow, best first. `kind` is 'person' or 'group'.
const actors = ({ kind = 'person', limit = 10, context = 'home' } = {}) => {
  return axios.get('/recommendations/actors', { params: { kind, limit, context } });
};

// The hashtags on the most public posts lately, offered to somebody who
// has just joined to pick from.
const interests = ({ limit = 20 } = {}) => {
  return axios.get('/recommendations/interests', { params: { limit } });
};

const preferences = () => {
  return axios.get('/recommendations/preferences');
};

// Changes the choices sent, and leaves the others as they were.
const editPreferences = (choices) => {
  return axios.put('/recommendations/preferences', choices);
};

// The profiles the viewer said they were not interested in.
const dismissals = () => {
  return axios.get('/recommendations/dismissals');
};

// Not interested in this one.
const addDismissal = (actor) => {
  return axios.post('/recommendations/dismissals', { actorId: actor.id });
};

// Taking that back.
const deleteDismissal = (actor) => {
  return axios.delete(`/recommendations/dismissals/${actor.id}`);
};

// The posts related to a post, of any kind (roadmap row 215), each with
// why. A page of them, nine unless asked otherwise, best first;
// `kind: 'photo'` for the photo posts among them alone. `total` counts
// every kind.
const relatedPosts = (post, { start = 0, limit = 9, kind } = {}) => {
  return axios.get(`/recommendations/related/posts/${post.id}`, { params: { start, limit, kind } });
};

// A profile's similar profiles: three to a page unless asked otherwise, a
// hundred in all, with their `total`.
const similarProfiles = (actor, { start = 0, limit = 3 } = {}) => {
  return axios.get(`/recommendations/similar/profiles/${actor.id}`, { params: { start, limit } });
};

export default {
  actors,
  relatedPosts,
  similarProfiles,
  interests,
  preferences,
  editPreferences,
  dismissals,
  addDismissal,
  deleteDismissal,
};
