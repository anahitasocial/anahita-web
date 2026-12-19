// Audio posts (roadmap row 137): a sound, sent as a video is. What is said
// of one where it is not what is said of a video (videos.js).
export default {
  cTitle: 'Audio',
  mTitle: 'Audio',
  upload: {
    preparingAt: 'Dein Audio wird vorbereitet · {{percent}} %',
    ready: 'Dein Audio ist veröffentlicht.',
    preparing: 'Dein Audio wird vorbereitet',
    processing: 'Dein Audio wird vorbereitet. Es wird veröffentlicht, sobald es fertig ist, und du kannst diese Seite verlassen.',
  },
  problems: {
    albumTooLarge: 'Dieses Album hat mehr Aufnahmen, als hier veröffentlicht werden können.',
    none: 'Wähle zuerst eine Audiodatei.',
    notAudio: 'Diese Datei ist kein Audio, das veröffentlicht werden kann. Verwende MP3, M4A, AAC, Ogg, Opus, WAV oder FLAC.',
    tooLarge: 'Diese Audiodatei ist größer als {{size}}.',
    tooLong: 'Das ist länger als erlaubt: {{minutes}} Minuten.',
    closed: 'Dieser Thread nimmt keine Antworten von dir mehr an, daher wurde das Audio nicht veröffentlicht.',
    tooMany: 'Du hast heute so viele Videos und Audios veröffentlicht, wie möglich ist.',
    off: 'Audios können hier nicht veröffentlicht werden.',
    encoding: 'Dieses Audio konnte nicht vorbereitet werden.',
    network: 'Das Hochladen hat nicht geklappt. Prüfe deine Verbindung und versuche es erneut.',
    failed: 'Etwas ist schiefgelaufen, und das Audio konnte nicht veröffentlicht werden.',
  },
  // The player (components/AudioPlayer.jsx, roadmap row 184): where the
  // sound is, for screen readers, the time left, and its settings behind
  // a cog: the speed.
  player: {
    // The bar at the bottom of the screen (roadmap row 226).
    nowPlaying: 'Läuft gerade',
    previous: 'Zurück',
    next: 'Weiter',
    close: 'Stoppen und schließen',
    shuffle: 'Zufallswiedergabe',
    recordings: 'Aufnahmen',
    position: 'Position',
    left: 'noch {{time}}',
    settings: 'Player-Einstellungen',
    speed: 'Tempo',
  },
  // An audio album (roadmap row 205): many recordings in one post.
  album: {
    preparing: 'Dein Album wird vorbereitet · {{done}} von {{count}} Aufnahmen fertig',
    recordings_one: '{{count}} Aufnahme',
    recordings_other: '{{count}} Aufnahmen',
    tooMany: 'Ein Album umfasst höchstens {{max}} Aufnahmen.',
    name: 'Name von Aufnahme {{number}}',
    remove: 'Aufnahme {{number}} entfernen',
    postedWithout: 'Dein Album ist veröffentlicht, ohne {{names}}: Ihre Vorbereitung ist fehlgeschlagen.',
  },
  // An audio post's cover, in its menu (roadmap row 184, phase 2).
  cover: {
    add: 'Cover hinzufügen',
    change: 'Cover ändern',
    remove: 'Cover entfernen',
    refused: 'Der Ton wird ohne es veröffentlicht; du kannst dem Beitrag ein Cover hinzufügen.',
  },
};
