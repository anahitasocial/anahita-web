import slugify from 'slugify';
import { pluralize } from 'inflection';
import countryList from 'country-list';
import i18n from '../languages';
import federation from './federation';
import focal from './focal';
import {
  Node as NODE,
  Person as PERSON,
} from '../constants';

const {
  REGISTERED,
  ADMIN,
  SUPER_ADMIN,
} = PERSON.FIELDS.USERTYPE;

const OWNER_NAME_CHAR_LIMIT = 16;

const {
  TYPES,
} = NODE;

// A kind's word in addresses and tab names: its plural, as inflection
// makes it, but for a word that is the same in both. Audio is not counted:
// a profile's Audio tab, and an audio post at /audio/12-a-title/ (roadmap
// row 137), where inflection would say "audios".
const SAME_IN_PLURAL = ['audio'];

const pluralOf = (word) => {
  return SAME_IN_PLURAL.includes(word) ? word : pluralize(word);
};

// What video-service makes: a video post, and an audio post, which is read,
// edited and deleted at the same addresses of the API, under /videos/, and
// kept in the app's store with the videos.
const AUDIO_TYPE = 'node.medium.video-service.audio.v1';

const isAudio = (node) => {
  return Boolean(node) && node.type === AUDIO_TYPE;
};

const isActor = (node) => {
  return node.type ? node.type.includes('actor') : false;
};

const isPerson = (node) => {
  return node.type && node.type.includes('person');
};

// What a profile is read again by: a person by their handle, which is all
// GET /people/:username takes; a group or an event by its id. Settings
// cards that read a person by id were told 404 after every save, and said
// it had failed.
const readKeyOf = (actor) => {
  return isPerson(actor) ? actor.alias : actor.id;
};

// `personType`, camelCase, NOT the `person_type` the API sends.
//
// api/index.js camel-cases every response key on the way in and snake-cases
// every request key on the way out, so what the server calls person_type is
// personType by the time it reaches here.
//
// Easy to get wrong, and it was: the old name survived the transform untouched
// because camelCase('usertype') is 'usertype' — one word, nothing to convert —
// so nothing in the client ever had to know the rule. The first multi-word
// field to arrive broke it.
//
// And it breaks silently. An undefined field compares false against every
// level, so reading the wrong name raises nothing; it just makes everybody an
// ordinary member and removes the administration UI.
//
// Guarded against a missing actor: nobody is not an administrator. A caller
// that forgets to pass the viewer should lose the privilege, not take down
// the page it is rendering — the locations tab in the stepper did exactly
// that, dying on `undefined.personType` before it drew anything.
const isSuperAdmin = (actor) => {
  return Boolean(actor) && actor.personType === SUPER_ADMIN;
};

const isAdmin = (actor) => {
  return Boolean(actor) && [SUPER_ADMIN, ADMIN].includes(actor.personType);
};

const isRegistered = (actor) => {
  return Boolean(actor) && [SUPER_ADMIN, ADMIN, REGISTERED].includes(actor.personType);
};

const isMedium = (node) => {
  return node.type && node.type.includes('medium');
};

const isRepost = (node) => {
  return node.type && node.type.includes('repost');
};

const isCommentable = (medium) => {
  return TYPES.MEDIUM.includes(medium.type);
};

const isLikeable = (medium) => {
  return TYPES.MEDIUM.includes(medium.type);
};

const isSubscribable = (medium) => {
  return TYPES.MEDIUM.includes(medium.type);
};

const isFollowable = (actor) => {
  return isActor(actor);
};

const isLeadable = (actor) => {
  return isPerson(actor);
};

