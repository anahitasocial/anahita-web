export default {
  cTitle: 'Registrierungsanfragen',
  mTitle: 'Registrierungsanfragen',
  empty: 'Niemand wartet.',
  restricted: {
    cTitle: 'Registrierungsanfragen sind eingeschränkt',
    cDescription: 'Nur für Administrator:innen.',
  },
  usernameTakenHint: 'Dieser Benutzername ist inzwischen vergeben, deshalb kann die Anfrage nicht freigegeben werden.',
  invited: 'Eingeladen',
  fields: {
    note: 'Notiz',
  },
  actions: {
    approve: 'Freigeben',
    reject: 'Ablehnen',
  },
  form: {
    noteHint: 'Optional. Nur für deine Unterlagen, der Person wird sie nicht gezeigt.',
  },
  confirmApprove: {
    cTitle: 'Diese Anfrage freigeben?',
    cTitle_other: '{{ count }} Anfragen freigeben?',
    cDescription: 'Erstellt ein Konto für {{ username }} und schickt eine E-Mail an {{ email }}.',
    cDescription_other: 'Erstellt {{ count }} Konten und schickt jeder Person eine E-Mail.',
  },
  confirmReject: {
    cTitle: 'Diese Anfrage ablehnen?',
    cTitle_other: '{{ count }} Anfragen ablehnen?',
    cDescription: 'Lehnt {{ username }} ab und schickt der Person eine E-Mail.',
    cDescription_other: 'Lehnt {{ count }} Anfragen ab und schickt jeder Person eine E-Mail.',
  },
  alerts: {
    approved: '{{ count }} Anfrage freigegeben',
    approved_other: '{{ count }} Anfragen freigegeben',
    rejected: '{{ count }} Anfrage abgelehnt',
    rejected_other: '{{ count }} Anfragen abgelehnt',
    refused: '{{ count }} konnte nicht beantwortet werden: Sie hat sich beim Warten geändert.',
    refused_other: '{{ count }} konnten nicht beantwortet werden: Sie haben sich beim Warten geändert.',
  },
  // The queue when many come at once (roadmap row 190).
  waiting: '{{ count }} wartet',
  waiting_other: '{{ count }} warten',
  selected: '{{ count }} ausgewählt',
  selected_other: '{{ count }} ausgewählt',
  selectAll: 'Alle auswählen',
  filter: {
    network: 'Aus {{ value }}',
    domain: 'Bei {{ value }}',
  },
  fromNetwork: '{{ network }} · {{ count }} an dem Tag',
  fromNetwork_other: '{{ network }} · {{ count }} an dem Tag',
  queuedBecause: {
    cap: 'Hierher geschickt, als die Konten des Tages erstellt waren.',
    away: 'Hierher geschickt, weil seit einer Woche keine Administrator:in da war.',
    domain: 'Hierher geschickt durch eine Regel für ihre E-Mail-Domain.',
    address: 'Hierher geschickt durch eine Regel für ihre Adresse.',
  },
  errors: {
    browse: 'Die Anfragen konnten nicht geladen werden.',
    approve: 'Die Anfrage konnte nicht freigegeben werden.',
    reject: 'Die Anfrage konnte nicht abgelehnt werden.',
    // Says what to do instead, because retrying cannot work.
    usernameTaken: 'Dieser Benutzername wurde vergeben, während die Anfrage wartete. Lehne sie ab und bitte um einen anderen.',
    alreadyDecided: 'Ein:e andere:r Administrator:in hat diese Anfrage schon beantwortet.',
    notVerified: 'Die Person hat ihre E-Mail-Adresse noch nicht bestätigt.',
  },
};
