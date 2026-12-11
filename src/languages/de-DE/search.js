export default {
  cTitle: 'Suche',
  mTitle: 'Suche',
  sort: 'Sortieren nach',
  // What is searched among, in the search's options.
  show: 'Anzeigen',
  // How many a search finds, in its bar.
  found_one: '{{ shown }} gefunden',
  found_other: '{{ shown }} gefunden',
  sortOptions: {
    relevant: 'Relevanteste',
    recent: 'Neueste',
  },
  filterNodeTypes: {
    all: 'Alle',
    posts: 'Beiträge',
    media: 'Medien',
    actors: 'Profile',
    feeds: 'Feeds',
  },
  failed: 'Die Suche hat gerade nicht geklappt.',
  retry: 'Noch einmal versuchen',
  boxPlaceholder: 'Suchen...',
  recent: {
    title: 'Letzte Suchen',
    forget: '„{{ term }}“ vergessen',
    clear: 'Löschen',
  },
  distance: {
    unavailable: 'Dieser Browser kann nicht sagen, wo du bist, daher ist diese Suche nicht nach Entfernung begrenzt.',
    refused: 'Dein Browser hat nicht mitgeteilt, wo du bist, daher ist diese Suche nicht nach Entfernung begrenzt. Erlaube dieser Website, deinen Standort zu kennen, um in der Nähe zu suchen.',
  },
  distanceLabel: 'Entfernung',
  anywhere: 'Überall',
  within: 'Im Umkreis von {{ radius }} km',
  km: '{{ radius }} km',
  // The dialog the bar's one button opens: order, choices and distance
  // (roadmap row 164). `open` is what the button says to a screen reader.
  options: {
    title: 'Suchoptionen',
    open: 'Suchoptionen: {{summary}}',
    more: 'Weitere Optionen',
    cancel: 'Abbrechen',
    done: 'Fertig',
  },
  choices: {
    followedFirst: 'Profile, denen ich folge, zuerst',
    followedFirstHelp: 'Die Personen, Gruppen und Veranstaltungen, denen du folgst, und was dort veröffentlicht wird, vor allem anderen',
    recentFirst: 'Neuere Ergebnisse zuerst',
    recentFirstHelp: 'Unter gleich gut passenden Ergebnissen die neuesten zuerst',
  },
  weights: {
    // What the (i) beside the title opens: how Most relevant orders.
    howItWorks: [
      'Ergebnisse, die am besten zu deinen Wörtern passen, kommen zuerst: ein Handle oder ein Name genau, dann Namen, die damit beginnen, dann Hashtags, dann Wörter in Beiträgen. Wie beliebt ein Beitrag auch ist, ein besserer Treffer kommt vor ihm.',
      'Unter gleich gut passenden Ergebnissen kommen die zuerst, die Leute nützlich fanden: Jedes „Gefällt mir“, jedes Speichern, jede Antwort, jeder Follower und jede Quellenangabe zählt. Viele davon helfen, aber ein einziger sehr beliebter Beitrag verdrängt nicht alles andere.',
      'Nichts rutscht nach unten, nur weil es alt ist. Aktuelles Interesse zählt etwas mehr und lässt standardmäßig über etwa ein Jahr nach, sodass ein Leitfaden, der diesen Monat gespeichert wurde, so weit oben steht wie die Nachrichten dieser Woche. Quellenangaben lassen nicht nach.',
      'Wem und was du folgst und was dort veröffentlicht wird, bekommt einen Schub.',
      'Deine Regler multiplizieren für dich die Gewichte dieses Servers: Aus ignoriert ein Signal, Viel mehr verdoppelt es. Sie ändern nur, was du siehst.',
    ],
    open: 'Ranking-Algorithmus anpassen',
    openHelp: 'Wie viel jedes Zeichen, dass etwas nützlich war, für dich zählt',
    title: '„Relevanteste“ anpassen',
    help: 'Ergebnisse, die zu deinen Wörtern passen, kommen zuerst. Unter ihnen entscheiden diese, welche vor den anderen kommen. Sie ändern nur, was du siehst.',
    names: {
      like: 'Gefällt mir',
      save: 'Speicherungen',
      reply: 'Antworten',
      follow: 'Follower',
      cite: 'Quellenangaben',
      following: 'Wem oder was ich folge',
    },
    steps: {
      off: 'Aus',
      less: 'Weniger',
      asIs: 'Wie es ist',
      more: 'Mehr',
      muchMore: 'Viel mehr',
    },
    cancel: 'Abbrechen',
    reset: 'Zurücksetzen',
    save: 'Speichern',
    saved: 'Suche angepasst.',
    notSaved: 'Suche konnte nicht angepasst werden. Versuch es noch einmal.',
  },
  nothingFound: 'Nichts passt zu „{{ term }}“.',
  foundUnder_one: '{{ count }} unter {{ tab }}',
  foundUnder_other: '{{ count }} unter {{ tab }}',
};
