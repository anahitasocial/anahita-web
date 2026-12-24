export default {
  // How many posts it holds that the viewer may see, beside its date.
  count_one: '{{count}} publication',
  count_other: '{{count}} publications',
  cTitle: 'Collections',
  mTitle: 'Collections',
  // Add to collection, in a post's menu.
  // What followers asked to put in it, for whoever may change it
  // (decision 60).
  waiting: {
    button_one: '{{count}} en attente',
    button_other: '{{count}} en attente',
    title: 'En attente d’approbation',
    from: 'De {{name}}',
    decline: 'Refuser',
    approve: 'Approuver',
    approved: 'Approuvée, et dans la collection',
    declined: 'Refusée',
    failed: 'Cela n’a pas fonctionné. Réessayez.',
  },
  add: {
    menu: 'Ajouter à une collection',
    title: 'Ajouter à une collection',
    // The profile whose collections the list is, where the post is on another.
    whose: 'Les collections de qui',
    new: 'Nouvelle collection',
    button: 'Ajouter une collection',
    // Under the title of the Add dialog: what it is.
    intro: 'Une collection est un ensemble de publications, les vôtres et celles des autres, dans l’ordre que vous choisissez.',
    // Above its buttons: a new one is a draft (decision 49).
    draft: 'La collection reste un brouillon, visible par vous seul, tant que vous ne l’avez pas publiée.',
    make: 'Créer',
    description: 'Description',
    newPlaceholder: 'Titre',
    newLabel: 'Titre de la nouvelle collection',
    search: 'Chercher dans vos collections',
    none: 'Aucune collection de ce nom',
    failed: 'Cela n’a pas fonctionné. Réessayez.',
    full: 'Cette collection contient déjà 100 publications',
    tooMany: 'Beaucoup d’ajouts en une heure. Réessayez plus tard.',
    // Marked on those likely to suit the post (decision 52).
    suggested: 'Suggérée',
    // A post asked for, on a profile where the viewer only asks
    // (decision 60).
    waiting: 'En attente d’approbation',
    asks: 'Chaque publication ajoutée attend une approbation.',
    waitingFull: 'Cette collection a déjà 100 publications en attente',
  },
  // Arrange, in a collection's menu: its posts dragged into order.
  arrange: {
    menu: 'Organiser',
    title: 'Organiser',
    explain: 'Faites glisser une publication par sa poignée jusqu’à sa place. Rien ne change avant d’enregistrer.',
    handle: 'Déplacer {{name}}',
    instructions: 'Pour prendre une publication, appuyez sur Espace ou Entrée. Déplacez-la avec les flèches, puis appuyez de nouveau sur Espace ou Entrée pour la poser, ou sur Échap pour annuler.',
    picked: '{{name}} pris.',
    over: '{{name}} est maintenant à la place {{place}}.',
    dropped: '{{name}} posé à la place {{place}}.',
    cancelled: '{{name}} est revenu à sa place.',
    saved: 'Ordre enregistré',
    changed: 'Ses publications ont changé entre-temps. Fermez et réessayez.',
    failed: 'Cela n’a pas fonctionné. Réessayez.',
  },
  // Pinning a collection first in its profile's Collections tab, apart
  // from the profile's one pinned post.
  pin: {
    pin: 'Épingler aux collections',
    unpin: 'Désépingler des collections',
    pinned: 'Épinglée. Elle vient désormais en premier dans Collections.',
    unpinned: 'Désépinglée.',
    tooMany: 'Six sont déjà épinglées. Désépinglez-en une d’abord.',
    failed: 'Cela n’a pas fonctionné. Réessayez.',
  },
  // Remove from collection, in a post's menu on its page.
  remove: {
    menu: 'Retirer',
    removed: 'Retirée de la collection',
    failed: 'Cela n’a pas fonctionné. Réessayez.',
    // Asked first: the post is not deleted.
    title: 'Retirer de la collection ?',
    message: 'La publication n’est pas supprimée. Elle reste là où elle a été publiée.',
    confirm: 'Retirer',
  },
  // A draft collection's page: the chip beside its time, what a draft
  // is, and Publish (decision 50).
  draft: {
    chip: 'Brouillon',
    explain: 'Vous seul la voyez jusqu’à ce que vous la publiiez.',
    publish: 'Publier',
    published: 'Publiée',
    failed: 'Cela n’a pas fonctionné. Réessayez.',
  },
  // The Narrow card above a collection's posts (roadmap row 204).
  narrow: {
    title: 'Affiner',
    clear: 'Effacer',
    more: 'Plus',
    // Under the dialog's title: where the tags come from.
    about: 'Les lieux, hashtags et personnes nommées dans les publications de cette collection.',
    stay_one: '{{shown}} sur {{count}} publication',
    stay_other: '{{shown}} sur {{count}} publications',
    none: 'Aucune publication ne les a toutes',
    locations: 'Lieux',
    hashtags: 'Hashtags',
    mentions: 'Mentions',
  },
  items: {
    empty: 'Aucune publication pour l’instant',
  },
  // The two ways its page is laid out, at the foot of its card: its
  // details and replies beside its posts, or its posts alone.
  // A collection's two tabs on a mobile: its posts, and what is said
  // about it.
  tabs: {
    label: 'Publications et réponses',
    posts: 'Publications',
    replies: 'Réponses',
  },
  views: {
    beside: 'Côte à côte',
    masonry: 'Mosaïque',
  },
  // A collection's audio and video, played in turn (roadmap row 245).
  playlist: {
    play: 'Tout lire',
    label: 'Liste de lecture',
    upNext: 'À suivre',
    last: 'Dernier de la liste',
    shuffle: 'Lecture aléatoire',
    showList: 'Afficher la liste',
    hideList: 'Masquer la liste',
    stop: 'Arrêter la lecture',
    // Which is playing, of how many: "12 / 50".
    position: '{{index}} / {{total}}',
  },
};
