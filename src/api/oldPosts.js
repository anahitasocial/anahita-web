import axios from 'axios';

// A person's choice to delete their old posts (roadmap row 132): theirs
// alone. `choice` is { afterDays, keep: ['pinned', 'saved', 'articles',
// 'interactions'], minInteractions }.

// Their choice, with how many posts it takes by this time tomorrow. Given a
// choice, that one is counted, and nothing is saved. Its keys are written
// as the server reads them: a query is not turned to snake case.
const read = (personId, choice = null) => {
  if (!choice) {
    return axios.get(`/people/${personId}/old-posts`);
  }
  const query = new URLSearchParams();
  query.append('after_days', String(choice.afterDays));
  (choice.keep || []).forEach((each) => {
    query.append('keep', each);
  });
  if (choice.minInteractions) {
    query.append('min_interactions', String(choice.minInteractions));
  }
  return axios.get(`/people/${personId}/old-posts?${query.toString()}`);
};

// Saves the whole choice; changed, it starts a day later.
const edit = (personId, choice) => {
  return axios.patch(`/people/${personId}/old-posts`, choice);
};

export default {
  read,
  edit,
};
