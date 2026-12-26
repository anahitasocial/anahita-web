import axios from 'axios';

import federation from './federation';

// Where people on other servers are looked for.
export const REMOTE = 'remote';

// How many of each list are offered.
export const EACH = 6;

// Profiles or places named like what was typed, from several lists at
// once: 'people' and 'groups' for profiles here, 'locations' for places,
// and 'remote' for people on other servers, whom the site's search has:
// whoever somebody here followed or looked up. What each answers is what
// the viewer may see. A list that fails offers nothing, and the others
// are offered all the same. Used by NodesField and by New message.
const findNodes = (namespaces, q) => {
  const words = q.trim();
  return Promise.all(namespaces.map((namespace) => {
    const request = namespace === REMOTE ?
      axios.get('/search/', { params: { term: words, scope: 'actors', limit: EACH * 3 } }) :
      axios.get(`/${namespace}/`, { params: { q: words, limit: EACH } });

    return request
      .then((result) => {
        const found = result.data.data || [];
        if (namespace !== REMOTE) {
          return found;
        }
        // The search has this site's own too, which the other lists
        // give; only those from elsewhere are taken from it.
        return found.filter(federation.isRemote).slice(0, EACH);
      })
      .catch(() => {
        return [];
      });
  })).then((lists) => {
    return lists.flat();
  });
};

export default findNodes;
