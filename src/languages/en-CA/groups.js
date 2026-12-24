export default {
  cTitle: 'Groups',
  mTitle: 'Groups',
  add: {
    cTitle: 'Create group',
    mTitle: 'Create group',
    // The form for making one.
    subheader: 'You will be its first admin.',
    nameHelp: 'Its handle is made from its name.',
    bodyHelp: 'What it is about, on its About card.',
    websiteHelp: 'One link, on its About card.',
    access: 'Who can see it?',
    accessHelp: 'You can change this later in its settings.',
    accessOptions: {
      public: 'Anyone',
      registered: 'Anyone signed in',
      followers: 'Only its followers',
      admins: 'Only its admins, for now',
    },
    failed: 'The group could not be created. Please try again.',
  },
  settings: {
    info: 'Info',
    admins: 'Admins',
    features: 'Features',
    permissions: 'Permissions',
    rules: 'Rules',
    reports: 'Reports',
    fediverse: 'Federated',
    fediverseCard: {
      enable: 'Let people on other servers find and follow it',
      help: 'People on other servers of the fediverse can then find the group by its handle, follow it and post in it. What is posted in it by people on the fediverse goes to their followers there, and the group shares it with its own.',
      stays: 'What is posted by people who are not on the fediverse themselves stays here, as do topics, collections and timelines.',
      handle: 'Its handle',
      leavesWhenPrivate: 'If the group is made private, switched off or deleted, it leaves the fediverse as well, as if you had turned this off.',
      leave: {
        title: 'Take the group off the fediverse?',
        body: 'Every server that knows the group will be told to remove it, its posts and its followers there. This cannot be undone from here: if you turn this on again later, servers that removed it may not take it back, and nobody who followed it will be following it.',
        confirm: 'Take it off',
      },
      unavailable: {
        site_private: 'This server keeps what is on it to its members, so no group on it is on the fediverse.',
        site_unreachable: 'This server has no address other servers can reach, so no group on it is on the fediverse.',
        profile_not_public: 'While the group is not public, or is switched off or deleted, it cannot be on the fediverse.',
      },
    },
    access: 'Privacy',
    // Deletion copy, namespace-specific. The shared actor:delete strings told
    // group administrators to "sign in to restore", which a group cannot do,
    // and that their passkeys would be removed, which a group has none of.
    delete: 'Delete',
    // The card title. Its text is in the accounts namespace, shared with
    // the accounts list.
    purge: 'Delete permanently',
    // Archive. The copy does the work here: archive sits next to delete and
    // must never read as the gentler option. Permanence first, then what is
    // preserved — which is the reason to choose it, not a softener.
    archive: 'Archive',
    archivePrompts: {
      permanent: 'Archiving cannot be undone. There is no way to bring this group back.',
      groupDescription: 'Nothing is deleted. Every post, photo and discussion stays exactly where it is and keeps its address, so links people have saved will keep working. What stops is the group being active: it leaves feeds, suggestions and search, and nobody can post to it again.',
      confirmLabel: 'Type {{ alias }} to confirm',
      action: 'Archive permanently',
      archived: 'This group has been archived.',
      errors: {
        nothingToArchive: 'Nothing to archive — this group is already archived or scheduled for deletion.',
        forbidden: 'You do not have permission to archive this group.',
        lastSuperAdmin: 'This is the only super administrator. Promote someone else before archiving this group.',
        generic: 'Could not archive this group. Please try again.',
      },
    },
    // Disable. Deliberately light — it is a switch, and dressing it up like
    // the two below trains people to type confirmations without reading.
    disable: 'Disable',
    disablePrompts: {
      description: 'Disabling hides this group from everyone. Its followers cannot post to it or find it while it is disabled.',
      descriptionDisabled: 'This group is disabled. It does not appear anywhere and nobody can post to it.',
      reversible: 'This can be undone at any time, and nothing is deleted. To remove a profile permanently, archive or delete it instead.',
      action: 'Disable',
      actionEnable: 'Enable',
      disabled: 'This group has been disabled.',
      enabled: 'This group has been enabled.',
      errors: {
        forbidden: 'You do not have permission to change this.',
        lastSuperAdmin: 'This is the only super administrator and cannot be disabled.',
        generic: 'Could not change this. Please try again.',
      },
    },
    deletePrompts: {
      counts: {
        intro: 'In this group right now:',
        posts: '{{ count }} post',
        posts_other: '{{ count }} posts',
        replies: '{{ count }} reply',
        replies_other: '{{ count }} replies',
        followers: '{{ count }} follower',
        followers_other: '{{ count }} followers',
        admins: '{{ count }} admin',
        admins_other: '{{ count }} admins',
        memberSince: 'Created {{ date }}.',
      },
      description: 'Deleting removes this group and everything in it: posts, photos, replies and the list of followers. Content its followers contributed goes with it.',
      reversible: 'This is not immediate. The group is hidden straight away and permanently erased after {{ count }} days. Any admin can restore it from this page before then.',
      byAdministrators: 'The server’s administrators deleted this group. Its admins cannot restore it, but can appeal the decision.',
      revoked: 'Followers lose access immediately, and the group disappears from their profiles and feeds.',
      handle: 'The name {{ alias }} stays reserved afterwards, so no other group can take it.',
      scheduled: 'This group is scheduled for deletion and will be erased on {{ date }}.',
      restore: 'Restore this group',
      restored: 'This group has been restored.',
      errors: {
        restoreFailed: 'Could not restore this group. It may already have been permanently erased.',
      },
    },
    // Labels the tab; the card inside it still reads "Delete".
    // What the server's administrators decided about it (row 158).
    decisions: 'Decisions',
    sections: {
      danger: 'Danger zone',
    },
    followRequests: 'Follow requests',
  },
  confirm: {
    delete: "Do you want to delete {{ name }}'s profile?",
  },
};
