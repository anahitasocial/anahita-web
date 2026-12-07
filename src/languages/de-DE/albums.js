// An album (roadmap row 66): photos gathered and put in order, shown as
// an image list, with the same words as a collection's where they are the
// same.
export default {
  // How many photos it holds that the viewer may see, beside its date.
  count_one: '{{count}} Foto',
  count_other: '{{count}} Fotos',
  cTitle: 'Alben',
  mTitle: 'Alben',
  // Add to album, in a photo's menu.
  add: {
    menu: 'Zum Album hinzufügen',
    title: 'Zum Album hinzufügen',
    // The profile whose albums the list is, where the post is on another.
    whose: 'Wessen Alben',
    new: 'Neues Album',
    newPlaceholder: 'Titel',
    newLabel: 'Titel des neuen Albums',
    search: 'In deinen Alben suchen',
    none: 'Kein Album mit diesem Namen',
    failed: 'Das hat nicht geklappt. Versuch es noch einmal.',
    full: 'Dieses Album enthält schon 100 Fotos',
    tooMany: 'Viel hinzugefügt in einer Stunde. Versuch es später noch einmal.',
  },
  // Arrange, in an album's menu: its photos dragged into order.
  arrange: {
    menu: 'Anordnen',
    title: 'Anordnen',
    explain: 'Zieh ein Foto am Griff an seinen Platz. Nichts ändert sich, bevor du speicherst.',
    handle: '{{name}} verschieben',
    instructions: 'Um ein Foto aufzunehmen, drück die Leertaste oder Eingabe. Verschieb es mit den Pfeiltasten und drück dann erneut Leertaste oder Eingabe, um es abzulegen, oder Escape, um abzubrechen.',
    picked: '{{name}} aufgenommen.',
    over: '{{name}} ist jetzt an Platz {{place}}.',
    dropped: '{{name}} an Platz {{place}} abgelegt.',
    cancelled: '{{name}} ist wieder an seinem Platz.',
    saved: 'Reihenfolge gespeichert',
    changed: 'Die Fotos haben sich inzwischen geändert. Schließ und versuch es erneut.',
    failed: 'Das hat nicht geklappt. Versuch es noch einmal.',
  },
  // Pinning an album first in its profile's Albums tab.
  pin: {
    pin: 'In Alben anheften',
    unpin: 'Aus Alben lösen',
    pinned: 'Angeheftet. Es steht jetzt zuerst in Alben.',
    unpinned: 'Gelöst.',
    tooMany: 'Sechs sind schon angeheftet. Löse zuerst eine.',
    failed: 'Das hat nicht geklappt. Versuch es noch einmal.',
  },
  // Remove from album, in a post's menu on its page.
  remove: {
    menu: 'Aus Album entfernen',
    removed: 'Aus dem Album entfernt',
    failed: 'Das hat nicht geklappt. Versuch es noch einmal.',
    // Asked first: how many photos go, and that they are not deleted.
    title: 'Aus dem Album entfernen?',
    message_one: 'Das Foto wird nicht gelöscht. Es bleibt, wo es veröffentlicht wurde.',
    message_other: 'Alle {{count}} Fotos dieses Beitrags gehen mit. Sie werden nicht gelöscht und bleiben, wo sie veröffentlicht wurden.',
    confirm: 'Entfernen',
  },
  // Mehrere Fotos auf einmal entfernen, aus dem Menü des Albums.
  removeMany: {
    menu: 'Fotos entfernen',
    title: 'Fotos entfernen',
    explain: 'Wähl die Fotos, die aus dem Album sollen. Sie werden nicht gelöscht und bleiben, wo sie gepostet wurden.',
    chosen_one: '{{count}} Foto gewählt. Es wird nicht gelöscht und bleibt, wo es gepostet wurde.',
    chosen_other: '{{count}} Fotos gewählt. Sie werden nicht gelöscht und bleiben, wo sie gepostet wurden.',
    confirm: 'Entfernen',
    removed_one: '{{count}} Foto aus dem Album entfernt',
    removed_other: '{{count}} Fotos aus dem Album entfernt',
    failed: 'Einige wurden nicht entfernt. Versuch es noch einmal.',
  },
  items: {
    // A photo with no description and no title, as it is called in the list.
    photo: 'Foto',
    empty: 'Noch keine Fotos darin',
  },
  // Photos put up into it many at once, from its page: the + in its
  // header, the bar while they go in, and what was done.
  upload: {
    add: 'Fotos hinzufügen',
    explain: 'Zieh sie in die Reihenfolge, in der sie hinein sollen. Nichts wird hinzugefügt, bevor du hochlädst.',
    remove: '{{name}} entfernen',
    more: 'Weitere Fotos hinzufügen',
    refused_one: '{{count}} Foto konnte nicht hinzugefügt werden. Sein Quadrat sagt, warum.',
    refused_other: '{{count}} Fotos konnten nicht hinzugefügt werden. Ihre Quadrate sagen, warum.',
    retry: 'Noch einmal',
    state: {
      waiting: 'Wartet',
      going: '{{percent}} % gesendet',
      done: 'Hinzugefügt',
      failed: 'Nicht hinzugefügt',
      tooLarge: 'Zu groß zum Senden',
      unsupported: 'Format nicht unterstützt',
      unreadable: 'Nicht lesbar',
    },
    progress: 'Fotos werden hinzugefügt: {{done}} von {{total}}',
    done_one: '{{count}} Foto hinzugefügt',
    done_other: '{{count}} Fotos hinzugefügt',
    some_one: '{{count}} Foto wurde nicht hinzugefügt. Versuch es noch einmal.',
    some_other: '{{count}} Fotos wurden nicht hinzugefügt. Versuch es noch einmal.',
    empty: 'Noch keine Fotos darin. Füge welche mit dem + oben hinzu oder zieh sie hierher.',
    emptyMobile: 'Noch keine Fotos darin. Füge welche mit dem + oben hinzu.',
  },
  // The slide show: an album's pictures alone, over the whole screen.
  slideshow: {
    open: 'Diashow',
    play: 'Abspielen',
    pause: 'Anhalten',
    next: 'Nächstes Foto',
    previous: 'Vorheriges Foto',
  },
};
