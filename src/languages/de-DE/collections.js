export default {
  // How many posts it holds that the viewer may see, beside its date.
  count_one: '{{count}} Beitrag',
  count_other: '{{count}} Beiträge',
  cTitle: 'Sammlungen',
  mTitle: 'Sammlungen',
  // Add to collection, in a post's menu.
  // What followers asked to put in it, for whoever may change it
  // (decision 60).
  waiting: {
    button_one: '{{count}} wartet',
    button_other: '{{count}} warten',
    title: 'Wartet auf Freigabe',
    from: 'Von {{name}}',
    decline: 'Ablehnen',
    approve: 'Freigeben',
    approved: 'Freigegeben und in der Sammlung',
    declined: 'Abgelehnt',
    failed: 'Das hat nicht geklappt. Versuch es noch einmal.',
  },
  add: {
    menu: 'Zur Sammlung hinzufügen',
    title: 'Zur Sammlung hinzufügen',
    // The profile whose collections the list is, where the post is on another.
    whose: 'Wessen Sammlungen',
    new: 'Neue Sammlung',
    button: 'Sammlung hinzufügen',
    // Under the title of the Add dialog: what it is.
    intro: 'Eine Sammlung ist eine Reihe von Beiträgen von Ihnen und anderen, in der Reihenfolge, die Sie wählen.',
    // Above its buttons: a new one is a draft (decision 49).
    draft: 'Die Sammlung bleibt ein Entwurf und ist nur für Sie sichtbar, bis Sie sie veröffentlichen.',
    make: 'Erstellen',
    description: 'Beschreibung',
    newPlaceholder: 'Titel',
    newLabel: 'Titel der neuen Sammlung',
    search: 'In deinen Sammlungen suchen',
    none: 'Keine Sammlung mit diesem Namen',
    failed: 'Das hat nicht geklappt. Versuch es noch einmal.',
    full: 'Diese Sammlung enthält schon 100 Beiträge',
    tooMany: 'Viel hinzugefügt in einer Stunde. Versuch es später noch einmal.',
    // Marked on those likely to suit the post (decision 52).
    suggested: 'Vorgeschlagen',
    // A post asked for, on a profile where the viewer only asks
    // (decision 60).
    waiting: 'Wartet auf Freigabe',
    asks: 'Jeder Beitrag, den du hinzufügst, wartet auf Freigabe.',
    waitingFull: 'In dieser Sammlung warten schon 100 Beiträge',
  },
  // Arrange, in a collection's menu: its posts dragged into order.
  arrange: {
    menu: 'Anordnen',
    title: 'Anordnen',
    explain: 'Zieh einen Beitrag am Griff an seinen Platz. Nichts ändert sich, bevor du speicherst.',
    handle: '{{name}} verschieben',
    instructions: 'Um einen Beitrag aufzunehmen, drück die Leertaste oder Eingabe. Verschieb ihn mit den Pfeiltasten und drück dann erneut Leertaste oder Eingabe, um ihn abzulegen, oder Escape, um abzubrechen.',
    picked: '{{name}} aufgenommen.',
    over: '{{name}} ist jetzt an Platz {{place}}.',
    dropped: '{{name}} an Platz {{place}} abgelegt.',
    cancelled: '{{name}} ist wieder an seinem Platz.',
    saved: 'Reihenfolge gespeichert',
    changed: 'Die Beiträge haben sich inzwischen geändert. Schließ und versuch es erneut.',
    failed: 'Das hat nicht geklappt. Versuch es noch einmal.',
  },
  // Pinning a collection first in its profile's Collections tab, apart
  // from the profile's one pinned post.
  pin: {
    pin: 'In Sammlungen anheften',
    unpin: 'Aus Sammlungen lösen',
    pinned: 'Angeheftet. Sie steht jetzt zuerst in Sammlungen.',
    unpinned: 'Gelöst.',
    tooMany: 'Sechs sind schon angeheftet. Löse zuerst eine.',
    failed: 'Das hat nicht geklappt. Versuch es noch einmal.',
  },
  // Remove from collection, in a post's menu on its page.
  remove: {
    menu: 'Entfernen',
    removed: 'Aus der Sammlung entfernt',
    failed: 'Das hat nicht geklappt. Versuch es noch einmal.',
    // Asked first: the post is not deleted.
    title: 'Aus der Sammlung entfernen?',
    message: 'Der Beitrag wird nicht gelöscht. Er bleibt, wo er veröffentlicht wurde.',
    confirm: 'Entfernen',
  },
  // A draft collection's page: the chip beside its time, what a draft
  // is, and Publish (decision 50).
  draft: {
    chip: 'Entwurf',
    explain: 'Nur du siehst sie, bis du sie veröffentlichst.',
    publish: 'Veröffentlichen',
    published: 'Veröffentlicht',
    failed: 'Das hat nicht geklappt. Versuch es noch einmal.',
  },
  // The Narrow card above a collection's posts (roadmap row 204).
  narrow: {
    title: 'Eingrenzen',
    clear: 'Zurücksetzen',
    more: 'Mehr',
    // Under the dialog's title: where the tags come from.
    about: 'Die Orte, Hashtags und genannten Personen aus den Beiträgen dieser Sammlung.',
    stay_one: '{{shown}} von {{count}} Beitrag',
    stay_other: '{{shown}} von {{count}} Beiträgen',
    none: 'Kein Beitrag hat sie alle',
    locations: 'Orte',
    hashtags: 'Hashtags',
    mentions: 'Erwähnungen',
  },
  items: {
    empty: 'Noch keine Beiträge darin',
  },
  // The two ways its page is laid out, at the foot of its card: its
  // details and replies beside its posts, or its posts alone.
  // A collection's two tabs on a mobile: its posts, and what is said
  // about it.
  tabs: {
    label: 'Beiträge und Antworten',
    posts: 'Beiträge',
    replies: 'Antworten',
  },
  views: {
    beside: 'Nebeneinander',
    masonry: 'Mosaik',
  },
  // A collection's audio and video, played in turn (roadmap row 245).
  playlist: {
    play: 'Alle abspielen',
    label: 'Wiedergabeliste',
    upNext: 'Als Nächstes',
    last: 'Letzter in der Liste',
    shuffle: 'Zufallswiedergabe',
    showList: 'Liste zeigen',
    hideList: 'Liste ausblenden',
    stop: 'Wiedergabe beenden',
    // Which is playing, of how many: "12 / 50".
    position: '{{index}} / {{total}}',
  },
};
