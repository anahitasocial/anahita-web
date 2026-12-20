export default {
  scheduledDeletion_one: 'Löschung geplant · noch {{count}} Tag',
  scheduledDeletion_other: 'Löschung geplant · noch {{count}} Tage',
  about: 'Über',
  name: 'Name',
  alias: 'Alias',
  website: 'Website',
  // The About card's handle on the fediverse, copied when pressed.
  fediverse: {
    title: 'Fediverse',
    copy: 'Kopieren',
    copied: 'Kopiert',
  },
  // When a profile joined, or was made: "Joined" over "October 2026".
  since: {
    joined: 'Dabei seit',
    created: 'Erstellt',
  },
  body: 'Beschreibung',
  unknown: 'Unbekannt',
  // A profile the viewer may not see, which lets people ask to follow it.
  limited: {
    private: 'Dieses Profil ist privat. Seine Follower können es sehen.',
    request: 'Anfrage zum Folgen',
    requested: 'Angefragt',
    withdraw: 'Zurückziehen',
    failed: 'Das hat nicht geklappt.',
  },
  featured: {
    feature: 'Hervorheben',
    unfeature: 'Nicht mehr hervorheben',
    errors: {
      generic: 'Konnte nicht ändern, ob dieses Profil hervorgehoben ist. Bitte versuch es noch einmal.',
      conflict: 'Ein deaktiviertes oder archiviertes Profil kann nicht hervorgehoben werden.',
    },
  },
  delete: {
    // The card said nothing about what deletion does, whether it is
    // reversible, or when it takes effect — it offered one text field and a
    // red button. These strings are the disclosure.
    prompts: {
      challenge: 'Gib {{ alias }} ein, um zu bestätigen',
      inProgress: 'Wird gelöscht…',
    },
    errors: {
      generic: 'Dieses Profil konnte nicht gelöscht werden. Bitte versuch es noch einmal.',
      forbidden: 'Du darfst dieses Profil nicht löschen.',
      // Fallback only. The server sends a message naming the way out, and
      // it is more specific than this can be.
      lastSuperAdmin: 'Dies ist die einzige Person mit Super-Administrator-Rechten. Befördere zuerst jemand anderen oder mach dieses Konto zu Administrator:in, bevor du es löschst.',
    },
  },
  access: {
    title: 'Zugriff',
    cDescription: 'Wer dieses Profil sehen kann.',
    // One sentence per level, because the label alone does not say who
    // it means — "Mutuals" and "Following" are the site's words, not
    // everybody's.
    descriptions: {
      public: 'Alle, angemeldet oder nicht.',
      registered: 'Alle mit einem Konto hier.',
      followers: 'Leute, die diesem Profil folgen.',
      leaders: 'Leute, denen dieses Profil folgt.',
      mutuals: 'Leute, die diesem Profil folgen und denen es zurückfolgt.',
      admins: 'Admins dieses Profils.',
      myself: 'Sonst niemand.',
    },
    labels: {
      whoCanSee: 'Wer kann dieses Profil sehen?',
      othersCanRequestToFollow: 'Andere können anfragen, ob sie folgen dürfen',
      whoCanAddFollowers: 'Wer kann Follower hinzufügen?',
    },
    alerts: {
      success: 'Zugriff wurde aktualisiert',
      error: 'Zugriff konnte nicht aktualisiert werden.',
    },
  },
  permissions: {
    title: 'Berechtigungen',
    cDescription: 'Wer hier was tun darf.',
    about: [
      'Wer hier veröffentlichen, antworten und „Gefällt mir“ geben kann.',
      'Bis diese gespeichert sind, gelten die Standardwerte dieses Servers.',
    ],
    empty: 'Hier gibt es keine Berechtigungen einzustellen.',
    restoreDefaults: 'Standardwerte wiederherstellen',
    // Per actor type, because "Admins" of a person is that person.
    choices: {
      person: {
        registered: 'Angemeldete Personen',
        followers: 'Follower',
        leaders: 'Gefolgt',
        mutuals: 'Gegenseitig',
        admins: 'Nur ich',
      },
      group: {
        registered: 'Angemeldete Personen',
        followers: 'Follower',
        admins: 'Admins',
      },
    },
    // Shown under each choice in the open list — "Following" and "Mutuals"
    // are the site's words, not everybody's.
    // Words of a row's own, for a choice the shared words say wrongly
    // there: nobody may mention or tag you (roadmap row 103).
    entities: {
      mention: {
        choices: { admins: 'Niemand' },
        descriptions: { admins: 'Niemand außer dir.' },
      },
      // Who may add to a profile's collections and timelines
      // (anahita-services decision 60): a follower's post approved first.
      collection: {
        choices: { approve: 'Follower, nach Freigabe' },
        descriptions: { approve: 'Der Beitrag eines Followers kommt hinein, sobald er freigegeben ist.' },
      },
      timeline: {
        choices: { approve: 'Follower, nach Freigabe' },
        descriptions: { approve: 'Der Beitrag eines Followers kommt hinein, sobald er freigegeben ist.' },
      },
      tag: {
        choices: {
          registered: 'Alle Angemeldeten',
          approve: 'Jedes Mal bestätigen',
          admins: 'Niemand',
        },
        descriptions: {
          registered: 'Alle mit einem Konto hier. Du wirst sofort markiert.',
          approve: 'Du wirst jedes Mal gefragt. Niemand sieht die Markierung, bevor du sie annimmst.',
          admins: 'Niemand außer dir.',
        },
      },
    },
    descriptions: {
      person: {
        registered: 'Alle, die angemeldet sind',
        followers: 'Personen, die dir folgen',
        leaders: 'Personen, denen du folgst',
        mutuals: 'Ihr folgt einander',
        admins: 'Sonst niemand',
      },
      group: {
        registered: 'Alle, die angemeldet sind',
        followers: 'Personen, die {{ name }} folgen',
        admins: 'Die Admins von {{ name }}',
      },
    },
    // Replies on a profile narrower than registered follow its access.
    commentLocked: {
      followers: 'Follower — dieses Profil ist nur für Follower sichtbar.',
      readers: 'Alle, die dieses Profil sehen können, wie unter Zugriff eingestellt.',
    },
  },
  // A profile's verified domain (anahita-services roadmap row 63): its
  // settings card, the mark beside a name, and the About card.
  domain: {
    title: 'Domain',
    intro: 'Beweise, dass dieses Profil die Domain einer Website besitzt, und neben seinem Namen erscheint ein Zeichen.',
    add: 'Domain hinzufügen',
    addTitle: 'Domain hinzufügen',
    label: 'Domain',
    help: 'Die Domain einer Website oder ein Name darunter.',
    next: 'Weiter',
    record: 'Füge diesen TXT-Eintrag dort hinzu, wo das DNS der Domain verwaltet wird, und prüfe dann. Ein neuer Eintrag kann einige Minuten brauchen, bis er sichtbar ist.',
    name: 'Name',
    value: 'Wert',
    check: 'Prüfen',
    change: 'Ändern',
    remove: 'Entfernen',
    removeTitle: 'Domain entfernen?',
    removeText: 'Das Zeichen verschwindet. Um sie wieder hinzuzufügen, braucht es einen neuen Eintrag.',
    removed: 'Die Domain ist entfernt.',
    found: 'Gefunden. Das Zeichen erscheint neben dem Namen.',
    notFound: 'Noch nicht gefunden.',
    states: {
      proving: 'Wartet auf den Eintrag',
      verified: 'Bestätigt',
      fromFeed: 'Bestätigt durch die Website seines Feeds',
      failing: 'Der Eintrag ist {{when}} verschwunden. Das Zeichen bleibt eine Woche.',
      lapsed: 'Der Eintrag fehlt seit einer Woche. Das Zeichen ist weg, bis er wieder da ist.',
    },
    mark: 'Bestätigt: {{domain}}',
    about: 'Bestätigte Domain',
    fediverse: 'Ist dieses Profil im Fediverse, zeigen andere Server die Domain als Link darin und haken sie ab, sobald die Startseite der Website hiermit zurückverweist:',
    link: 'Link',
    errors: {
      not_a_domain: 'Das ist keine Domain.',
      domain_taken: 'Ein anderes Profil hat diese Domain schon bewiesen.',
      has_feed: 'Die Domain eines Kanals ist die seines Feeds.',
      tooMany: 'Zu oft geprüft. Versuche es später noch einmal.',
      generic: 'Das hat nicht geklappt. Versuche es noch einmal.',
    },
  },
  tabs: 'Profil-Tabs',
  addAdmins: 'Admins hinzufügen',
};