// What to call an actor, and what to put in their avatar when there is no
// picture.
//
// AN EMPTY NAME IS A NORMAL STATE, not a missing one. Signup does not ask for
// a display name — neither Mastodon nor Bluesky does — so a new account has
// only a handle until onboarding offers one, and both federation protocols
// expect exactly this: an ActivityPub consumer falls back from `name` to
// `preferredUsername`, ATProto from `displayName` to the handle.
//
// So does this. "Unknown" and "??" are reserved for an actor that genuinely
// is not there — a deleted author, a caller that passed nothing — which is a
// different thing and should not look the same.
//
// The alias is always present: it is the handle, it is NOT NULL in spirit, and
// it is what the profile URL is keyed on, so a person with neither is not
// addressable at all.
const getActorName = (actor) => {
  if (!actor) {
    return i18n.t('actor:unknown');
  }

  const name = (actor.name || '').trim();
  if (name) {
    return name;
  }

  return actor.alias || i18n.t('actor:unknown');
};

// Initials for an avatar placeholder.
//
// The given/family branch is gone with the fields. It also assumed the first
// two words are a first and last name, which is wrong for most of the world —
// taking the first letter of the first two words is no worse and no more
// presumptuous.
const getActorInitials = (actor) => {
  const name = getActorName(actor);

  // The fallback of the fallback. Only reached for an actor that is not
  // there, since getActorName returns the handle otherwise.
  if (!actor || name === i18n.t('actor:unknown')) {
    return '??';
  }

  // Letters and digits only, in any script: "Alice (lab)" is AL, not A(.
  // A word with neither in it, such as "&" or "-", is not a word here.
  const words = name.trim().split(/\s+/)
    .map((word) => {
      return word.match(/[\p{L}\p{N}]/gu) || [];
    })
    .filter((letters) => {
      return letters.length > 0;
    });

  if (words.length > 1) {
    return `${words[0][0]}${words[1][0]}`.toUpperCase();
  }
  if (words.length === 1) {
    return words[0].slice(0, 2).join('').toUpperCase();
  }

  // A name with no letter in it at all: whatever it starts with.
  return Array.from(name.trim()).slice(0, 2).join('').toUpperCase();
};

// A person is an actor; there is nothing person-specific about initials any
// more now that the name is one field.
const getPersonInitials = (person) => {
  return getActorInitials(person);
};

// A person is an actor. Kept as its own name because call sites read better
// for it, not because the behaviour differs.
const getPersonName = (person) => {
  return getActorName(person);
};

const getAddress = (node) => {
  const fields = [];

  if (node.address) {
    fields.push(node.address);
  }

  if (node.city) {
    fields.push(node.city);
  }

  if (node.stateProvince) {
    fields.push(node.stateProvince);
  }

  if (node.postalCode) {
    fields.push(node.postalCode);
  }

  if (node.country) {
    fields.push(countryList.getName(node.country));
  }

  return fields.join(', ');
};

const getAuthor = (node) => {
  return node.author || {
    id: null,
    name: i18n.t('actor:unknown'),
    type: TYPES.ACTOR.PERSON,
    imageURL: {},
  };
};

// Where a profile photo's or a cover's subject is, as CSS object-position
// (utils/focal, roadmap row 136): every crop of it keeps it in view.
const getAvatarPosition = (node) => {
  return focal.position(focal.pointOf(node && node.avatarUrls));
};

const getCoverPosition = (node) => {
  return focal.position(focal.pointOf(node && node.coverUrls));
};

const getCoverURL = (node, size = 'medium') => {
  return node.coverUrls && node.coverUrls[size] && node.coverUrls[size].url;
};

const getOwnerName = (node) => {
  if (!node || !node.owner || !node.owner.name) {
    return '';
  }

  const { name } = node.owner;
  if (name.length > OWNER_NAME_CHAR_LIMIT) {
    return `${name.substring(0, OWNER_NAME_CHAR_LIMIT)}...`;
  }
  return name;
};

const getPortraitURL = (node, size = 'medium') => {
  const path = node.portraitUrls && node.portraitUrls[size] && node.portraitUrls[size].url;

  if (path) {
    return path.substring(0, 4) === 'http' ? path : new URL(path, process.env.REACT_APP_API_BASE_URL).href;
  }

  return '';
};

