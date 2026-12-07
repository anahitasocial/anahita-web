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
    // Asked first: how many photos go, and that they are not deleted.
    title: 'Retirer de l’album ?',
    message_one: 'La photo n’est pas supprimée. Elle reste là où elle a été publiée.',
    message_other: 'Les {{count}} photos de cette publication partent avec elle. Elles ne sont pas supprimées et restent là où elles ont été publiées.',
    confirm: 'Retirer',
  },
  // Plusieurs photos retirées à la fois, depuis le menu de l’album.
  removeMany: {
    menu: 'Retirer des photos',
    title: 'Retirer des photos',
    explain: 'Choisissez les photos à retirer de l’album. Elles ne sont pas supprimées et restent là où elles ont été publiées.',
    chosen_one: '{{count}} photo choisie. Elle n’est pas supprimée et reste là où elle a été publiée.',
    chosen_other: '{{count}} photos choisies. Elles ne sont pas supprimées et restent là où elles ont été publiées.',
    confirm: 'Retirer',
    removed_one: '{{count}} photo retirée de l’album',
    removed_other: '{{count}} photos retirées de l’album',
    failed: 'Certaines n’ont pas été retirées. Réessayez.',
  },
  items: {
    // A photo with no description and no title, as it is called in the list.
    photo: 'Photo',
    empty: 'Aucune photo pour l’instant',
  },
  // Photos put up into it many at once, from its page: the + in its
  // header, the bar while they go in, and what was done.
  upload: {
    add: 'Ajouter des photos',
    explain: 'Faites-les glisser dans l’ordre voulu. Rien n’est ajouté avant l’envoi.',
    remove: 'Retirer {{name}}',
    more: 'Ajouter d’autres photos',
    refused_one: '{{count}} photo n’a pas pu être ajoutée. Son carré dit pourquoi.',
    refused_other: '{{count}} photos n’ont pas pu être ajoutées. Leurs carrés disent pourquoi.',
    retry: 'Réessayer',
    state: {
      waiting: 'En attente',
      going: '{{percent}} % envoyé',
      done: 'Ajoutée',
      failed: 'Pas ajoutée',
      tooLarge: 'Trop lourde pour l’envoi',
      unsupported: 'Format non pris en charge',
      unreadable: 'Illisible',
    },
    progress: 'Ajout des photos : {{done}} sur {{total}}',
    done_one: '{{count}} photo ajoutée',
    done_other: '{{count}} photos ajoutées',
    some_one: '{{count}} photo n’a pas été ajoutée. Réessayez.',
    some_other: '{{count}} photos n’ont pas été ajoutées. Réessayez.',
    empty: 'Aucune photo pour l’instant. Ajoutez-en avec le + ci-dessus, ou déposez-les ici.',
    emptyMobile: 'Aucune photo pour l’instant. Ajoutez-en avec le + ci-dessus.',
  },
  // The slide show: an album's pictures alone, over the whole screen.
  slideshow: {
    open: 'Diaporama',
    play: 'Lecture',
    pause: 'Pause',
    next: 'Photo suivante',
    previous: 'Photo précédente',
  },
};
