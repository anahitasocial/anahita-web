export default {
  // A profile deleted and not yet purged: ScheduledDeletion.jsx.
  scheduledDeletion_one: 'Scheduled for deletion · {{count}} day left',
  scheduledDeletion_other: 'Scheduled for deletion · {{count}} days left',
  about: 'About',
  name: 'Name',
  alias: 'Alias',
  website: 'Website',
  // The About card's handle on the fediverse, copied when pressed.
  fediverse: {
    title: 'Fediverse',
    copy: 'Copy',
    copied: 'Copied',
  },
  // When a profile joined, or was made: "Joined" over "October 2026".
  since: {
    joined: 'Joined',
    created: 'Created',
  },
  body: 'Description',
  unknown: 'Unknown',
  // A profile the viewer may not see, which lets people ask to follow it.
  limited: {
    private: 'This profile is private. Its followers can see it.',
    request: 'Request to follow',
    requested: 'Requested',
    withdraw: 'Withdraw',
    failed: 'That could not be done.',
  },
  featured: {
    feature: 'Feature',
    unfeature: 'Stop featuring',
    errors: {
      generic: 'Could not change whether this profile is featured. Please try again.',
      conflict: 'A disabled or archived profile cannot be featured.',
    },
  },
  delete: {
    // The card said nothing about what deletion does, whether it is
    // reversible, or when it takes effect — it offered one text field and a
    // red button. These strings are the disclosure.
    prompts: {
      challenge: 'Type {{ alias }} to confirm',
      inProgress: 'Deleting…',
    },
    errors: {
      generic: 'Could not delete this profile. Please try again.',
      forbidden: 'You do not have permission to delete this profile.',
      // Fallback only. The server sends a message naming the way out, and
      // it is more specific than this can be.
      lastSuperAdmin: 'This is the only super administrator. Promote someone else, or change this account to administrator, before deleting it.',
    },
  },
  access: {
    title: 'Access',
    cDescription: 'Who can see this profile.',
    // One sentence per level, because the label alone does not say who
    // it means — "Mutuals" and "Following" are the site's words, not
    // everybody's.
    descriptions: {
      public: 'Anyone, signed in or not.',
      registered: 'Anyone with an account here.',
      followers: 'People who follow this profile.',
      leaders: 'People this profile follows.',
      mutuals: 'People who follow this profile and are followed back.',
      admins: 'Admins of this profile.',
      myself: 'Nobody else.',
    },
    labels: {
      whoCanSee: 'Who can see this profile?',
      othersCanRequestToFollow: 'Others can request to follow',
      whoCanAddFollowers: 'Who can add followers?',
    },
    alerts: {
      success: 'Access was updated',
      error: 'Access could not be updated.',
    },
  },
  permissions: {
    title: 'Permissions',
    cDescription: 'Who can do what here.',
    about: [
      'Who can post, reply and like here.',
      'Until these are saved, this server’s defaults apply.',
    ],
    empty: 'Nothing here has permissions to set.',
    restoreDefaults: 'Restore defaults',
    // Per actor type, because "Admins" of a person is that person.
    choices: {
      person: {
        registered: 'Signed-in people',
        followers: 'Followers',
        leaders: 'Following',
        mutuals: 'Mutuals',
        admins: 'Only me',
      },
      group: {
        registered: 'Signed-in people',
        followers: 'Followers',
        admins: 'Admins',
      },
    },
    // Shown under each choice in the open list — "Following" and "Mutuals"
    // are the site's words, not everybody's.
    // Words of a row's own, for a choice the shared words say wrongly
    // there: nobody may mention or tag you (roadmap row 103).
    entities: {
      mention: {
        choices: { admins: 'Nobody' },
        descriptions: { admins: 'Nobody but you.' },
      },
      // Who may add to a profile's collections and timelines
      // (anahita-services decision 60): a follower's post approved first.
      collection: {
        choices: { approve: 'Followers, approved first' },
        descriptions: { approve: 'A follower’s post goes in once it is approved.' },
      },
      timeline: {
        choices: { approve: 'Followers, approved first' },
        descriptions: { approve: 'A follower’s post goes in once it is approved.' },
      },
      tag: {
        choices: {
          registered: 'Anyone signed in',
          approve: 'Approve each first',
          admins: 'Nobody',
        },
        descriptions: {
          registered: 'Anyone with an account here. You are tagged at once.',
          approve: 'You are asked each time. Nobody sees the tag until you accept it.',
          admins: 'Nobody but you.',
        },
      },
    },
    descriptions: {
      person: {
        registered: 'Anyone who is signed in',
        followers: 'People who follow you',
        leaders: 'People you follow',
        mutuals: 'You and they follow each other',
        admins: 'Nobody else',
      },
      group: {
        registered: 'Anyone who is signed in',
        followers: 'People who follow {{ name }}',
        admins: 'The admins of {{ name }}',
      },
    },
    // Replies on a profile narrower than registered follow its access.
    commentLocked: {
      followers: 'Followers — this profile is visible to followers only.',
      readers: 'Anyone who can see this profile, as set under Access.',
    },
  },
  // A profile's verified domain (anahita-services roadmap row 63): its
  // settings card, the mark beside a name, and the About card.
  domain: {
    title: 'Domain',
    intro: 'Prove that this profile holds a website’s domain, and a mark shows beside its name.',
    add: 'Add domain',
    addTitle: 'Add a domain',
    label: 'Domain',
    help: 'A website’s domain, or a name under it.',
    next: 'Next',
    record: 'Add this TXT record where the domain’s DNS is kept, then check. A new record can take a few minutes to be seen.',
    name: 'Name',
    value: 'Value',
    check: 'Check',
    change: 'Change',
    remove: 'Remove',
    removeTitle: 'Remove the domain?',
    removeText: 'The mark comes off. Adding it again takes a new record.',
    removed: 'The domain is removed.',
    found: 'Found. The mark shows beside the name.',
    notFound: 'Not found yet.',
    states: {
      proving: 'Waiting for its record',
      verified: 'Verified',
      fromFeed: 'Verified by its feed’s site',
      failing: 'Its record went missing {{when}}. The mark stays for a week.',
      lapsed: 'Its record has been missing for a week. The mark is off until it is back.',
    },
    mark: 'Verified: {{domain}}',
    about: 'Verified domain',
    fediverse: 'When this profile is on the fediverse, other servers show the domain as a link on it, and tick it once the site’s home page links back with this:',
    link: 'Link',
    errors: {
      not_a_domain: 'That is not a domain.',
      domain_taken: 'Another profile has proved this domain.',
      has_feed: 'A channel’s domain is its feed’s.',
      tooMany: 'Checked too often. Try again later.',
      generic: 'That did not work. Try again.',
    },
  },
  tabs: 'Profile tabs',
  addAdmins: 'Add admins',
};