// Descending by pixel width. 'square' is left out: it is a centre crop, so it
// is not a stand-in for a size that is missing. 'original' is the untouched
// upload — measured between 1MB and 7.7MB on live photos — so it sits last as
// a guaranteed-present last resort, not as a size worth reaching for.
const PORTRAIT_SIZE_LADDER = [
  'xxlarge',
  'xlarge',
  'large',
  'medium',
  'small',
  'original',
];

// The API advertises every size for every photo — it formats each URL from the
// filename and never checks that the derivative was actually generated — so an
// advertised size can still 404. Nothing short of requesting one tells us which
// are real, so return the wanted size followed by the smaller ones and let the
// caller step down as the img element reports each failure.
const getPortraitURLs = (node, size = 'medium') => {
  const start = PORTRAIT_SIZE_LADDER.indexOf(size);
  const fallbacks = start > -1 ? PORTRAIT_SIZE_LADDER.slice(start + 1) : [];
  const urls = [size, ...fallbacks].map((candidate) => {
    return getPortraitURL(node, candidate);
  });

  return urls.filter((url, index) => {
    return url && urls.indexOf(url) === index;
  });
};

const getAvatarURL = (node, size = 'medium') => {
  const path = node.avatarUrls && node.avatarUrls[size] && node.avatarUrls[size].url;

  if (path) {
    return path.substring(0, 4) === 'http' ? path : new URL(path, process.env.REACT_APP_API_BASE_URL).href;
  }

  return '';
};

/*
* @TODO add support for array of objects
*/
const getStoryObjectName = (story) => {
  return story.object && (story.object.name || story.object.title);
};

const getStorySubject = (story) => {
  return story.subject || {
    id: null,
    name: i18n.t('actor:unknown'),
    type: TYPES.ACTOR.PERSON,
    imageURL: {},
  };
};

// readIdentifier is what a namespace's READ endpoint expects in the path.
//
// People are addressed by their username — person-service registers
// GET /people/:username — while a group is addressed by its numeric id.
// Passing an id for a person 404s from a lookup that searched for a username
// spelled "51".
//
// Not hypothetical: re-reading an actor after a successful enable/disable did
// exactly this. The PATCH returned 200 and the change was written, then the
// refresh 404ed and the card reported a failure for something that had worked.
//
// A person's alias IS their username — EditUsername writes both together — so
// the alias is the right value rather than a second field to keep in step.
// getURL below encodes the same split for links; this is the API half of it.
const readIdentifier = (node, namespace) => {
  if (!node) {
    return undefined;
  }

  return namespace === 'people' ? node.alias : node.id;
};

// Where a profile's page is, by its kind: /people/ana/, /groups/12-garden/.
// Its settings and the like are under this.
const getKindURL = (node) => {
  if (node && node.id && node.type) {
    const service = pluralOf(node.type.split('.')[3]);
    let slug = '';

    if (['people', 'hashtags'].includes(service)) {
      slug = node.alias;
    } else if (node.alias) {
      slug = `${node.id}-${slugify(node.alias)}`;
    } else {
      slug = node.id;
    }

    return `/${service}/${slug}/`;
  }

  return '/';
};

// Where something is read. A profile of any kind is at its alias, /@ana/,
// as it is known on the fediverse (@ana@example.org); somebody on another
// server at theirs, /@ana@mastodon.social/. Anything else at its kind's
// address.
const getURL = (node) => {
  // A chat, kept in message-service and no node, is read in Messages.
  if (node && node.id && node.type === 'chat') {
    return `/messages/${node.id}`;
  }
  if (node && node.id && node.type && node.type.includes('.actor.') && node.alias) {
    return `/@${node.alias}/`;
  }
  return getKindURL(node);
};

const getServiceName = (node) => {
  return node.type.split('.')[2];
};

// The namespace of the store and of the API a node is in. An audio post's is
// video-service's, `videos` (see isAudio above).
const getNamespace = (node) => {
  if (isAudio(node)) {
    return 'videos';
  }
  const entityName = node.type.split('.')[3];
  return pluralize(entityName);
};

