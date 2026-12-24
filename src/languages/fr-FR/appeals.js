// Appealing a moderation decision (roadmap row 158). `why` is what an
// administrator is asked when they act on what is not theirs.
export default {
  why: {
    ask: 'Dites pourquoi, si possible. La personne en est informée et peut faire appel.',
    rule: 'Règle enfreinte',
    noRule: 'Aucune',
    reason: 'Motif',
    hint: 'Communiqué à la personne concernée.',
  },
  // The decisions about the reader, or a profile they are an admin of, on
  // the Decisions tab of its settings, and appealing one.
  decisions: {
    intro: 'Ce que les administrateurs de ce serveur ont décidé, et pourquoi. Chaque décision peut faire l’objet d’un appel, une fois.',
    none: 'Aucune décision.',
    loadError: 'Impossible de charger les décisions.',
    actions: {
      'post-deleted': 'Votre publication « {{name}} » a été supprimée',
      'warning-set': 'Votre publication « {{name}} » a reçu un avertissement',
      'profile-disabled': 'Votre compte a été désactivé',
      'profile-deleted': 'Votre compte a été supprimé',
      'profile-archived': 'Votre compte a été archivé',
    },
    // About a group, an event or a channel, named.
    profile: {
      'profile-disabled': '{{name}} a été désactivé',
      'profile-deleted': '{{name}} a été supprimé',
      'profile-archived': '{{name}} a été archivé',
    },
    other: 'Les administrateurs ont pris une décision',
    why: 'Motif : {{why}}',
    until: 'Vous pouvez faire appel jusqu’au {{date}}.',
    closed: 'Le délai d’appel a pris fin le {{date}}.',
    yourAppeal: 'Votre appel : {{text}}',
    answer: 'Leur réponse : {{note}}',
    backHereOnly: 'Elle est rétablie sur ce serveur seulement. Les autres serveurs ont été informés de sa suppression.',
    appeal: 'Faire appel',
    statuses: {
      open: 'Appel en cours',
      accepted: 'Accepté',
      rejected: 'Refusé',
    },
  },
  dialog: {
    cTitle: 'Faire appel',
    cDescription: 'Dites pourquoi la décision devrait être annulée. Vous pouvez faire appel une fois, jusqu’au {{date}}. Les administrateurs répondent ici.',
    field: 'Pourquoi l’annuler',
    send: 'Faire appel',
    empty: 'Dites pourquoi.',
    closed: 'Le délai d’appel est passé.',
    already: 'Cette décision a déjà fait l’objet d’un appel.',
    failed: 'Impossible d’envoyer votre appel. Veuillez réessayer.',
  },
};
