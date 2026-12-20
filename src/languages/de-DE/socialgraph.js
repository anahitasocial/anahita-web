export default {
  counts: {
    followers_one: 'Follower',
    followers_other: 'Follower',
    following: 'gefolgt',
  },
  cTitle: 'Soziales Netz',
  mTitle: 'Soziales Netz',
  followers: 'Follower',
  leaders: 'Gefolgt',
  mutuals: 'Gemeinsam',
  blocks: 'Blockiert',
  mutes: 'Stummgeschaltet',
  followsYou: 'Folgt dir',
  // A profile's header, once following (roadmap row 146): its menu.
  following: {
    title: 'Gefolgt',
    notifyOn: 'Benachrichtigungen an',
    notifyOff: 'Benachrichtigungen aus',
    failed: 'Das ließ sich nicht ändern.',
  },
  // The servers the viewer blocked for themselves (roadmap row 152).
  servers: {
    title: 'Blockierte Server',
    count_one: '1 Server',
    count_other: '{{count}} Server',
    none: 'Du hast keinen Server blockiert.',
    add: 'Server blockieren',
    placeholder: 'server.example',
    block: 'Blockieren',
    invalid: 'Kein Servername.',
    bluesky: 'Server auf Bluesky lassen sich nicht unterscheiden. Blockiere Konten dort einzeln.',
    failed: 'Das hat nicht geklappt.',
    menu: 'Server blockieren',
    confirmTitle: '{{domain}} blockieren?',
    confirmText: 'Du siehst keine Beiträge, Antworten oder Benachrichtigungen mehr von Leuten auf {{domain}}, und deine Folgebeziehungen dorthin enden. Dort wird niemand benachrichtigt.',
    done: '{{domain}} ist blockiert',
  },
  // Who may see the lists (roadmap row 151).
  graphAccess: {
    title: 'Follower und Gefolgte',
    cDescription: 'Wer diese Listen sehen kann.',
    about: [
      'Wer die Listen der Follower und Gefolgten sehen kann.',
      'Die Zahlen bleiben auf dem Profil.',
    ],
    same: 'Wie dieses Profil',
    sameDescription: 'Wer dieses Profil sehen kann',
    whoCanSee: 'Wer kann sie sehen?',
    saved: 'Gespeichert',
    notSaved: 'Konnte nicht gespeichert werden. Versuch es gleich noch einmal.',
  },
  // A list its profile keeps to some people.
  hidden: '{{ name }} zeigt diese Liste nur manchen.',
  // Removing a follower, which is not a block (roadmap row 150).
  removeFollower: {
    title: '{{name}} entfernen?',
    message: 'Die Person folgt dir dann nicht mehr. Sie wird nicht benachrichtigt und kann dir wieder folgen.',
  },
  // Somebody from another server who moved their account.
  moved: {
    to: 'Umgezogen zu',
    view: 'Neues Profil ansehen',
  },
  followFailed: '{{ name }} konnte gerade nicht gefolgt werden. Versuch es gleich noch einmal.',
  unfollowFailed: 'Entfolgen von {{ name }} hat gerade nicht geklappt. Versuch es gleich noch einmal.',
  blockedNotice: {
    title: 'Du hast {{name}} blockiert',
    help: 'Diese Person kann dir nicht folgen, deine Beiträge hier nicht sehen, dir nicht antworten und nichts von dir mit „Gefällt mir“ markieren, und du siehst ihre nicht. Wenn du dein Bluesky-Konto verbunden hast, ist sie auch dort blockiert.',
  },
  order: {
    label: 'Reihenfolge',
    latest: 'Neueste',
    oldest: 'Älteste',
  },
  open: 'Follower: {{ count }}. Zeigen, wer sie sind',
  failed: 'Diese Liste konnte nicht geladen werden.',
  // Finding somebody in one of the lists by name.
  search: 'Nach Namen finden',
  noMatch: 'Niemand hier heißt so.',
  none: {
    followers: 'Keine Follower zu zeigen.',
    leaders: 'Folgt niemandem, den du sehen kannst.',
    mutuals: 'Niemand, dem du folgst, folgt diesem Profil.',
  },
  // Inviting people to follow a group.
  invite: {
    open: 'Einladen',
    title: 'Leute einladen, {{ name }} zu folgen',
    tabs: {
      followers: 'Deine Follower',
      waiting: 'Eingeladen',
    },
    search: 'Follower nach Namen finden',
    help: 'Deine Follower, die noch nicht folgen. Alle werden benachrichtigt und entscheiden selbst.',
    noFollowers: 'Von deinen Followern ist niemand mehr einzuladen.',
    noMatch: 'Niemand, den du noch einladen kannst, heißt so.',
    send_one: '{{ count }} Person einladen',
    send_other: '{{ count }} Personen einladen',
    send_zero: 'Einladen',
    tooMany: 'Du hast in letzter Zeit viele Leute eingeladen. Versuch es morgen noch einmal.',
    failed: 'Das hat nicht geklappt.',
    noneWaiting: 'Niemand muss noch antworten.',
    by: 'Eingeladen von {{ name }}',
    withdraw: 'Zurückziehen',
    accept: 'Annehmen',
    decline: 'Ablehnen',
    invited: 'Du wurdest eingeladen, dieser Gruppe zu folgen.',
    answered: {
      accepted: 'Du hast angenommen.',
      declined: 'Du hast abgelehnt.',
      gone: 'Diese Einladung gilt nicht mehr.',
    },
    results: {
      invited: 'Eingeladen',
      already_follower: 'Folgt der Gruppe schon',
      not_follower: 'Folgt dir nicht',
      blocked: 'Kann nicht eingeladen werden',
      // Declined lately: the inviter is not told so.
      cooldown: 'Kann noch nicht eingeladen werden',
      pending: 'Schon eingeladen',
      requested: 'Hat angefragt, ob sie folgen darf, und wartet auf eine Antwort',
      unavailable: 'Kann nicht eingeladen werden',
      full: 'Zu viele Einladungen sind offen',
      closed: 'Diese Veranstaltung ist vorbei oder wurde abgesagt',
    },
  },
  blocked: {
    title: 'Leute, die du blockiert hast',
    manage: 'Verwalten',
    count_one: '1 Person',
    count_other: '{{count}} Personen',
    search: 'Jemanden finden, den du blockiert hast',
    noMatch: 'Niemand, den du blockiert hast, heißt so.',
    none: 'Du hast niemanden blockiert.',
    failed: 'Das hat nicht geklappt.',
  },
  // Muting somebody (roadmap row 133): the dialog, and the list of whom
  // the viewer muted, in their settings.
  mute: {
    title: '{{name}} stummschalten?',
    help: 'Beiträge, geteilte Beiträge und Antworten dieser Person verschwinden aus deinen Feeds und Listen; ihr Profil bleibt, wie es ist. Sie erfährt nichts davon und kann dir weiter folgen.',
    hideNotifications: 'Ihre Benachrichtigungen ausblenden',
    for: 'Dauer',
    lengths: {
      always: 'Bis ich es aufhebe',
      day: '1 Tag',
      week: '1 Woche',
      month: '1 Monat',
    },
    failed: 'Das hat nicht geklappt.',
  },
  muted: {
    title: 'Leute, die du stummgeschaltet hast',
    search: 'Jemanden finden, den du stummgeschaltet hast',
    noMatch: 'Niemand, den du stummgeschaltet hast, heißt so.',
    none: 'Niemand stummgeschaltet.',
    failed: 'Das hat nicht geklappt.',
    until: 'Bis {{when}}',
  },
  // Who a group or an event has blocked, in its settings.
  groupBlocked: {
    title: 'Für {{name}} blockierte Leute',
    search: 'Blockierte Person finden',
    noMatch: 'Keine blockierte Person heißt so.',
    none: 'Niemand ist blockiert.',
  },
  // A group or an event blocking whoever wrote something in it.
  blockFromOwner: {
    action: 'In der Gruppe blockieren',
    actionEvent: 'In der Veranstaltung blockieren',
    title: 'In {{name}} blockieren?',
    confirm: '{{person}} kann {{name}} dann nicht mehr sehen und dort nicht mehr mitmachen, und was diese Person dort veröffentlicht, geantwortet und mit „Gefällt mir“ markiert hat, wird vor allen verborgen. Nichts wird gelöscht: Wer die Blockierung in den Einstellungen von {{name}} aufhebt, holt alles zurück.',
    done: 'In {{name}} blockiert.',
    failed: 'Das hat nicht geklappt.',
  },
};