const getSupportedMimetypes = (namespace) => {
  switch (namespace) {
    case 'photos':
      return [
        'image/jpeg',
        'image/png',
        'image/webp',
        'image/heic',
        'image/heif',
        'image/avif',
      ];
    default:
      return [];
  }
};

// The composers this viewer may use on the actor's profile.
//
// The server answers it as authorized.composers on every person and group it
// returns, from the check the media services enforce when a post is created.
// This used to be worked out here and was wrong in four ways: it read any
// permission in a service as the composer's own (a follower allowed to like
// was offered articles), knew only followers and admins, trusted a group flag
// that said everybody administered every group, and offered everything on a
// service with no permissions. Read from the server it cannot drift.
//
// Missing means none: every person and group response carries the list.
const getComposers = (actor) => {
  const composers = actor && actor.authorized && actor.authorized.composers;

  return Array.isArray(composers) ? composers : [];
};

// Updated utility function - replaces getEnabledFeatures
const getEnabledNodeTypes = (actor) => {
  if (!actor.features) return [];

  const specialServices = ['feed-service', 'socialgraph-service'];

  return actor.features
    .filter((feature) => {
      return feature.enabled;
    })
    .sort((a, b) => {
      return a.ordering - b.ordering;
    })
    .flatMap((feature) => {
      // Special services don't have node_types, skip them here
      if (specialServices.includes(feature.service)) {
        return [];
      }
      // Return the node_types for content services
      return feature.node_types || [];
    });
};

// What there can be on the profile of somebody on another server: what
// was posted, their notes, and their photos, which is what a post of
// theirs with pictures is here. Their articles and videos are not taken in
// from there, so those lists would be empty for ever and say that the
// person has none. Each comes back here when it is taken in. Their
// collections and timelines are, from the fediverse, and are a tab when
// some are kept here (`kept`, useKeptTabs).
const REMOTE_TABS = ['feed', 'notes', 'photos'];

const getActorFeatureTabs = (actor, kept = []) => {
  if (!actor.features) return [];

  const remote = federation.isRemote(actor);

  // An event from another server has none: nothing is posted on it here,
  // and what is posted on it there stays there (roadmap row 200).
  if (remote && typeof actor.type === 'string' && actor.type.includes('.event.')) {
    return [];
  }

  // Who follows whom has no tab: it opens from the number of followers
  // under the profile's name. See actors/Read/SocialgraphMeta.
  const directMappings = {
    'feed-service': ['feed'],
    'socialgraph-service': [],
  };

  return actor.features
    .filter((feature) => {
      return feature.enabled;
    })
    .sort((a, b) => {
      return a.ordering - b.ordering;
    })
    .flatMap((feature) => {
      if (directMappings[feature.service]) {
        return directMappings[feature.service];
      }
      return (feature.nodeTypes || []).map((nodeType) => {
        return pluralOf(nodeType);
      });
    })
    .filter((tab) => {
      return !remote || REMOTE_TABS.includes(tab) || kept.includes(tab);
    });
};

const mergeNodes = (node, current, ignore) => {
  return Object.keys(node).reduce((acc, field) => {
    if (!ignore.includes(field)) {
      acc[field] = node[field];
    }
    return acc;
  }, { ...current });
};

export default {
  isActor,
  isAudio,
  isPerson,
  readKeyOf,
  isSuperAdmin,
  isAdmin,
  isRegistered,
  isMedium,
  isRepost,
  isCommentable,
  isLikeable,
  isSubscribable,
  isFollowable,
  isLeadable,
  getServiceName,
  getPersonInitials,
  getActorName,
  getPersonName,
  getActorInitials,
  getAddress,
  getAuthor,
  getAvatarURL,
  getAvatarPosition,
  getCoverURL,
  getCoverPosition,
  getOwnerName,
  getPortraitURL,
  getPortraitURLs,
  getStoryObjectName,
  getStorySubject,
  getSupportedMimetypes,
  getURL,
  readIdentifier,
  getNamespace,
  pluralOf,
  getKindURL,
  getComposers,
  getEnabledNodeTypes,
  getActorFeatureTabs,
  mergeNodes,
};
