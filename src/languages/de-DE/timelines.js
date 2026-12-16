export default {
  count_one: '{{count}} Beitrag',
  count_other: '{{count}} Beiträge',
  cTitle: 'Zeitleisten',
  mTitle: 'Zeitleisten',
  // What followers asked to put in it, for whoever may change it
  // (decision 60).
  waiting: {
    button_one: '{{count}} wartet',
    button_other: '{{count}} warten',
    title: 'Wartet auf Freigabe',
    from: 'Von {{name}}',
    decline: 'Ablehnen',
    approve: 'Freigeben',
    approved: 'Freigegeben und in der Zeitleiste',
    declined: 'Abgelehnt',
    failed: 'Das hat nicht geklappt. Versuch es noch einmal.',
  },
  add: {
    menu: 'Zur Zeitleiste hinzufügen',
    title: 'Zur Zeitleiste hinzufügen',
    whose: 'Wessen Zeitleisten',
    new: 'Neue Zeitleiste',
    button: 'Zeitleiste hinzufügen',
    // The header's red dot, and its dialog (roadmap row 220).
    record: 'Zeitleiste aufnehmen',
    // On the header's record button, as on a camera.
    rec: 'REC',
    // Under the title of the Add dialog: what it is.
    intro: 'Eine Zeitleiste ist eine Reihe von Beiträgen von Ihnen und anderen, entlang von Daten angeordnet.',
    // Above its buttons: a new one is a draft (decision 49).
    draft: 'Die Zeitleiste bleibt ein Entwurf und ist nur für Sie sichtbar, bis Sie sie veröffentlichen.',
    make: 'Erstellen',
    description: 'Beschreibung',
    newPlaceholder: 'Titel',
    newLabel: 'Titel der neuen Zeitleiste',
    search: 'In deinen Zeitleisten suchen',
    none: 'Keine Zeitleiste mit diesem Namen',
    failed: 'Das hat nicht geklappt. Versuch es noch einmal.',
    full: 'Diese Zeitleiste enthält schon 100 Beiträge',
    tooMany: 'Viel hinzugefügt in einer Stunde. Versuch es später noch einmal.',
    suggested: 'Vorgeschlagen',
    // A post asked for, on a profile where the viewer only asks
    // (decision 60).
    waiting: 'Wartet auf Freigabe',
    asks: 'Jeder Beitrag, den du hinzufügst, wartet auf Freigabe.',
    waitingFull: 'In dieser Zeitleiste warten schon 100 Beiträge',
  },
  // A post in it, from the ⋮ on its card: Edit, its date and caption in
  // one dialog (decision 58), and Reset, back to the post's own date, with
  // no caption.
  item: {
    date: 'Datum',
    precision: 'Wie genau',
    precisions: {
      year: 'Jahr',
      month: 'Monat',
      day: 'Tag',
      minute: 'Tag und Uhrzeit',
    },
    invalid: 'Kein Datum',
    // What a visitor reads beside it, as a gallery's wall card beside a work.
    caption: 'Bildtext',
    placeholder: 'Schreib einen Bildtext',
    help: 'Was Besucher daneben lesen, wie an der Wand einer Galerie. Nur in dieser Zeitleiste: Der Beitrag ändert sich nicht.',
    reset: 'Zurücksetzen',
    resetTitle: 'Zurücksetzen?',
    resetMessage: 'Zurück zum Datum, an dem er gepostet wurde, ohne Bildtext. Der Beitrag ändert sich nicht.',
    saved: 'Gespeichert',
    wasReset: 'Zurückgesetzt',
    failed: 'Das hat nicht geklappt. Versuch es noch einmal.',
  },
  pin: {
    pin: 'In Zeitleisten anheften',
    unpin: 'Aus Zeitleisten lösen',
    pinned: 'Angeheftet. Sie steht jetzt zuerst in Zeitleisten.',
    unpinned: 'Gelöst.',
    tooMany: 'Sechs sind schon angeheftet. Löse zuerst eine.',
    failed: 'Das hat nicht geklappt. Versuch es noch einmal.',
  },
  remove: {
    menu: 'Entfernen',
    removed: 'Aus der Zeitleiste entfernt',
    failed: 'Das hat nicht geklappt. Versuch es noch einmal.',
    title: 'Aus der Zeitleiste entfernen?',
    message: 'Der Beitrag wird nicht gelöscht. Er bleibt, wo er veröffentlicht wurde.',
    confirm: 'Entfernen',
  },
  draft: {
    chip: 'Entwurf',
    explain: 'Nur du siehst sie, bis du sie veröffentlichst.',
    publish: 'Veröffentlichen',
    published: 'Veröffentlicht',
    failed: 'Das hat nicht geklappt. Versuch es noch einmal.',
  },
  // A recorded timeline (roadmap rows 203 and 220), from Add timeline.
  generate: {
    // Record timeline's steps (roadmap row 220), under its stepper, and
    // its last step's two ways: Record, from now, or Capture, a time
    // that has passed.
    steps: {
      details: 'Details',
      terms: 'Beiträge',
      when: 'Wann',
    },
    capture: 'Erfassen',
    recordHelp: 'Beginnt jetzt und sammelt Beiträge, sobald sie eintreffen, für die gewählten Tage.',
    captureHelp: 'Sammelt einmal die Beiträge eines vergangenen Zeitraums.',
    publishWhenDone: 'Veröffentlichen, wenn fertig',
    startNeeded: 'Wähle, wann sie beginnt.',
    termsHelp: 'Beiträge mit einem dieser Hashtags oder Orte.',
    termsHelpBy: 'Beiträge mit einem dieser Hashtags oder Orte, geschrieben von den ausgewählten Personen.',
    termsHelpOnlyBy: 'Jeder Beitrag, den die ausgewählten Personen geschrieben haben.',
    start: 'Beginn',
    startHelp: 'Wann sie begann',
    end: 'Ende',
    endHelp: 'Jetzt, wenn leer',
    days: 'Aufnehmen für',
    daysCount_one: '{{count}} Tag',
    daysCount_other: '{{count}} Tage',
    narrow: 'Füge einen Hashtag, einen Ort oder eine Person hinzu.',
    times: 'Wähle einen Beginn, der nicht in der Zukunft liegt, und ein Ende danach.',
    counting: 'Beiträge werden gezählt …',
    count_one: '{{count}} Beitrag in diesem Zeitraum.',
    count_other: '{{count}} Beiträge in diesem Zeitraum.',
    count_zero: 'Keine Beiträge in diesem Zeitraum.',
    tooMany: 'Mehr als 100 Beiträge. Grenze die Hashtags, Orte oder Daten ein.',
    make: 'Aufnehmen',
  },
  recorder: {
    record: 'Aufnehmen',
    change: 'Ändern, was sie sammelt',
    keeps: 'Was darin ist, bleibt, und was du herausgenommen hast, bleibt draußen.',
    stop: 'Beenden',
    passed: '{{time}} vergangen',
    left: 'noch {{time}}',
    stopped_one: 'Beendet. Aufnehmen sammelt {{count}} Tag lang.',
    stopped_other: 'Beendet. Aufnehmen sammelt {{count}} Tage lang.',
    showLeft: 'Verbleibende Zeit zeigen',
    showPassed: 'Vergangene Zeit zeigen',
    failed: 'Das hat nicht geklappt. Versuch es noch einmal.',
    clock: {
      dh: '{{d}} T {{h}} Std',
      hm: '{{h}} Std {{m}} Min',
      m: '{{m}} Min',
    },
  },
  items: {
    empty: 'Noch keine Beiträge darin',
  },
  // Its order, on its page, turned over by whoever may change it.
  order: {
    label: 'Reihenfolge',
    oldest: 'Älteste zuerst',
    newest: 'Neueste zuerst',
    toNewest: 'Neueste zuerst zeigen',
    toOldest: 'Älteste zuerst zeigen',
    failed: 'Das hat nicht geklappt. Versuch es noch einmal.',
  },
  views: {
    beside: 'Nebeneinander',
    line: 'Zeitleiste',
  },
};
