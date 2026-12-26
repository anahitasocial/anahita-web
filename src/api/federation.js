import axios from 'axios';
import federation from '../utils/federation';

// Being on the fediverse: found and followed from Mastodon and the other
// servers that speak ActivityPub. And reading Bluesky, which is a service
// of its own.
//
// Each service is optional. Where there is none the gateway answers with an
// error, and whoever asked takes that as there being no fediverse here and
// draws nothing: see utils/federation.js#isAbsent.

// Whether other servers may list the viewer and find them: `{ discoverable }`,
// `{ indexable }` or both. Theirs, or with a website, its administrators'.
const editListing = (listing, profile = null) => {
  const params = profile && profile.id ? { person_id: profile.id } : undefined;
  return axios.put('/activitypub/settings', listing, { params });
};

// Whether the viewer is on the fediverse, whether they could be, and what
// they are or would be called there.
//
// With a person, it is asked about them: for themselves, or for an
// administrator, who can read it and not change it.
const settings = (person) => {
  const params = person && person.id ? { person_id: person.id } : undefined;
  return axios.get('/activitypub/settings', { params });
};

// The viewer's own choice, or, with a website, its administrators'.
const editEnabled = (enabled, profile = null) => {
  const params = profile && profile.id ? { person_id: profile.id } : undefined;
  return axios.put('/activitypub/settings', { enabled: Boolean(enabled) }, { params });
};

// Somebody on another server, by their handle (@alice@mastodon.example,
// alice.bsky.social) or the address of their profile. The answer is the
// person, kept here. Which service is asked is told by how the handle is
// written: see utils/federation.js#lookupKind.
const lookup = (query) => {
  const service = federation.lookupKind(query) === federation.ATPROTO ? 'atproto' : 'activitypub';
  return axios.get(`/${service}/lookup`, { params: { q: query } });
};

// The viewer's own Bluesky account, connected or not: what they do here to
// things from Bluesky is done there as it. Where the installation does not
// write to Bluesky, the answer is an error, taken for there being nothing
// to show.
//
// `profileId`, when given, is a website the viewer looks after: its own
// Bluesky account, which its notes are posted to.
const forProfile = (profileId) => {
  return profileId ? { params: { profile_id: profileId } } : {};
};

const blueskySettings = (profileId = 0) => {
  return axios.get('/atproto/settings', forProfile(profileId));
};

// `appPassword` is a password made for an app, on Bluesky. The server
// exchanges it for a token and does not keep it.
const connectBluesky = ({ handle, appPassword }, profileId = 0) => {
  return axios.put('/atproto/settings', { handle, app_password: appPassword }, forProfile(profileId));
};

const disconnectBluesky = (profileId = 0) => {
  return axios.delete('/atproto/settings', forProfile(profileId));
};

// Follows here the accounts the viewer's Bluesky account follows already.
// It is begun and not waited for: a long list takes minutes.
//
// `limit` is how many, beginning with the ones followed most lately.
const importBlueskyFollows = (limit) => {
  return axios.post('/atproto/settings/import-follows', { limit });
};

// What that would do, before it is done: how many accounts the viewer
// follows on Bluesky, and the most that are followed here in one go.
const previewBlueskyFollows = () => {
  return axios.get('/atproto/settings/import-follows');
};

// Makes whoever follows the Bluesky account a follower here, as they are
// there: the viewer's, or a website's they look after. Begun and not
// waited for; nobody is told of each one.
const importBlueskyFollowers = (profileId = 0) => {
  return axios.post('/atproto/settings/import-followers', {}, forProfile(profileId));
};

// How far each import from Bluesky has got, the viewer's or a website's:
// `{ followers, follows }`, each `{ state, done, total, added }` or null.
const blueskyImportProgress = (profileId = 0) => {
  return axios.get('/atproto/settings/import-progress', forProfile(profileId));
};

// How many follow that account on Bluesky, and the most brought here in
// one go.
const previewBlueskyFollowers = (profileId = 0) => {
  return axios.get('/atproto/settings/import-followers', forProfile(profileId));
};

// Somebody on another server, as their profile is opened: on the
// fediverse read again from their server when what was kept of them is
// more than an hour old, `refreshed` (roadmap row 130); on both networks,
// when nobody here follows them, their three latest posts read, `kept`
// and `done` (roadmap row 218). Asked of whichever service they came
// through.
const refreshPerson = (person) => {
  const service = (person.uri || '').startsWith('at://') ? 'atproto' : 'activitypub';
  return axios.post(`/${service}/people/${person.id}/refresh`);
};

// The pictures of a post from another server, copied here again after
// they were removed for its age. Asked of whichever service the post came
// through, which is told by its address.
const restorePictures = (medium) => {
  const service = (medium.uri || '').startsWith('at://') ? 'atproto' : 'activitypub';
  return axios.post(`/${service}/posts/${medium.id}/pictures`);
};

// The replies of a thread from another server, read from where it began
// (roadmap row 217), by its post or a reply in it: `{ kept, done }`, how
// many were kept that were not here, and whether the reading is over.
// Asked of whichever service the post came through.
const refreshThread = (post) => {
  const service = (post.uri || '').startsWith('at://') ? 'atproto' : 'activitypub';
  return axios.post(`/${service}/threads/${post.id}/refresh`);
};

