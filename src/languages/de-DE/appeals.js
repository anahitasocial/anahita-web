// Appealing a moderation decision (roadmap row 158). `why` is what an
// administrator is asked when they act on what is not theirs.
export default {
  why: {
    ask: 'Sagen Sie, warum, wenn Sie können. Die Person erfährt es und kann Einspruch erheben.',
    rule: 'Verletzte Regel',
    noRule: 'Keine',
    reason: 'Grund',
    hint: 'Wird der betroffenen Person mitgeteilt.',
  },
  // The decisions about the reader, or a profile they are an admin of, on
  // the Decisions tab of its settings, and appealing one.
  decisions: {
    intro: 'Was die Administratoren dieses Servers entschieden haben, und warum. Gegen jede Entscheidung kannst du einmal Einspruch erheben.',
    none: 'Es gibt keine Entscheidungen.',
    loadError: 'Die Entscheidungen konnten nicht geladen werden.',
    actions: {
      'post-deleted': 'Dein Beitrag „{{name}}“ wurde gelöscht',
      'warning-set': 'Dein Beitrag „{{name}}“ hat eine Inhaltswarnung erhalten',
      'profile-disabled': 'Dein Konto wurde deaktiviert',
      'profile-deleted': 'Dein Konto wurde gelöscht',
      'profile-archived': 'Dein Konto wurde archiviert',
    },
    // About a group, an event or a channel, named.
    profile: {
      'profile-disabled': '{{name}} wurde deaktiviert',
      'profile-deleted': '{{name}} wurde gelöscht',
      'profile-archived': '{{name}} wurde archiviert',
    },
    other: 'Die Administratoren haben eine Entscheidung getroffen',
    why: 'Grund: {{why}}',
    until: 'Du kannst bis zum {{date}} Einspruch erheben.',
    closed: 'Die Frist für einen Einspruch endete am {{date}}.',
    yourAppeal: 'Dein Einspruch: {{text}}',
    answer: 'Ihre Antwort: {{note}}',
    backHereOnly: 'Er ist nur auf diesem Server wieder da. Andere Server haben erfahren, dass er gelöscht wurde.',
    appeal: 'Einspruch',
    statuses: {
      open: 'Eingelegt',
      accepted: 'Angenommen',
      rejected: 'Abgelehnt',
    },
  },
  dialog: {
    cTitle: 'Einspruch',
    cDescription: 'Sag, warum die Entscheidung rückgängig gemacht werden sollte. Du kannst einmal Einspruch erheben, bis zum {{date}}. Die Administratoren antworten hier.',
    field: 'Warum sie rückgängig gemacht werden sollte',
    send: 'Einspruch',
    empty: 'Sag, warum.',
    closed: 'Die Frist für einen Einspruch ist vorbei.',
    already: 'Gegen diese Entscheidung wurde schon Einspruch erhoben.',
    failed: 'Dein Einspruch konnte nicht gesendet werden. Bitte versuche es erneut.',
  },
  // Appeals for administrators, in Administration › Reports: a select
  // shows them instead of the reports.
  admin: {
    show: 'Anzeigen',
    lists: {
      reports: 'Meldungen',
      appeals: 'Einsprüche',
    },
    statuses: {
      open: 'Offen',
      accepted: 'Angenommen',
      rejected: 'Abgelehnt',
    },
    empty: {
      open: 'Nichts wartet. Keine offenen Einsprüche.',
      accepted: 'Es wurden keine Einsprüche angenommen.',
      rejected: 'Es wurden keine Einsprüche abgelehnt.',
    },
    of: {
      'post-deleted': 'Das Löschen des Beitrags „{{name}}“',
      'warning-set': 'Die Inhaltswarnung am Beitrag „{{name}}“',
      'profile-disabled': 'Das Deaktivieren von {{name}}',
      'profile-deleted': 'Das Löschen von {{name}}',
      'profile-archived': 'Das Archivieren von {{name}}',
    },
    other: 'Eine Entscheidung',
    by: 'Einspruch von {{name}} am {{date}}',
    decided: 'Entschieden von {{name}} am {{date}}',
    why: 'Grund: {{why}}',
    words: '„{{text}}“',
    answeredBy: '{{status}} von {{name}} am {{date}}',
    note: 'Notiz: {{note}}',
    ownDecision: 'Ein anderer Administrator antwortet darauf: Die Entscheidung war deine.',
    accept: 'Annehmen',
    reject: 'Ablehnen',
    loadError: 'Die Einsprüche konnten nicht geladen werden. Bitte versuche es erneut.',
    dialog: {
      acceptTitle: 'Einspruch annehmen',
      rejectTitle: 'Einspruch ablehnen',
      acceptDescription: 'Die Entscheidung wird rückgängig gemacht. {{name}} erfährt es, mit deiner Notiz.',
      acceptPostDeleted: 'Der Beitrag ist wieder da, nur auf diesem Server. {{name}} erfährt es, mit deiner Notiz.',
      rejectDescription: 'Die Entscheidung bleibt. {{name}} erfährt es, mit deiner Notiz.',
      note: 'Notiz (optional)',
      answered: 'Ein anderer Administrator hat schon geantwortet.',
      gone: 'Worum es ging, ist nicht mehr da und kann nicht zurückgeholt werden. Der Einspruch bleibt offen.',
      own: 'Die Entscheidung war deine: Ein anderer Administrator antwortet darauf.',
      failed: 'Die Antwort konnte nicht gesendet werden. Bitte versuche es erneut.',
    },
  },
};
