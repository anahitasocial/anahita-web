import axios from 'axios';

// The administrators' rules for sign-ups (roadmap row 190; anahita-services'
// docs/registration.md, "Who may sign up"): email domains and addresses
// refused, or sent to approval. `kind` is 'domains' or 'addresses'.

// A page of them; `q` narrows it to the names, addresses and notes.
const browse = (kind, { q = '', limit = 50, offset = 0 } = {}) => {
  return axios.get(`/signup-rules/${kind}`, {
    params: { q, limit, start: offset },
  });
};

// A domain: { domain, action, note }. An address: { address, action, note,
// days }, days 0 for good.
const add = (kind, rule) => {
  return axios.post(`/signup-rules/${kind}`, rule);
};

// A domain by its name, an address rule by its id.
const deleteItem = (kind, key) => {
  return axios.delete(`/signup-rules/${kind}/${encodeURIComponent(key)}`);
};

export default {
  browse,
  add,
  deleteItem,
};