// The servers this installation refuses, nothing taken from them or sent to
// them, and those it limits (roadmap row 210): their posts reach only those
// who follow their profiles, and a follow from them waits for approval.
// Each with its `severity`, `refuse` or `limit`. For super administrators,
// in the server's settings.
//
// A page at a time, by name: an installation that takes somebody else's
// list of servers to refuse has thousands. `q` narrows it to the names and
// reasons it is found in.
const blocks = ({ q = '', limit = 50, offset = 0 } = {}) => {
  return axios.get('/activitypub/blocks', {
    params: { q, limit, start: offset },
  });
};

// `domain` may be typed as a name, an address or a handle; the server keeps
// the name. A server on the list already is changed to this severity.
const addBlock = ({ domain, reason = '', severity = 'refuse' }) => {
  return axios.post('/activitypub/blocks', { domain, reason, severity });
};

const deleteBlock = (domain) => {
  return axios.delete(`/activitypub/blocks/${encodeURIComponent(domain)}`);
};

// Servers refused from a file, Mastodon's CSV or one name a line (roadmap
// row 108): looked at first, when `apply` is false, and nothing changes;
// the answer says how many are new to refuse, new to limit (Mastodon's
// `silence`), on the list already, left out for their severity, and not
// names, with a few of each.
const importBlocks = (file, apply = false) => {
  const form = new FormData();
  form.append('file', file);
  if (apply) {
    form.append('apply', 'true');
  }
  return axios.post('/activitypub/blocks/import', form);
};

// The list as Mastodon's CSV, to share or to take to another server.
const exportBlocks = () => {
  return axios.get('/activitypub/blocks/export', { responseType: 'blob' });
};

// The servers this installation alone federates with while only chosen
// servers are (roadmap row 209), and `only`, whether they are: a page at a
// time, by name. `bsky.app` is Bluesky, as a whole.
const allows = ({ q = '', limit = 50, offset = 0 } = {}) => {
  return axios.get('/activitypub/allows', {
    params: { q, limit, start: offset },
  });
};

const addAllow = (domain) => {
  return axios.post('/activitypub/allows', { domain });
};

// Refused with `allowlist_last` for the last one while only these are.
const deleteAllow = (domain) => {
  return axios.delete(`/activitypub/allows/${encodeURIComponent(domain)}`);
};

// Refused with `allowlist_empty` while no server is allowed.
const editOnlyAllowed = (only) => {
  return axios.put('/activitypub/allows/only', { only });
};

// The accounts on other networks refused one by one, on the fediverse
// and on Bluesky (anahita-services' docs/federation.md, "Accounts that are
// refused"). For administrators. Newest first, a page at a time.
const refusedAccounts = ({ q = '', limit = 50, offset = 0 } = {}) => {
  return axios.get('/activitypub/refused-accounts', {
    params: { q, limit, start: offset },
  });
};

// Who from other networks is kept here. For administrators: these people did
// not ask to be listed. Newest first, a page at a time.
const knownProfiles = ({ q = '', limit = 50, offset = 0 } = {}) => {
  return axios.get('/activitypub/known-profiles', {
    params: { q, limit, start: offset },
  });
};

// A profile kept here, by `actorId`, or any account by `address`: a
// handle, an address or a DID. What is here of it is removed.
const refuseAccount = ({ actorId = 0, address = '', reason = '' }) => {
  return axios.post('/activitypub/refused-accounts', actorId ?
    { actor_id: actorId, reason } :
    { address, reason });
};

const letAccountBack = (id) => {
  return axios.delete(`/activitypub/refused-accounts/${encodeURIComponent(id)}`);
};

// Moving one's own account (roadmap row 124, part 3). The old accounts the
// viewer's also is, which another server checks before it lets them move
// here: `{ also_known_as: [{ uri, handle }] }`.
const aliases = () => {
  return axios.get('/activitypub/aliases');
};

// Names them, by handle, in place of those before. 404 with `alias`
// naming one that could not be found.
const editAliases = (handles) => {
  return axios.put('/activitypub/aliases', { also_known_as: handles });
};

// Whether the viewer's account moved: `{ moved_to, moved_at, may_move_at }`.
const moveStatus = () => {
  return axios.get('/activitypub/move');
};

// Moves it to an account elsewhere that names it. 403 step_up_required
// until the viewer has just proved who they are.
const move = (to) => {
  return axios.post('/activitypub/move', { to });
};

// Takes the viewer's move back: the account is whole again, and the new
// account may then move back to it, bringing the followers.
const comeBack = () => {
  return axios.delete('/activitypub/move');
};

// Where somebody from another server, not signed in here, is sent to act on
// a profile or a post here from their own server (roadmap row 134): its
// `url`, or, with none, the `address` to search for there.
const intent = (handle, nodeId) => {
  return axios.get('/activitypub/intent', { params: { handle, node_id: nodeId } });
};

export default {
  settings,
  intent,
  comeBack,
  aliases,
  editAliases,
  moveStatus,
  move,
  editEnabled,
  editListing,
  knownProfiles,
  lookup,
  restorePictures,
  refreshThread,
  refreshPerson,
  blueskySettings,
  connectBluesky,
  disconnectBluesky,
  importBlueskyFollows,
  previewBlueskyFollows,
  importBlueskyFollowers,
  previewBlueskyFollowers,
  blueskyImportProgress,
  blocks,
  addBlock,
  deleteBlock,
  importBlocks,
  exportBlocks,
  allows,
  addAllow,
  deleteAllow,
  editOnlyAllowed,
  refusedAccounts,
  refuseAccount,
  letAccountBack,
};
