export default {
  cTitle: "Demandes d'inscription",
  mTitle: "Demandes d'inscription",
  empty: "Personne n'attend.",
  restricted: {
    cTitle: "Les demandes d'inscription sont réservées",
    cDescription: 'Administrateurs uniquement.',
  },
  usernameTakenHint: "Ce nom d'utilisateur a depuis été pris : la demande ne peut pas être approuvée.",
  invited: 'Invitée',
  fields: {
    note: 'Note',
  },
  actions: {
    approve: 'Approuver',
    reject: 'Refuser',
  },
  form: {
    noteHint: 'Facultative. Conservée pour vos archives, jamais montrée à la personne.',
  },
  confirmApprove: {
    cTitle: 'Approuver cette demande ?',
    cTitle_other: 'Approuver {{ count }} demandes ?',
    cDescription: 'Crée un compte pour {{ username }} et envoie un email à {{ email }}.',
    cDescription_other: 'Crée {{ count }} comptes et envoie un email à chaque personne.',
  },
  confirmReject: {
    cTitle: 'Refuser cette demande ?',
    cTitle_other: 'Refuser {{ count }} demandes ?',
    cDescription: 'Refuse {{ username }} et lui envoie un email.',
    cDescription_other: 'Refuse {{ count }} demandes et envoie un email à chaque personne.',
  },
  alerts: {
    approved: '{{ count }} demande approuvée',
    approved_other: '{{ count }} demandes approuvées',
    rejected: '{{ count }} demande refusée',
    rejected_other: '{{ count }} demandes refusées',
    refused: '{{ count }} n’a pas pu recevoir de réponse : elle a changé pendant l’attente.',
    refused_other: '{{ count }} n’ont pas pu recevoir de réponse : elles ont changé pendant l’attente.',
  },
  // The queue when many come at once (roadmap row 190).
  waiting: '{{ count }} en attente',
  waiting_other: '{{ count }} en attente',
  selected: '{{ count }} sélectionnée',
  selected_other: '{{ count }} sélectionnées',
  selectAll: 'Tout sélectionner',
  filter: {
    network: 'Depuis {{ value }}',
    domain: 'Chez {{ value }}',
  },
  fromNetwork: '{{ network }} · {{ count }} ce jour-là',
  fromNetwork_other: '{{ network }} · {{ count }} ce jour-là',
  queuedBecause: {
    cap: 'Envoyée ici une fois les comptes du jour créés.',
    away: 'Envoyée ici car aucun administrateur n’était passé depuis une semaine.',
    domain: 'Envoyée ici par une règle pour son domaine d’email.',
    address: 'Envoyée ici par une règle pour son adresse.',
  },
  errors: {
    browse: "Les demandes n'ont pas pu être chargées.",
    approve: "La demande n'a pas pu être approuvée.",
    reject: "La demande n'a pas pu être refusée.",
    usernameTaken: "Ce nom d'utilisateur a été pris pendant l'attente. Refusez la demande et demandez-en un autre.",
    alreadyDecided: 'Un autre administrateur a déjà répondu à cette demande.',
    notVerified: "Cette personne n'a pas encore confirmé son adresse email.",
  },
};
