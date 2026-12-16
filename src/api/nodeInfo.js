import publicClient from './publicClient';

// NodeInfo — what this installation says about itself.
//
// http://nodeinfo.diaspora.software/protocol.html
//
// Two hops by protocol: the well-known document is a list of links, and a
// consumer follows the schema version it understands. Other servers do, and
// so does this app when it has to. It asks its own server's API for the
// document first: the app is this server's own, and the services serve the
// document there as well as at the address the list gives (auth-service's
// host). That is one request on the connection the app already has open,
// where the two hops were two, the second to another host (about 0.13 s
// on a first visit to banu.io, and every page waits for it:
// routes/MembersOnlyGate.jsx). Should the document not be there, the two
// hops are followed as before, so a server that has moved it still works.
//
// This is where "can somebody sign up here?" is answered. It replaces
// REACT_APP_SIGNUP_CLOSED, which was an opinion held by the browser: it hid a
// tab while the endpoint behind it stayed open to anybody who looked.

const SCHEMA_2_1 = 'http://nodeinfo.diaspora.software/ns/schema/2.1';

const discover = () => {
  return publicClient.get('/.well-known/nodeinfo').then((response) => {
    const links = (response.data && response.data.links) || [];
    const link = links.find((candidate) => {
      return candidate.rel === SCHEMA_2_1;
    });

    if (!link) {
      throw new Error('no NodeInfo 2.1 document is published');
    }

    return publicClient.get(link.href);
  });
};

const read = () => {
  return publicClient.get('/nodeinfo/2.1')
    .then((response) => {
      if (!response.data || response.data.version !== '2.1') {
        throw new Error('not a NodeInfo 2.1 document');
      }
      return response;
    })
    .catch(() => {
      return discover();
    });
};

export default {
  read,
};
