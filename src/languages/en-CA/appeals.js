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
  // Appeals for administrators, in Administration › Reports: a select
  // shows them instead of the reports.
  admin: {
    show: 'Show',
    lists: {
      reports: 'Reports',
      appeals: 'Appeals',
    },
    statuses: {
      open: 'Open',
      accepted: 'Accepted',
      rejected: 'Rejected',
    },
    empty: {
      open: 'Nothing is waiting. No open appeals.',
      accepted: 'No appeals have been accepted.',
      rejected: 'No appeals have been rejected.',
    },
    of: {
      'post-deleted': 'The deletion of the post “{{name}}”',
      'warning-set': 'The content warning on the post “{{name}}”',
      'profile-disabled': 'Disabling {{name}}',
      'profile-deleted': 'Deleting {{name}}',
      'profile-archived': 'Archiving {{name}}',
    },
    other: 'A decision',
    by: 'Appealed by {{name}} on {{date}}',
    decided: 'Decided by {{name}} on {{date}}',
    why: 'Reason: {{why}}',
    words: '“{{text}}”',
    answeredBy: '{{status}} by {{name}} on {{date}}',
    note: 'Their note: {{note}}',
    ownDecision: 'Another administrator answers this: the decision was yours.',
    accept: 'Accept',
    reject: 'Reject',
    loadError: 'Could not load the appeals. Please try again.',
    dialog: {
      acceptTitle: 'Accept the appeal',
      rejectTitle: 'Reject the appeal',
      acceptDescription: 'The decision is undone. {{name}} is told, with your note.',
      acceptPostDeleted: 'The post comes back, on this server only. {{name}} is told, with your note.',
      rejectDescription: 'The decision stands. {{name}} is told, with your note.',
      note: 'Note (optional)',
      answered: 'Another administrator answered it already.',
      gone: 'What it was about is no longer there to bring back. The appeal stays open.',
      own: 'The decision was yours: another administrator answers it.',
      failed: 'Could not send the answer. Please try again.',
    },
  },
};
