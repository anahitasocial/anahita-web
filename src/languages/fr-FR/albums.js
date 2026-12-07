// An album (roadmap row 66): photos gathered and put in order, shown as
// an image list, with the same words as a collection's where they are the
// same.
export default {
  // How many photos it holds that the viewer may see, beside its date.
  count_one: '{{count}} photo',
  count_other: '{{count}} photos',
  cTitle: 'Albums',
  mTitle: 'Albums',
  // Add to album, in a photo's menu.
  add: {
    menu: 'Ajouter à un album',
    title: 'Ajouter à un album',
    // The profile whose albums the list is, where the post is on another.
    whose: 'Les albums de qui',
    new: 'Nouvel album',
    newPlaceholder: 'Titre',
    newLabel: 'Titre du nouvel album',
    search: 'Chercher dans vos albums',
    none: 'Aucun album de ce nom',
    failed: 'Cela n’a pas fonctionné. Réessayez.',
    full: 'Cet album contient déjà 100 photos',
    tooMany: 'Beaucoup d’ajouts en une heure. Réessayez plus tard.',
  },
  // Arrange, in an album's menu: its photos dragged into order.
  arrange: {
    menu: 'Organiser',
    title: 'Organiser',
    explain: 'Faites glisser une photo par sa poignée jusqu’à sa place. Rien ne change avant d’enregistrer.',
    handle: 'Déplacer {{name}}',
    instructions: 'Pour prendre une photo, appuyez sur Espace ou Entrée. Déplacez-la avec les flèches, puis appuyez de nouveau sur Espace ou Entrée pour la poser, ou sur Échap pour annuler.',
    picked: '{{name}} pris.',
    over: '{{name}} est maintenant à la place {{place}}.',
    dropped: '{{name}} posé à la place {{place}}.',
    cancelled: '{{name}} est revenu à sa place.',
    saved: 'Ordre enregistré',
    changed: 'Ses photos ont changé entre-temps. Fermez et réessayez.',
    failed: 'Cela n’a pas fonctionné. Réessayez.',
  },
  // Pinning an album first in its profile's Albums tab.
  pin: {
    pin: 'Épingler aux albums',
    unpin: 'Désépingler des albums',
    pinned: 'Épinglé. Il vient désormais en premier dans Albums.',
    unpinned: 'Désépinglée.',
    tooMany: 'Six sont déjà épinglées. Désépinglez-en une d’abord.',
    failed: 'Cela n’a pas fonctionné. Réessayez.',
  },
  // Remove from album, in a post's menu on its page.
  remove: {
    menu: 'Retirer de l’album',
    removed: 'Retirée de l’album',
    failed: 'Cela n’a pas fonctionné. Réessayez.',
  },
  items: {
    // A photo with no description and no title, as it is called in the list.
    photo: 'Photo',
    empty: 'Aucune photo pour l’instant',
    // A post of several photos shows its first, marked with how many.
    more: '{{count}} photos dans cette publication',
  },
  // The light box's slide show, over the whole album.
  slideshow: {
    play: 'Lancer le diaporama',
    pause: 'Mettre le diaporama en pause',
  },
};
