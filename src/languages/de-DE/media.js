export default {
  // Before the name of the admin who wrote a channel's post, which only
  // the channel's admins see.
  addedBy: 'Hinzugefügt von',
  writtenBy: 'Geschrieben von',
  // What an article or a topic holds, under its opening in a list.
  summary: {
    photos_one: '{{count}} Foto',
    photos_other: '{{count}} Fotos',
    videos_one: '{{count}} Video',
    videos_other: '{{count}} Videos',
    citations_one: '{{count}} Quellenangabe',
    citations_other: '{{count}} Quellenangaben',
  },
  // What an article shows within itself, and lists at its end.
  // A post's Cited by tab: what cites it here.
  citations: {
    citedBy: 'Zitiert von',
  },
  // What kind of post one is, where a list holds several kinds (Cited by).
  kinds: {
    note: 'Notiz',
    article: 'Artikel',
    topic: 'Thema',
    photo: 'Foto',
    video: 'Video',
    audio: 'Audio',
    collection: 'Sammlung',
  },
  embed: {
    in: 'in',
    citations: 'Quellenangaben',
    opensNewTab: 'Öffnet in einem neuen Tab',
    readMore: 'Weiterlesen',
    viewProfile: 'Profil ansehen',
  },
  // A video from elsewhere, not kept here: its poster leads to it.
  videoElsewhere: 'Auf {{site}} abspielen',
  // Played here once asked for: what the poster says meanwhile.
  elsewhere: {
    play: 'Abspielen',
    getting: 'Video wird geholt…',
    failed: 'Dieses Video kann hier nicht abgespielt werden.',
  },
  stepper: {
    position: '{{index}} von {{total}}',
    next: 'Nächster Beitrag',
    previous: 'Vorheriger Beitrag',
    permalink: 'Permalink öffnen',
    home: 'Zur Startseite',
    open: 'In der Großansicht öffnen',
    zoomIn: 'Auf volle Größe vergrößern',
    zoomOut: 'Auf Fenstergröße verkleinern',
    fullScreen: 'Vollbild',
    exitFullScreen: 'Vollbild beenden',
    showDetails: 'Details einblenden',
    hideDetails: 'Details ausblenden',
  },
  confirm: {
    delete: 'Willst du diesen Beitrag löschen?',
  },
  // Pinning a post to the profile it is on.
  pin: {
    pin: 'Am Profil anheften',
    unpin: 'Lösen',
    label: 'Angeheftet',
    pinned: 'Angeheftet. Er steht jetzt ganz oben im Profil.',
    unpinned: 'Gelöst.',
    failed: 'Das hat nicht geklappt.',
  },
  // A post's interactions: who liked, reposted, quoted and replied.
  activity: {
    title: 'Interaktionen',
    likes: 'Gefällt mir {{ count }}',
    reposts: 'Reposts {{ count }}',
    quotes: 'Zitate {{ count }}',
    replies: 'Antworten {{ count }}',
    none: 'Hier gibt es nichts, was du sehen kannst.',
    failed: 'Diese Liste konnte nicht geladen werden.',
    open: 'Öffnen',
    signIn: 'Melde dich an, um zu sehen, wer es war.',
    private: 'Die Leute hier halten ihr Profil privat.',
  },
  // An avatar or a cover the server would not take.
  // Where a picture's subject is, so every crop keeps it (roadmap row 136).
  focal: {
    title: 'Fokuspunkt',
    help: 'Tippen Sie auf das Motiv. Jeder Ausschnitt des Bildes behält es im Blick.',
    failed: 'Der Fokuspunkt konnte nicht gespeichert werden.',
  },
  reposition: {
    title: 'Verschieben',
    hint: 'Zum Verschieben ziehen',
    failed: 'Die Position des Titelbilds konnte nicht gespeichert werden.',
  },
  image: {
    tooLarge: 'Dieses Bild ist zu groß. Das Limit liegt bei 10 MB.',
    unsupported: 'Nur JPEG- und PNG-Bilder können hochgeladen werden.',
    unreadable: 'Diese Datei konnte nicht als Bild gelesen werden.',
    failed: 'Das Bild konnte nicht hochgeladen werden.',
  },
  // Saving a post to find it again. Private to whoever saved it.
  saved: {
    title: 'Gespeichert',
    private: 'Nur du kannst deine gespeicherten Beiträge sehen',
    save: 'Speichern',
    remove: 'Nicht mehr speichern',
    saved: 'Gespeichert. Du findest es im Menü unter Gespeichert.',
    removed: 'Aus Gespeichert entfernt.',
    failed: 'Das hat nicht geklappt.',
    empty: 'Noch nichts gespeichert.',
    loadFailed: 'Deine gespeicherten Beiträge konnten nicht geladen werden.',
  },
  // The language button in the composer.
  language: {
    label: 'Sprache: {{ name }}',
  },
  // Downloading a photo or a video, where whoever posted it allows it.
  download: {
    allowed: 'Herunterladen erlaubt. Tippe, damit niemand dies mehr herunterladen kann.',
    notAllowed: 'Herunterladen nicht erlaubt. Tippe, damit alle, die dies sehen können, es herunterladen können.',
    allow: 'Herunterladen erlauben',
    stop: 'Herunterladen nicht erlauben',
    failed: 'Das konnte nicht geändert werden.',
    photo: 'Foto {{number}} von {{count}}',
    default: {
      title: 'Herunterladen',
      label: 'Leute dürfen die hier veröffentlichten Fotos und Videos herunterladen',
      help: 'Womit ein neues Foto oder Video beginnt. Nur wer einen Beitrag sehen kann, kann ihn herunterladen, jeder Beitrag lässt sich einzeln einstellen, und eine Änderung hier ändert nichts an dem, was schon veröffentlicht ist. Andere Server, die deine Beiträge erreichen, bieten womöglich ihren eigenen Download an.',
      saved: 'Gespeichert.',
      notSaved: 'Das konnte nicht gespeichert werden.',
    },
  },
};
