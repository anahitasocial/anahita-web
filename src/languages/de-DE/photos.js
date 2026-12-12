export default {
  cTitle: 'Fotos',
  mTitle: 'Fotos',
  // The photos card on a profile: its link to the Photos tab.
  seeAll: 'Alle ansehen',
  composer: {
    namePlaceholder: 'Titel des Fotos ...',
    bodyPlaceholder: 'Schreib eine Beschreibung ...',
  },
  editor: {
    add: 'Fotos hinzufügen',
    // Where a post may hold a video instead.
    addOrVideo: 'Fotos oder Video',
    addMore: 'Weiteres hinzufügen',
    limit: 'Bis zu {{max}} Fotos pro Beitrag. Das erste wird zuerst gezeigt.',
    first: 'Erstes',
    leftOut_one: 'Ein Beitrag fasst {{max}} Fotos, daher wurde 1 der ausgewählten weggelassen.',
    leftOut_other: 'Ein Beitrag fasst {{max}} Fotos, daher wurden {{count}} der ausgewählten weggelassen.',
    remove: 'Dieses Foto entfernen',
    earlier: 'Nach vorne',
    later: 'Nach hinten',
    alt: 'ALT',
    describe: 'Dieses Foto beschreiben',
    described: 'Beschreibung ändern',
    describeTitle: 'Dieses Foto beschreiben',
    altLabel: 'Bildbeschreibung',
    askAlt: 'Bildbeschreibung',
    askAltWhy: 'Sie wird Menschen vorgelesen, die das Foto nicht sehen können, und angezeigt, wenn ein Foto nicht lädt.',
    altWhy: 'Wird Menschen vorgelesen, die das Foto nicht sehen können. Das ist nicht die Bildunterschrift: Beschreib, was auf dem Bild ist.',
    altHelp: 'Zum Beispiel: eine Zwergbanane an einem Fenster, neben einem grauen Sessel.',
    undescribed_one: '1 Foto hat noch keine Bildbeschreibung.',
    undescribed_other: '{{count}} Fotos haben noch keine Bildbeschreibung.',
    uploading: 'Wird hochgeladen',
    failed: 'Dieses Foto wurde nicht hochgeladen.',
    notFollowing: 'Du folgst dieser Gruppe nicht mehr.',
    forbidden: 'Du kannst hier nicht mehr posten.',
    retry: 'Noch einmal',
    unsupported: 'Nur JPEG- und PNG-Fotos können hochgeladen werden.',
    tooLarge: 'Dieses Foto ist zu groß. Das Limit liegt bei 10 MB.',
    unreadable: 'Diese Datei konnte nicht als Foto gelesen werden.',
    stillUploading: 'Die Fotos werden noch hochgeladen. Versuch es gleich noch einmal.',
  },
  // On a photo that has a description, for somebody who can see it.
  alt: {
    show: 'Beschreibung dieses Fotos lesen',
    title: 'Bildbeschreibung',
  },
  // In place of the pictures of a post from another server that are no
  // longer stored here.
  removed: {
    kept: 'Dieser Beitrag hat ein Bild, das hier nicht mehr gespeichert ist.',
    kept_other: 'Dieser Beitrag hat {{count}} Bilder, die hier nicht mehr gespeichert sind.',
    show: 'Bild zeigen',
    show_other: 'Bilder zeigen',
    gone: 'Das Bild dieses Beitrags ist auf {{domain}} nicht mehr verfügbar.',
    gone_other: 'Die {{count}} Bilder dieses Beitrags sind auf {{domain}} nicht mehr verfügbar.',
    failed: 'Sie konnten gerade nicht abgerufen werden. Versuch es gleich noch einmal.',
  },
  // How a post of several photos is shown on its own page.
  views: {
    carousel: 'Karussell',
    masonry: 'Mosaik',
    grid: 'Raster',
  },
  // Its photos alone, one at a time, over the whole screen.
  slideshow: {
    open: 'Diashow',
    play: 'Abspielen',
    pause: 'Anhalten',
  },
  slides: {
    position: '{{index}} von {{total}}',
    next: 'Nächstes Foto',
    previous: 'Vorheriges Foto',
    // A slide on a profile whose post holds more photos.
    album: 'Mehrere Fotos',
  },
  // How a photo was taken (roadmap row 192): the setting that shares it,
  // and the line and dialog under a photo on its own page.
  camera: {
    title: 'Kameradaten',
    label: 'Kameradaten anzeigen',
    help: 'Kamera, Objektiv und Einstellungen, mit denen deine Fotos aufgenommen wurden, und wann, unter jedem Foto. Nie, wo sie aufgenommen wurden.',
    kept: 'Andere Server bekommen sie mit jedem Beitrag, den du verfasst oder bearbeitest, solange dies eingeschaltet ist, und behalten, was sie bekommen haben.',
    saved: 'Die Einstellung wurde gespeichert.',
    notSaved: 'Die Einstellung konnte nicht gespeichert werden.',
    lens: 'Objektiv',
    focalLength: 'Brennweite',
    focalLength35: 'Kleinbildäquivalent',
    aperture: 'Blende',
    shutter: 'Belichtungszeit',
    iso: 'ISO',
    flash: 'Blitz',
    fired: 'Ausgelöst',
    notFired: 'Nicht ausgelöst',
    taken: 'Aufgenommen',
    postedOn: 'Veröffentlicht am {{ date }}',
    takenOn: 'Aufgenommen am {{ date }}',
  },
  settings: {
    photo: {
      add: 'Wer kann Fotos in diesem Profil veröffentlichen?',
      addcomment: 'Wer kann auf Fotos antworten?',
    },
    set: {
      add: 'Wer kann Alben in diesem Profil erstellen?',
      addcomment: 'Wer kann auf Alben antworten?',
    },
  },
};
