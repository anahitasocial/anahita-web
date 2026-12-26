import { singularize } from 'inflection';
import apis from '../api';

import createAction from './create';
import createGraphAction from './createGraph';
import createActorFollowRequests from './actor/followRequests';
import createActorAdminsAction from './actor/admins';
import admin from './admin';
import app from './app';
import likes from './likes';
import session from './session';
import socialgraph from './socialgraph';
import inbounds from './inbound';

const namespaces = {
  actors: [
    'groups',
    // An event is an actor like a group, with a time and a place.
    'events',
    // A channel: a profile its admins post on, looked after as a group is,
    // which may read a website's feed (api/channelConnect).
    'channels',
    'people',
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
  tags: [
    'hashtags',
    'locations',
  ],
  nodes: [
    'search',
  ],
  feeds: [
    'feed_leaders',
    'feed_actor',
    'feed_custom',
  ],
};

const actions = {
  admin,
  app,
  likes,
  session,
  socialgraph,
  inbounds,
};

namespaces.actors.forEach((namespace) => {
  const api = apis[namespace][singularize(namespace)];
  actions[namespace] = {
    ...createAction(namespace)(apis[namespace]),
    followRequests: createActorFollowRequests(namespace)(api.followRequests),
    settings: {
      access: createAction(`${namespace}_access`)(api.access),
      admins: createActorAdminsAction(`${namespace}_admins`)(api.admins),
      apps: createAction(`${namespace}_apps`)(api.apps),
      // Under the actor's own namespace, not a `${namespace}_features` one:
      // the response is the whole actor, and landing it as an ordinary
      // EDIT_SUCCESS replaces the current actor in the store, so the
      // composers and profile tabs that read actor.features follow the save.
      features: createAction(namespace)({ edit: api.features.edit }),
    },
  };
});

namespaces.media.forEach((namespace) => {
  const api = apis[namespace][singularize(namespace)];
  actions[namespace] = {
    ...createAction(namespace)(apis[namespace]),
    likes: likes(namespace)(apis.likes),
    access: createAction(`${namespace}_access`)(api.access),
  };
});

namespaces.tags.forEach((namespace) => {
  actions[namespace] = createAction(namespace)(apis[namespace]);
});

namespaces.nodes.forEach((namespace) => {
  actions[namespace] = createAction(namespace)(apis[namespace]);
});

namespaces.feeds.forEach((namespace) => {
  actions[namespace] = {
    ...createAction(namespace)(apis[namespace]),
    // What was posted since the feed was opened, put at its head.
    prepend: (nodes) => {
      return { type: `${namespace.toUpperCase()}_BROWSE_PREPEND`, nodes };
    },
    likes: likes(namespace)(apis.likes),
    reposts: createAction('reposts')(apis.reposts),
  };
});

actions.locationsGraph = createGraphAction('locations')(apis.tagGraph);

// What waits in Messages (reducers/messagesUnread.js), counted by
// message-service.
actions.messagesUnread = {
  set: ({ chats, requests, asking }) => {
    return {
      type: 'MESSAGES_UNREAD_SET', chats, requests, asking,
    };
  },
  reset: () => {
    return { type: 'MESSAGES_UNREAD_RESET' };
  },
  // Asks again now, after the viewer read or answered something.
  refresh: () => {
    return (dispatch) => {
      return apis.messages.unread().then(({ data }) => {
        dispatch(actions.messagesUnread.set(data || {}));
      }).catch(() => {
        // The next check will tell.
      });
    };
  },
};

actions.notifications = {
  ...createAction('notifications')(apis.notifications),
  // Mark all read: every one of the viewer's, then the list and the bell.
  readAll: () => {
    return (dispatch) => {
      return apis.notifications.editAll().then(() => {
        dispatch({ type: 'NOTIFICATIONS_READ_ALL' });
        dispatch({ type: 'NOTIFICATIONS_UNREAD_LESS', by: Number.MAX_SAFE_INTEGER });
      });
    };
  },
  // The bell's count (reducers/notificationsUnread.js).
  unread: {
    set: (count, newestAt) => {
      return { type: 'NOTIFICATIONS_UNREAD_SET', count, newestAt };
    },
    less: (by = 1) => {
      return { type: 'NOTIFICATIONS_UNREAD_LESS', by };
    },
    reset: () => {
      return { type: 'NOTIFICATIONS_UNREAD_RESET' };
    },
  },
};

// Where the + button posts (reducers/composeTarget.js).
actions.composeTarget = {
  set: (actor) => {
    return { type: 'COMPOSE_TARGET_SET', actor };
  },
  // The home page: the viewer's own profile.
  home: () => {
    return { type: 'COMPOSE_TARGET_SET', actor: { id: 'home', home: true } };
  },
  clear: (id) => {
    return { type: 'COMPOSE_TARGET_CLEAR', id };
  },
};

export default actions;
