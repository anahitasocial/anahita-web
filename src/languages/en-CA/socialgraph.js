export default {
  counts: {
    followers_one: 'follower',
    followers_other: 'followers',
    following: 'following',
  },
  cTitle: 'Social Graph',
  mTitle: 'Social Graph',
  followers: 'Followers',
  leaders: 'Following',
  mutuals: 'In common',
  blocks: 'Blocked',
  mutes: 'Muted',
  followsYou: 'Follows you',
  // A profile's header, once following (roadmap row 146): its menu.
  following: {
    title: 'Following',
    notifyOn: 'Turn on notifications',
    notifyOff: 'Turn off notifications',
    failed: 'That could not be changed.',
  },
  // The servers the viewer blocked for themselves (roadmap row 152).
  servers: {
    title: 'Blocked servers',
    count_one: '1 server',
    count_other: '{{count}} servers',
    none: 'You have not blocked any server.',
    add: 'Block a server',
    placeholder: 'server.example',
    block: 'Block',
    invalid: 'Not a server name.',
    bluesky: 'Servers on Bluesky cannot be told apart. Block accounts there one by one.',
    failed: 'That could not be done.',
    menu: 'Block server',
    confirmTitle: 'Block {{domain}}?',
    confirmText: 'You will not see posts, replies or notifications from anybody on {{domain}}, and your follows with people there end. Nobody there is told.',
    done: '{{domain}} is blocked',
  },
  // Who may see the lists (roadmap row 151).
  graphAccess: {
    title: 'Followers and following',
    cDescription: 'Who can see these lists.',
    about: [
      'Who can see the lists of followers and following.',
      'The counts stay on the profile.',
    ],
    same: 'Same as this profile',
    sameDescription: 'Whoever can see this profile',
    whoCanSee: 'Who can see them?',
    saved: 'Saved',
    notSaved: 'Couldn’t save that. Try again in a moment.',
  },
  // A list its profile keeps to some people.
  hidden: '{{ name }} keeps this list to some people.',
  // Removing a follower, which is not a block (roadmap row 150).
  removeFollower: {
    title: 'Remove {{name}}?',
    message: 'They stop being one of your followers. They are not told, and they can follow you again.',
  },
  // Somebody from another server who moved their account.
  moved: {
    to: 'Moved to',
    view: 'View new profile',
  },
  // A follow or an unfollow that failed.
  followFailed: 'Couldn’t follow {{ name }} just now. Try again in a moment.',
  unfollowFailed: 'Couldn’t unfollow {{ name }} just now. Try again in a moment.',
  blockedNotice: {
    title: 'You blocked {{name}}',
    help: 'They cannot follow you, see your posts here, reply to you or like what you post, and you do not see theirs. If you have connected your Bluesky account, they are blocked there too.',
  },
  order: {
    label: 'Order',
    latest: 'Latest',
    oldest: 'Oldest',
  },
  open: 'Followers: {{ count }}. Show who they are',
  failed: 'This list could not be loaded.',
  // Finding somebody in one of the lists by name.
  search: 'Find by name',
  noMatch: 'Nobody here has that name.',
  none: {
    followers: 'No followers to show.',
    leaders: 'Not following anybody you can see.',
    mutuals: 'Nobody you follow follows this profile.',
  },
  // Inviting people to follow a group.
  invite: {
    open: 'Invite',
    title: 'Invite people to follow {{ name }}',
    tabs: {
      followers: 'Your followers',
      waiting: 'Invited',
    },
    search: 'Find a follower by name',
    help: 'Your followers who do not follow it yet. Each is told, and chooses.',
    noFollowers: 'None of your followers is left to invite.',
    noMatch: 'Nobody left to invite has that name.',
    send_one: 'Invite {{ count }} person',
    send_other: 'Invite {{ count }} people',
    send_zero: 'Invite',
    tooMany: 'You have invited a lot of people lately. Try again tomorrow.',
    failed: 'That could not be done.',
    noneWaiting: 'Nobody is waiting to answer.',
    by: 'Invited by {{ name }}',
    withdraw: 'Take back',
    accept: 'Accept',
    decline: 'Decline',
    invited: 'You have been invited to follow this group.',
    answered: {
      accepted: 'You accepted.',
      declined: 'You declined.',
      gone: 'This invitation is no longer open.',
    },
    results: {
      invited: 'Invited',
      already_follower: 'Follows the group already',
      not_follower: 'Does not follow you',
      blocked: 'Cannot be invited',
      // Declined lately: the inviter is not told so.
      cooldown: 'Can’t be invited yet',
      pending: 'Invited already',
      requested: 'Has asked to follow, and is waiting for an answer',
      unavailable: 'Cannot be invited',
      full: 'Too many invitations are waiting',
      closed: 'This event is over or was called off',
    },
  },
  blocked: {
    title: 'People you have blocked',
    manage: 'Manage',
    count_one: '1 person',
    count_other: '{{count}} people',
    search: 'Find somebody you blocked',
    noMatch: 'Nobody you blocked has that name.',
    none: 'You have not blocked anybody.',
    failed: 'That could not be done.',
  },
  // Muting somebody (roadmap row 133): the dialog, and the list of whom
  // the viewer muted, in their settings.
  mute: {
    title: 'Mute {{name}}?',
    help: 'Their posts, reposts and replies leave your feeds and lists; their profile stays as it is. They are not told, and can still follow you.',
    hideNotifications: 'Hide their notifications',
    for: 'For',
    lengths: {
      always: 'Until I unmute',
      day: '1 day',
      week: '1 week',
      month: '1 month',
    },
    failed: 'That could not be done.',
  },
  muted: {
    title: 'People you have muted',
    search: 'Find somebody you muted',
    noMatch: 'Nobody you muted has that name.',
    none: 'You have not muted anybody.',
    failed: 'That could not be done.',
    until: 'Until {{when}}',
  },
  // Who a group or an event has blocked, in its settings.
  groupBlocked: {
    title: 'People blocked from {{name}}',
    search: 'Find somebody blocked',
    noMatch: 'Nobody blocked has that name.',
    none: 'Nobody is blocked.',
  },
  // A group or an event blocking whoever wrote something in it.
  blockFromOwner: {
    action: 'Block from group',
    actionEvent: 'Block from event',
    title: 'Block from {{name}}?',
    confirm: '{{person}} will no longer see or take part in {{name}}, and what they posted, replied and liked there is hidden from everybody. Nothing is deleted: unblocking them in the settings of {{name}} brings it back.',
    done: 'Blocked from {{name}}.',
    failed: 'That could not be done.',
  },
};
