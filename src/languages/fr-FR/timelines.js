export default {
  count_one: '{{count}} publication',
  count_other: '{{count}} publications',
  cTitle: 'Chronologies',
  mTitle: 'Chronologies',
  // What followers asked to put in it, for whoever may change it
  // (decision 60).
  waiting: {
    button_one: '{{count}} en attente',
    button_other: '{{count}} en attente',
    title: 'En attente d’approbation',
    from: 'De {{name}}',
    decline: 'Refuser',
    approve: 'Approuver',
    approved: 'Approuvée, et dans la chronologie',
    declined: 'Refusée',
    failed: 'Cela n’a pas fonctionné. Réessayez.',
  },
  add: {
    menu: 'Ajouter à une chronologie',
    title: 'Ajouter à une chronologie',
    whose: 'Les chronologies de qui',
    new: 'Nouvelle chronologie',
    button: 'Ajouter une chronologie',
    // The header's red dot, and its dialog (roadmap row 220).
    record: 'Enregistrer une chronologie',
    // On the header's record button, as on a camera.
    rec: 'REC',
    // Under the title of the Add dialog: what it is.
    intro: 'Une chronologie est un ensemble de publications, les vôtres et celles des autres, placées au fil des dates.',
    // Above its buttons: a new one is a draft (decision 49).
    draft: 'La chronologie reste un brouillon, visible par vous seul, tant que vous ne l’avez pas publiée.',
    make: 'Créer',
    description: 'Description',
    newPlaceholder: 'Titre',
    newLabel: 'Titre de la nouvelle chronologie',
    search: 'Chercher dans vos chronologies',
    none: 'Aucune chronologie de ce nom',
    failed: 'Cela n’a pas fonctionné. Réessayez.',
    full: 'Cette chronologie contient déjà 100 publications',
    tooMany: 'Beaucoup d’ajouts en une heure. Réessayez plus tard.',
    suggested: 'Suggérée',
    // A post asked for, on a profile where the viewer only asks
    // (decision 60).
    waiting: 'En attente d’approbation',
    asks: 'Chaque publication ajoutée attend une approbation.',
    waitingFull: 'Cette chronologie a déjà 100 publications en attente',
  },
  // A post in it, from the ⋮ on its card: Edit, its date and caption in
  // one dialog (decision 58), and Reset, back to the post's own date, with
  // no caption.
  item: {
    date: 'Date',
    precision: 'Précision',
    precisions: {
      year: 'Année',
      month: 'Mois',
      day: 'Jour',
      minute: 'Jour et heure',
    },
    invalid: 'Ce n’est pas une date',
    // What a visitor reads beside it, as a gallery's wall card beside a work.
    caption: 'Cartel',
    placeholder: 'Écrivez un cartel',
    help: 'Ce qu’un visiteur lit à côté, comme au mur d’une galerie. Dans cette chronologie seulement : la publication ne change pas.',
    reset: 'Réinitialiser',
    resetTitle: 'Réinitialiser ?',
    resetMessage: 'Retour à la date de publication, sans cartel. La publication ne change pas.',
    saved: 'Enregistré',
    wasReset: 'Réinitialisé',
    failed: 'Cela n’a pas fonctionné. Réessayez.',
  },
  pin: {
    pin: 'Épingler aux chronologies',
    unpin: 'Désépingler des chronologies',
    pinned: 'Épinglée. Elle vient désormais en premier dans Chronologies.',
    unpinned: 'Désépinglée.',
    tooMany: 'Six sont déjà épinglées. Désépinglez-en une d’abord.',
    failed: 'Cela n’a pas fonctionné. Réessayez.',
  },
  remove: {
    menu: 'Retirer',
    removed: 'Retirée de la chronologie',
    failed: 'Cela n’a pas fonctionné. Réessayez.',
    title: 'Retirer de la chronologie ?',
    message: 'La publication n’est pas supprimée. Elle reste là où elle a été publiée.',
    confirm: 'Retirer',
  },
  draft: {
    chip: 'Brouillon',
    explain: 'Vous seul la voyez jusqu’à ce que vous la publiiez.',
    publish: 'Publier',
    published: 'Publiée',
    failed: 'Cela n’a pas fonctionné. Réessayez.',
  },
  // A recorded timeline (roadmap rows 203 and 220), from Add timeline.
  generate: {
    // Record timeline's steps (roadmap row 220), under its stepper, and
    // its last step's two ways: Record, from now, or Capture, a time
    // that has passed.
    steps: {
      details: 'Détails',
      terms: 'Publications',
      when: 'Quand',
    },
    capture: 'Capturer',
    recordHelp: 'Commence maintenant et rassemble les publications à mesure qu’elles arrivent, pendant les jours choisis.',
    captureHelp: 'Rassemble une fois les publications d’une période passée.',
    publishWhenDone: 'Publier une fois terminée',
    startNeeded: 'Choisissez quand elle commence.',
    termsHelp: 'Les publications qui ont l’un de ces hashtags ou de ces lieux.',
    termsHelpBy: 'Les publications qui ont l’un de ces hashtags ou de ces lieux, écrites par les personnes choisies.',
    termsHelpOnlyBy: 'Toutes les publications écrites par les personnes choisies.',
    start: 'Début',
    startHelp: 'Quand elle a commencé',
    end: 'Fin',
    endHelp: 'Maintenant, si vide',
    days: 'Enregistrer pendant',
    daysCount_one: '{{count}} jour',
    daysCount_other: '{{count}} jours',
    narrow: 'Ajoutez un hashtag, un lieu ou une personne.',
    times: 'Choisissez un début qui n’est pas dans le futur, et une fin après lui.',
    counting: 'Décompte des publications…',
    count_one: '{{count}} publication pendant cette période.',
    count_other: '{{count}} publications pendant cette période.',
    count_zero: 'Aucune publication pendant cette période.',
    tooMany: 'Plus de 100 publications. Précisez les hashtags, les lieux ou les dates.',
    make: 'Enregistrer',
  },
  recorder: {
    record: 'Enregistrer',
    change: 'Changer ce qu’elle rassemble',
    keeps: 'Ce qui y est reste, et ce que vous en avez retiré n’y revient pas.',
    stop: 'Arrêter',
    passed: '{{time}} écoulé',
    left: '{{time}} restant',
    stopped_one: 'Arrêtée. Enregistrer rassemble pendant {{count}} jour.',
    stopped_other: 'Arrêtée. Enregistrer rassemble pendant {{count}} jours.',
    showLeft: 'Afficher le temps restant',
    showPassed: 'Afficher le temps écoulé',
    failed: 'Cela n’a pas fonctionné. Réessayez.',
    clock: {
      dh: '{{d}} j {{h}} h',
      hm: '{{h}} h {{m}} min',
      m: '{{m}} min',
    },
  },
  items: {
    empty: 'Aucune publication pour l’instant',
  },
  // Its order, on its page, turned over by whoever may change it.
  order: {
    label: 'Ordre',
    oldest: 'Plus anciennes d’abord',
    newest: 'Plus récentes d’abord',
    toNewest: 'Afficher les plus récentes d’abord',
    toOldest: 'Afficher les plus anciennes d’abord',
    failed: 'Cela n’a pas fonctionné. Réessayez.',
  },
  views: {
    beside: 'Côte à côte',
    line: 'Chronologie',
  },
};
