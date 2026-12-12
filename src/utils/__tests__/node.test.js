/**
 * @jest-environment node
 */
/* eslint-env jest */
import node from '../node';

// The read endpoints do not agree on what identifies an actor: person-service
// registers GET /people/:username, group-service GET /groups/:id. Passing the
// wrong one 404s from a lookup that searched for a username spelled "51".
//
// That happened: re-reading an actor after a successful enable/disable used
// the id for a person. The PATCH returned 200 and the change was written, then
// the refresh 404ed and the card reported a failure for something that had
// worked — the worst shape of bug, because the state on screen disagreed with
// the state in the database.
describe('readIdentifier', () => {
  const person = { id: 51, alias: 'snoble', type: 'node.actor.person-service.person.v1' };
  const group = { id: 42242, alias: 'anahita-project', type: 'node.actor.group-service.group.v1' };

  it('addresses a person by their username', () => {
    expect(node.readIdentifier(person, 'people')).toBe('snoble');
  });

  it('addresses a group by its id', () => {
    expect(node.readIdentifier(group, 'groups')).toBe(42242);
  });

  // A person's alias IS their username, so this must not quietly fall back to
  // the id when the alias is missing — that would 404 in exactly the case the
  // helper exists to prevent, and silently.
  it('does not fall back to the id for a person', () => {
    expect(node.readIdentifier({ id: 51 }, 'people')).toBeUndefined();
  });

  it('tolerates a missing node', () => {
    expect(node.readIdentifier(null, 'people')).toBeUndefined();
    expect(node.readIdentifier(undefined, 'groups')).toBeUndefined();
  });
});

// The photo service lists all seven sizes for every photo — it formats each
// URL from the filename without checking the derivative was ever written — so
// an advertised size can 404. Callers need somewhere to fall back to.
describe('getPortraitURLs', () => {
  const withSizes = (sizes) => {
    return {
      portraitUrls: sizes.reduce((urls, size) => {
        return { ...urls, [size]: { url: `https://cdn.test/photo_${size}.jpg` } };
      }, {}),
    };
  };

  it('leads with the size that was asked for', () => {
    const photo = withSizes(['large', 'medium', 'small']);
    expect(node.getPortraitURLs(photo, 'large')[0]).toBe('https://cdn.test/photo_large.jpg');
  });

  it('follows it with the smaller sizes, largest first', () => {
    const photo = withSizes(['xxlarge', 'xlarge', 'large', 'medium', 'small', 'original']);
    expect(node.getPortraitURLs(photo, 'large')).toEqual([
      'https://cdn.test/photo_large.jpg',
      'https://cdn.test/photo_medium.jpg',
      'https://cdn.test/photo_small.jpg',
      'https://cdn.test/photo_original.jpg',
    ]);
  });

  // Falling back upwards would hand a lightbox a bigger file than the one that
  // just failed, and a centre-cropped square is not a stand-in for any of them.
  it('never falls back to a larger size or to the square crop', () => {
    const photo = withSizes(['xxlarge', 'square', 'medium', 'small']);
    expect(node.getPortraitURLs(photo, 'medium')).toEqual([
      'https://cdn.test/photo_medium.jpg',
      'https://cdn.test/photo_small.jpg',
    ]);
  });

  it('drops sizes the photo does not list at all', () => {
    const photo = withSizes(['medium']);
    expect(node.getPortraitURLs(photo, 'large')).toEqual(['https://cdn.test/photo_medium.jpg']);
  });

  it('returns nothing for a node with no portrait', () => {
    expect(node.getPortraitURLs({}, 'large')).toEqual([]);
  });
});

// The authority checks read `personType`, camelCase — api/index.js camel-cases
// every response key, so the server's person_type arrives renamed.
//
// This is worth a test because getting it wrong is silent. An undefined field
// compares false against every level, so the wrong name raises nothing: it
// makes everybody an ordinary member and removes the administration UI, with
// no error anywhere to say so. That is exactly what happened when the API
// renamed usertype — a single word, which survived the camelCase transform
// untouched, so nothing in the client had ever had to know the rule.
describe('authority checks', () => {
  const superAdmin = { personType: 'super-administrator' };
  const admin = { personType: 'administrator' };
  const registered = { personType: 'registered' };

  it('recognises a super administrator', () => {
    expect(node.isSuperAdmin(superAdmin)).toBe(true);
    expect(node.isAdmin(superAdmin)).toBe(true);
  });

  it('does not promote an ordinary member', () => {
    expect(node.isSuperAdmin(registered)).toBe(false);
    expect(node.isAdmin(registered)).toBe(false);
    expect(node.isRegistered(registered)).toBe(true);
  });

  it('recognises an administrator but not a super administrator', () => {
    expect(node.isAdmin(admin)).toBe(true);
    expect(node.isSuperAdmin(admin)).toBe(false);
  });

  // The regression itself: the snake_case the API sends must NOT be what the
  // client reads, or every check answers false.
  it('does not read the snake_case key the API sends', () => {
    expect(node.isSuperAdmin({ person_type: 'super-administrator' })).toBe(false);
  });

  it('treats a missing actor as nobody rather than throwing', () => {
    expect(node.isSuperAdmin(undefined)).toBe(false);
    expect(node.isAdmin(null)).toBe(false);
  });
});

