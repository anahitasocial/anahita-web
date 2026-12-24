// Appealing a moderation decision (roadmap row 158). `why` is what an
// administrator is asked when they act on what is not theirs.
export default {
  why: {
    ask: 'Say why, if you can. They are told, and may appeal.',
    rule: 'Rule it breaks',
    noRule: 'None',
    reason: 'Reason',
    hint: 'Told to whoever it is about.',
  },
  // The decisions about the reader, or a profile they are an admin of, on
  // the Decisions tab of its settings, and appealing one.
  decisions: {
    intro: 'What this server\'s administrators decided, and why. Each decision can be appealed once.',
    none: 'There are no decisions.',
    loadError: 'Could not load the decisions.',
    actions: {
      'post-deleted': 'Your post “{{name}}” was deleted',
      'warning-set': 'Your post “{{name}}” was given a content warning',
      'profile-disabled': 'Your account was disabled',
      'profile-deleted': 'Your account was deleted',
      'profile-archived': 'Your account was archived',
    },
    // About a group, an event or a channel, named.
    profile: {
      'profile-disabled': '{{name}} was disabled',
      'profile-deleted': '{{name}} was deleted',
      'profile-archived': '{{name}} was archived',
    },
    other: 'The administrators made a decision',
    why: 'Reason: {{why}}',
    until: 'You can appeal until {{date}}.',
    closed: 'The time to appeal ended on {{date}}.',
    yourAppeal: 'Your appeal: {{text}}',
    answer: 'Their answer: {{note}}',
    backHereOnly: 'It is back on this server only. Other servers were told it was deleted.',
    appeal: 'Appeal',
    statuses: {
      open: 'Appealed',
      accepted: 'Accepted',
      rejected: 'Rejected',
    },
  },
  dialog: {
    cTitle: 'Appeal',
    cDescription: 'Say why the decision should be undone. You can appeal once, until {{date}}. The administrators answer here.',
    field: 'Why it should be undone',
    send: 'Appeal',
    empty: 'Say why.',
    closed: 'The time to appeal is over.',
    already: 'This decision was appealed already.',
    failed: 'Could not send your appeal. Please try again.',
  },
};
