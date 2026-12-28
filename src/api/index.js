/* eslint-disable no-underscore-dangle */
import axios from 'axios';
import { singularize } from 'inflection';
import _ from '../utils/lodash';
import createApi, { browseOwned } from './create';
import createActor from './actor';
import photos from './photos';
import pins from './pins';
import quotes from './quotes';
import replies from './replies';
import warnings from './warnings';
import wordFilters from './wordFilters';
import saved from './saved';
import messages from './messages';
import citations from './citations';
import collections from './collections';
import collectionKinds from '../utils/collectionKinds';
import searchPreferences from './searchPreferences';
import oldPosts from './oldPosts';
import reposts from './reposts';
import graphAccess from './graphAccess';
import searchEngines from './searchEngines';
import cameraDetails from './cameraDetails';
import serverBlocks from './serverBlocks';

import agreements from './agreements';
import site from './site';
import spam from './spam';
import rules from './rules';
import peopleTags from './peopleTags';
import authLogs from './authLogs';
import avatar from './avatar';
import cover from './cover';
import abuseReports from './abuseReports';
import accounts from './accounts';
import email from './email';
import username from './username';
import eventDetails from './events';
import feed from './feed';
import customFeeds from './customFeeds';
import federation from './federation';
import recommendations from './recommendations';
import hashtags from './hashtags';
import is from './is';
import likes from './likes';
import locations from './locations';
import node from './node';
import nodeInfo from './nodeInfo';
import notifications from './notifications';
import notificationsSub from './notifications/sub';
import onboarding from './onboarding';
import oauthClients from './oauthClients';
import oauthSigningKeys from './oauthSigningKeys';
import openidConfiguration from './openidConfiguration';
import invites from './invites';
import signupRequests from './signupRequests';
import signupRules from './signupRules';
import moderationLog from './moderationLog';
import password from './password';
import reauth from './reauth';
import repost from './feed/repost';
import session from './session';
import socialgraph from './socialgraph';
import handles from './handles';
import channelConnect from './channelConnect';
import profileDomain from './profileDomain';
import inbounds from './inbounds';
import tagGraph from './tag_graph';
import totp from './totp';
import api from '../utils/api';
import webauthn from './webauthn';
import translations from './translations';

axios.defaults.baseURL = process.env.REACT_APP_API_BASE_URL;
axios.defaults.withCredentials = true;
axios.defaults.maxRedirects = 0;

const convertFormDataKey = (key) => {
  // Convert camelCase parts while preserving bracket structure
  return key.replace(/[^[\]]+/g, (match) => {
    return _.snakeCase(match);
  });
};

// Snake case request interceptor (keep)
axios.interceptors.request.use((config) => {
  let { data } = config;

  if (data instanceof FormData) {
    const newFormData = new FormData();
    Array.from(data.entries()).forEach(([key, value]) => {
      newFormData.append(convertFormDataKey(key), value);
    });
    data = newFormData;
  } else if (data && typeof data === 'object') {
    data = api.snakeCaseKeys(data);
  }

  return { ...config, data };
});

// Camel case response interceptor (keep)
axios.interceptors.response.use(
  (response) => {
    if (response.data && response.config.baseURL === axios.defaults.baseURL) {
      return {
        ...response,
        data: api.camelCaseKeys(response.data),
      };
    }
    return response;
  },
  (error) => {
    if (error.response && error.response.data && error.config.baseURL === axios.defaults.baseURL) {
      const updatedError = { ...error };
      updatedError.response = {
        ...error.response,
        data: api.camelCaseKeys(error.response.data),
      };
      return Promise.reject(updatedError);
    }
    return Promise.reject(error);
  },
);

const namespaces = {
  actors: [
    'groups',
    'events',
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
  nodes: [
    'search',
  ],
};

const apis = {
  authLogs,
  avatar,
  agreements,
  site,
  spam,
  rules,
  peopleTags,
  cover,
  // What only an event has. The `events` namespace below is the event as
  // an actor, like `groups`.
  eventDetails,
  feed_leaders: feed.leaders,
  feed_actor: feed.actor,
  // A custom feed's posts, in the store as the other feeds are.
  feed_custom: { browse: customFeeds.browse },
  customFeeds,
  federation,
  recommendations,
  handles,
  // Connecting a website. The `channels` namespace below is the channel as an
  // actor, like `groups`.
  channelConnect,
  profileDomain,
  hashtags,
  is,
  likes,
  locations,
  node,
  nodeInfo,
  messages,
  notifications,
  notificationsSub,
  onboarding,
  oauthClients,
  oauthSigningKeys,
  openidConfiguration,
  invites,
  signupRequests,
  signupRules,
  moderationLog,
  password,
  reauth,
  pins,
  quotes,
  replies,
  repost,
  saved,
  citations,
  searchPreferences,
  oldPosts,
  reposts,
  graphAccess,
  searchEngines,
  cameraDetails,
  serverBlocks,
  session,
  socialgraph,
  inbounds,
  tagGraph,
  totp,
  webauthn,
  abuseReports,
  accounts,
  email,
  username,
  warnings,
  wordFilters,
  translations,
};

namespaces.actors.forEach((ns) => {
  apis[ns] = {
    ...createApi(ns),
    [singularize(ns)]: createActor(ns),
  };
});

namespaces.media.forEach((ns) => {
  apis[ns] = {
    ...createApi(ns),
    browse: browseOwned(ns),
    [singularize(ns)]: createApi(ns),
  };
});

// A photo post is made from images uploaded one at a time, which the
// other kinds of post have no need of.
apis.photos = {
  ...apis.photos,
  ...photos,
  photo: {
    ...apis.photos.photo,
    ...photos,
  },
};

// What only a collection has, of every kind: the posts in it.
collectionKinds.NAMESPACES.forEach((ns) => {
  apis[ns] = {
    ...apis[ns],
    ...collections(ns),
  };
});

namespaces.nodes.forEach((ns) => {
  apis[ns] = createApi(ns);
});

// How many each tab of the search page finds, all five in one request:
// { all, actors, posts, media, feeds }.
apis.search.counts = (params) => {
  return axios.get('/search/counts', { params });
};

export default apis;