// "Alice (lab)" was drawn as A(: the first character of each of the first
// two words, whatever it was.
describe('getActorInitials', () => {
  const initialsOf = (name) => {
    return node.getActorInitials({ id: 1, name, alias: 'somebody' });
  };

  it('takes letters and digits, and nothing else', () => {
    expect(initialsOf('Alice (lab)')).toBe('AL');
    expect(initialsOf('"Bob" [admin]')).toBe('BA');
    expect(initialsOf('Ana & Ben')).toBe('AB');
    expect(initialsOf('(alice)')).toBe('AL');
    expect(initialsOf('Route 66')).toBe('R6');
  });

  it('takes them in any script', () => {
    expect(initialsOf('Élodie Ñandú')).toBe('ÉÑ');
    expect(initialsOf('آناهیتا (آزمایش)')).toBe('آآ');
  });

  it('keeps what it has when a name has no letter in it', () => {
    expect(initialsOf('***')).toBe('**');
  });

  it('says so when there is nobody', () => {
    expect(node.getActorInitials(null)).toBe('??');
  });
});

// A profile from another server showed Articles, Photos and Videos, which
// are never taken in from there: empty lists that said the person had none.
describe('getActorFeatureTabs', () => {
  const features = [
    { service: 'feed-service', enabled: true, ordering: 1 },
    {
      service: 'text-service', enabled: true, ordering: 2, nodeTypes: ['note', 'article'],
    },
    {
      service: 'photo-service', enabled: true, ordering: 3, nodeTypes: ['photo'],
    },
    {
      service: 'video-service', enabled: false, ordering: 4, nodeTypes: ['video'],
    },
    {
      service: 'curation-service', enabled: true, ordering: 5, nodeTypes: ['collection'],
    },
  ];

  it('gives somebody here every list that is on', () => {
    const tabs = node.getActorFeatureTabs({ type: 'node.actor.person-service.person.v1', features });

    expect(tabs).toEqual(['feed', 'notes', 'articles', 'photos', 'collections']);
  });

  it('gives somebody on another server only what is taken in from there', () => {
    const tabs = node.getActorFeatureTabs({
      type: 'node.actor.activitypub-service.person.v1',
      uri: 'https://mastodon.example/users/alice',
      features,
    });

    expect(tabs).toEqual(['feed', 'notes', 'photos']);
  });

  it('gives them their collections when some are kept here', () => {
    const tabs = node.getActorFeatureTabs({
      type: 'node.actor.activitypub-service.person.v1',
      uri: 'https://tycho.example/users/naomi',
      features,
    }, ['collections']);

    expect(tabs).toEqual(['feed', 'notes', 'photos', 'collections']);
  });

  // Nothing is posted on an event from another server here.
  it('gives an event from another server none', () => {
    const tabs = node.getActorFeatureTabs({
      type: 'node.actor.activitypub-service.event.v1',
      uri: 'https://friendica.example/objects/1',
      features,
    });

    expect(tabs).toEqual([]);
  });
});

describe('where something is read', () => {
  it('is a profile of any kind at its alias, and anything else at its kind', () => {
    const person = { id: 5, type: 'node.actor.person-service.person.v1', alias: 'rastin' };
    const group = { id: 10273, type: 'node.actor.group-service.group.v1', alias: 'anahita-atrium' };
    const remote = { id: 9, type: 'node.actor.activitypub-service.person.v1', alias: 'ana@mastodon.social' };
    const photo = { id: 13, type: 'node.medium.photo-service.photo.v1', alias: 'sunset' };

    expect(node.getURL(person)).toBe('/@rastin/');
    expect(node.getURL(group)).toBe('/@anahita-atrium/');
    expect(node.getURL(remote)).toBe('/@ana@mastodon.social/');
    expect(node.getURL(photo)).toBe('/photos/13-sunset/');

    // Settings and the like stay under the kind's address.
    expect(node.getKindURL(person)).toBe('/people/rastin/');
    expect(node.getKindURL(group)).toBe('/groups/10273-anahita-atrium/');

    // A group with no alias has only its kind's address.
    expect(node.getURL({ id: 4, type: 'node.actor.group-service.group.v1' })).toBe('/groups/4/');
  });
});

// An audio post (roadmap row 137) is at /audio/, as the services link to it,
// not at the "audios" inflection makes of the word; and it is video-service's,
// read and kept with the videos.
describe('an audio post', () => {
  const sound = { id: 21, type: 'node.medium.video-service.audio.v1', alias: 'Morning Show' };

  it('is read at /audio/ with its slug', () => {
    expect(node.getURL(sound)).toBe('/audio/21-Morning-Show/');
    expect(node.getKindURL({ id: 21, type: sound.type })).toBe('/audio/21/');
  });

  it('is in the videos namespace of the store and the API', () => {
    expect(node.isAudio(sound)).toBe(true);
    expect(node.getNamespace(sound)).toBe('videos');
    expect(node.getNamespace({ type: 'node.medium.video-service.video.v1' })).toBe('videos');
  });

  it('gives a profile an Audio tab, not an Audios one', () => {
    const tabs = node.getActorFeatureTabs({
      type: 'node.actor.person-service.person.v1',
      features: [{
        service: 'video-service', enabled: true, ordering: 1, nodeTypes: ['video', 'audio'],
      }],
    });

    expect(tabs).toEqual(['videos', 'audio']);
    expect(node.pluralOf('photo')).toBe('photos');
  });
});

// THE RULE THIS GUARDS: a person is read again by their handle, a group or
// an event by its id, as their addresses take them.
describe('readKeyOf', () => {
  it('reads a person by handle and anything else by id', () => {
    expect(node.readKeyOf({ id: 7, alias: 'naomi', type: 'node.actor.person-service.person.v1' })).toBe('naomi');
    expect(node.readKeyOf({ id: 12, alias: 'belters', type: 'node.actor.group-service.group.v1' })).toBe(12);
  });
});
