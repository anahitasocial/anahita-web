// What the Permissions tab shows and what it sends back.
//
// The defaults live server side, in graph-grpc-defaults/actor_features, and
// arrive already merged into actor.features — an actor that has never saved
// this tab reads exactly the defaults. Saving stores the whole feature list as
// that actor's override; restoring sends an empty list, which the server
// stores as "no override" so the defaults apply again.
//
// JSX-free for the same reason as sections.js: it can be read and tested as
// data.

// Every choice here is one permissions.AddAccessAllows enforces, and the
// server validators accept exactly these. A value that saved but matched
// nothing would refuse everybody but the owner, with nothing to say why.
//
// People have leaders and mutuals; a group follows nobody, so for a group
// they would match nobody. "admins" on a person is the person themselves.
const CHOICES = {
  person: {
    comment: ['registered', 'followers'],
    like: ['registered', 'followers', 'leaders', 'mutuals', 'admins'],
    // Who may mention the person (permissions.CanMention): as for likes.
    mention: ['registered', 'followers', 'leaders', 'mutuals', 'admins'],
    // Who may tag the person in a photo or a video (permissions.TagDecision,
    // roadmap row 103): anybody signed in at once, each approved first, or
    // nobody.
    tag: ['registered', 'approve', 'admins'],
    content: ['followers', 'leaders', 'mutuals', 'admins'],
  },
  group: {
    comment: ['registered', 'followers'],
    like: ['registered', 'followers', 'admins'],
    content: ['followers', 'admins'],
    invite: ['followers', 'admins'],
    collection: ['admins', 'approve'],
    timeline: ['admins', 'approve'],
  },
};
// Who may add to a profile's collections and timelines: its admins ("Only
// me" on a person), or its followers too, each post approved first
// (anahita-services decision 60). `followers`, saved before approval
// existed, is what the server reads as `approve`, and shown as it.
CHOICES.person.collection = CHOICES.group.collection;
CHOICES.person.timeline = CHOICES.group.timeline;
const ITEMS = ['collection', 'timeline'];
const shownAccess = (permission) => {
  return ITEMS.includes(permission.entity) && permission.access === 'followers' ?
    'approve' :
    permission.access;
};

// Who could add somebody else as a follower. The server no longer reads it:
// nobody is put in a group without saying yes, they are invited. So it has
// no row, on a person or a group. It is still sent back as it was stored.
const FOLLOWER = 'follower';
// Who can invite people to follow a group. For groups only: nobody is
// invited to follow a person.
const INVITE = 'invite';
const INVITE_DEFAULT = 'admins';
// Who may mention a person, for people only: a group or an event may always
// be named. Offered to a person who saved this tab before it existed, at
// what the server takes a missing one to mean.
const MENTION = 'mention';
const MENTION_DEFAULT = 'registered';
// Who may tag a person, for people only, offered the same way; approval
// first is what the server takes a missing one to mean.
const TAG = 'tag';
const TAG_DEFAULT = 'approve';
// What a person is offered under socialgraph-service whether or not they
// ever stored it, at what the server takes a missing one to mean.
const PERSON_SOCIAL = [
  { entity: MENTION, access: MENTION_DEFAULT },
  { entity: TAG, access: TAG_DEFAULT },
];
const SOCIALGRAPH = 'socialgraph-service';
const COMMENT = 'comment';

// The profile access levels on which the comment setting applies. On anything
// narrower the profile's access decides — see permissions.CommentAccess.
const OPEN_ACCESS = ['public', 'registered'];

export const choicesFor = (entity, { isPerson }) => {
  const table = isPerson ? CHOICES.person : CHOICES.group;
  return table[entity] || table.content;
};

// Why a comment row cannot be set, or null when it can.
//
//   followers — a followers-only profile has followers-only comments
//   readers   — a narrower profile: whoever can see it can comment
export const commentLockFor = (actorAccess) => {
  if (!actorAccess || OPEN_ACCESS.includes(actorAccess)) {
    return null;
  }

  return actorAccess === 'followers' ? 'followers' : 'readers';
};

