import { combineReducers } from 'redux';
import createReducer from './create';

import admin from './admin';
import app from './app';
import composeTarget from './composeTarget';
import locations from './locations';
import locationsGraph from './locationsGraph';
import hashtags from './hashtags';
import lastPosted from './lastPosted';
import notifications from './notifications';
import notificationsUnread from './notificationsUnread';
import messagesUnread from './messagesUnread';
import search from './search';
import session from './session';
import socialgraph from './socialgraph';

// creators
import createActorAdmins from './actor/admins';
import createActorApps from './actor/apps';
import createActorFollowRequests from './actor/followRequests';
import createActorsReducer from './createActors';
import createMediaReducer from './createMedia';
import createFeed from './createFeed';

import DEFAULT_NODE from '../proptypes/NodeDefault';

const namespaces = {
  actors: [
    'people',
    'groups',
    'events',
    'channels',
  ],
  media: [
    'articles',
    // Posts gathered, in order (roadmap row 66): curation-service's,
    // in its kinds (utils/collectionKinds).
    'collections',
    'timelines',
    'notes',
    'photos',
    'topics',
    'videos',
  ],
  nodes: [
    'inbounds',
  ],
};

const reducers = {
  admin,
  app,
  composeTarget,
  locations,
  locationsGraph,
  hashtags,
  lastPosted,
  notifications,
  notificationsUnread,
  messagesUnread,
  search,
  session,
  socialgraph,
};

namespaces.actors.forEach((ns) => {
  if (ns === 'people') {
    reducers.likes = createActorsReducer('likes');
  }
  reducers[ns] = createActorsReducer(ns);
  if (ns !== 'people') {
    reducers[`${ns}Admins`] = createActorAdmins(`${ns}_admins`);
  }
  reducers[`${ns}Apps`] = createActorApps(`${ns}_apps`);
  reducers[`${ns}FollowRequests`] = createActorFollowRequests(`${ns}_follow_requests`);
});

namespaces.media.forEach((ns) => {
  reducers[ns] = createMediaReducer(ns);
});

namespaces.nodes.forEach((ns) => {
  reducers[ns] = createReducer(ns, DEFAULT_NODE);
});

reducers.feedLeaders = createFeed('feed_leaders');
reducers.feedActor = createFeed('feed_actor');
reducers.feedCustom = createFeed('feed_custom');

// No oauthClients entry, and no settingsAbout.
//
// Both were store slices nothing dispatched into. settingsAbout was fed
// by actions.settings.about.read(), which has never existed — the
// About tab threw on mount trying to call it. oauthClients went through
// createReducer, which normalises node-shaped browse payloads with
// pagination; OAuth clients are a short unpaginated list and the screen
// read them straight from the api instead.
//
// The settings tabs hold their lists in local state, the way the
// account screens hold passkeys, TOTP status and auth logs.

export default combineReducers(reducers);
