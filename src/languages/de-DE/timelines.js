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
  // An auto-generated timeline (roadmap row 203), from Add timeline.
  generate: {
    label: 'Automatisch erstellen',
    help: 'Aus Hashtags und Orten',
    start: 'Beginn',
    end: 'Ende',
    narrow: 'Füge einen Hashtag oder einen Ort hinzu.',
    times: 'Wähle einen Beginn und ein späteres Ende. Der Beginn darf nicht in der Zukunft liegen.',
    counting: 'Beiträge werden gezählt …',
    count_one: '{{count}} Beitrag wird gesammelt.',
    count_other: '{{count}} Beiträge werden gesammelt.',
    count_zero: 'Noch passen keine Beiträge.',
    tooMany: 'Mehr als 100 Beiträge. Grenze die Hashtags, Orte oder Daten ein.',
    make: 'Erstellen',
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