// 'text-service' -> 'text', the key the features language file uses.
export const serviceKey = (service) => {
  return service.replace(/-service$/, '');
};

// The editable rows, grouped by service in the order the profile shows them.
// A service that is switched off, or has nothing to set, is left out rather
// than rendered as an empty heading.
export const getPermissionGroups = (features = [], { isPerson, access }) => {
  const commentLock = commentLockFor(access);

  return [...(features || [])]
    .filter((feature) => {
      return feature.enabled;
    })
    .sort((a, b) => {
      return a.ordering - b.ordering;
    })
    .map((feature) => {
      const stored = (feature.addPermissions || [])
        .filter((permission) => {
          return permission.entity !== FOLLOWER &&
            !(isPerson && permission.entity === INVITE);
        });

      // A group that saved this tab before invitations existed has no
      // "invite" among what it stored. It is offered all the same, at what
      // the server takes a missing one to mean.
      const hasInvite = stored.some((permission) => {
        return permission.entity === INVITE;
      });
      let offered = stored;
      if (!isPerson && feature.service === SOCIALGRAPH && !hasInvite) {
        offered = [...stored, { entity: INVITE, access: INVITE_DEFAULT }];
      }
      if (isPerson && feature.service === SOCIALGRAPH) {
        PERSON_SOCIAL.forEach((missing) => {
          if (!offered.some((permission) => { return permission.entity === missing.entity; })) {
            offered = [...offered, missing];
          }
        });
      }

      const rows = offered
        .map((saved) => {
          const permission = { ...saved, access: shownAccess(saved) };
          const choices = choicesFor(permission.entity, { isPerson });

          return {
            entity: permission.entity,
            access: permission.access,
            // A stored value outside the list — saved before the list was
            // narrowed — still shows, rather than leaving the select blank.
            choices: choices.includes(permission.access) ?
              choices :
              [...choices, permission.access],
            lock: permission.entity === COMMENT ? commentLock : null,
          };
        });

      return {
        service: feature.service,
        key: serviceKey(feature.service),
        rows,
      };
    })
    .filter((group) => {
      return group.rows.length > 0;
    });
};

// Local form state: { [service]: { [entity]: access } }.
export const toValues = (features = []) => {
  return (features || []).reduce((values, feature) => {
    return {
      ...values,
      [feature.service]: (feature.addPermissions || []).reduce((acc, p) => {
        return { ...acc, [p.entity]: p.access };
      }, {}),
    };
  }, {});
};

// The full feature list with the edited access values folded in.
//
// Every feature goes back, not only the changed ones: the server stores the
// request as the actor's override wholesale, and its enabled flag is a plain
// bool, so a feature sent without it would be stored switched off.
//
// Fields are listed rather than spread so nothing the server does not expect
// rides along.
export const toFeatures = (features = [], values = {}) => {
  return (features || []).map((feature) => {
    const edited = values[feature.service] || {};
    const addPermissions = (feature.addPermissions || []).map((permission) => {
      return {
        entity: permission.entity,
        access: edited[permission.entity] || shownAccess(permission),
      };
    });

    // Who can invite, who can mention or who can tag, chosen by somebody
    // who had never stored it: sent too, or the choice was lost on saving.
    if (feature.service === SOCIALGRAPH) {
      [INVITE, MENTION, TAG].forEach((entity) => {
        const stores = addPermissions.some((permission) => {
          return permission.entity === entity;
        });
        if (edited[entity] && !stores) {
          addPermissions.push({ entity, access: edited[entity] });
        }
      });
    }

    return {
      service: feature.service,
      nodeTypes: feature.nodeTypes || [],
      composers: feature.composers || [],
      optional: Boolean(feature.optional),
      enabled: Boolean(feature.enabled),
      addPermissions,
      ordering: feature.ordering,
    };
  });
};
