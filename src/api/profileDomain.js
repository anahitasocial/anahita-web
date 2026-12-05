import axios from 'axios';

import utils from '../utils';

// A profile's verified domain, from syndication-service (anahita-services
// roadmap row 63): a person, a group or a channel proves it holds a domain
// by a TXT record at `_anahita.<domain>`, and a mark shows beside its name.
// The answer: { domain, display, state, recordName, token, fromFeed,
// verifiedAt, checkedAt, failingSince }; `state` is proving, verified,
// failing or lapsed. Setting and removing need a step-up first.
//
// Refusals say why as `error`: not_a_domain, domain_taken, has_feed,
// step_up_required.

const address = (profile) => {
  return `/${utils.node.getNamespace(profile)}/${profile.id}/domain`;
};

// 404 when it has none.
const read = (profile) => {
  return axios.get(address(profile));
};

// Starts proving a domain, or another in its place: a new token.
const set = (profile, domain) => {
  return axios.put(address(profile), { domain });
};

// Looks for the record now.
const check = (profile) => {
  return axios.post(`${address(profile)}/check`);
};

const remove = (profile) => {
  return axios.delete(address(profile));
};

export default {
  read,
  set,
  check,
  remove,
};
