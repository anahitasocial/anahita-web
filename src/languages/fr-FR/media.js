export default {
  // Before the name of the admin who wrote a channel's post, which only
  // the channel's admins see.
  addedBy: 'Ajouté par',
  writtenBy: 'Écrit par',
  summary: {
    photos_one: '{{count}} photo',
    photos_other: '{{count}} photos',
    videos_one: '{{count}} vidéo',
    videos_other: '{{count}} vidéos',
    citations_one: '{{count}} citation',
    citations_other: '{{count}} citations',
  },
  citations: {
    citedBy: 'Cité par',
  },
  // What kind of post one is, where a list holds several kinds (Cited by).
  kinds: {
    note: 'Note',
    article: 'Article',
    topic: 'Sujet',
    photo: 'Photo',
    video: 'Vidéo',
    audio: 'Audio',
    collection: 'Collection',
  },
  embed: {
    in: 'dans',
    citations: 'Citations',
    opensNewTab: 'S’ouvre dans un nouvel onglet',
    readMore: 'Lire la suite',
    viewProfile: 'Voir le profil',
  },
  // A video from elsewhere, not kept here: its poster leads to it.
  videoElsewhere: 'Lire sur {{site}}',
  // Played here once asked for: what the poster says meanwhile.
  elsewhere: {
    play: 'Lire',
    getting: 'Récupération de la vidéo…',
    failed: 'Cette vidéo ne peut pas être lue ici.',
  },
  stepper: {
    position: '{{index}} sur {{total}}',
    next: 'Publication suivante',
    previous: 'Publication précédente',
    permalink: 'Ouvrir le lien permanent',
    home: 'Aller à l\'accueil',
    open: 'Ouvrir dans la visionneuse',
    zoomIn: 'Zoomer à la taille réelle',
    zoomOut: 'Dézoomer pour ajuster',
    fullScreen: 'Plein écran',
    exitFullScreen: 'Quitter le plein écran',
    showDetails: 'Afficher les détails',
    hideDetails: 'Masquer les détails',
  },
  confirm: {
    delete: 'Voulez-vous supprimer cette publication ?',
  },
  // Épingler une publication au profil où elle se trouve.
  pin: {
    pin: 'Épingler au profil',
    unpin: 'Désépingler',
    label: 'Épinglée',
    pinned: 'Épinglée. Elle apparaît désormais en premier sur le profil.',
    unpinned: 'Désépinglée.',
    failed: 'Cette action n\'a pas pu être effectuée.',
  },
  // Les interactions d'une publication : qui a aimé, repartagé, cité et répondu.
  activity: {
    title: 'Interactions',
    likes: 'J’aime {{ count }}',
    reposts: 'Repartages {{ count }}',
    quotes: 'Citations {{ count }}',
    replies: 'Réponses {{ count }}',
    none: 'Rien ici que vous puissiez voir.',
    failed: 'Cette liste n\'a pas pu être chargée.',
    open: 'Ouvrir',
    signIn: 'Connectez-vous pour voir qui c’était.',
    private: 'Les personnes ici gardent leur profil privé.',
  },
  // Un avatar ou une couverture que le serveur a refusé.
  // Where a picture's subject is, so every crop keeps it (roadmap row 136).
  focal: {
    title: 'Point focal',
    help: 'Touchez l’endroit où se trouve le sujet. Chaque recadrage de l’image le garde en vue.',
    failed: 'Le point focal n’a pas pu être enregistré.',
  },
  reposition: {
    title: 'Repositionner',
    hint: 'Faites glisser pour repositionner',
    failed: 'La position de la photo de couverture n’a pas pu être enregistrée.',
  },
  image: {
    tooLarge: 'Cette image est trop volumineuse. La limite est de 10 Mo.',
    unsupported: 'Seules les images JPEG et PNG peuvent être envoyées.',
    unreadable: 'Ce fichier n’a pas pu être lu comme une image.',
    failed: 'L’image n’a pas pu être envoyée.',
  },
  // Enregistrer une publication pour la retrouver. Privé.
  saved: {
    title: 'Enregistrements',
    private: 'Vous seul pouvez voir vos enregistrements',
    save: 'Enregistrer',
    remove: 'Ne plus enregistrer',
    saved: 'Enregistrée. Elle est sous Enregistrements dans le menu.',
    removed: 'Retirée des enregistrements.',
    failed: 'Cette action n\'a pas pu être effectuée.',
    empty: 'Rien d\'enregistré pour l\'instant.',
    loadFailed: 'Vos enregistrements n\'ont pas pu être chargés.',
  },
  // The language button in the composer.
  language: {
    label: 'Langue : {{ name }}',
  },
  // Télécharger une photo ou une vidéo, lorsque son auteur le permet.
  download: {
    allowed: 'Téléchargement autorisé. Appuyez pour l’interdire.',
    notAllowed: 'Téléchargement non autorisé. Appuyez pour le permettre aux personnes qui peuvent voir cette publication.',
    allow: 'Autoriser le téléchargement',
    stop: 'Ne pas autoriser le téléchargement',
    failed: 'Cela n’a pas pu être modifié.',
    photo: 'Photo {{number}} sur {{count}}',
    default: {
      title: 'Téléchargements',
      label: 'Permettre de télécharger les photos et vidéos publiées ici',
      help: 'Ce avec quoi commence une nouvelle photo ou vidéo. Seules les personnes qui peuvent voir une publication peuvent la télécharger, chaque publication peut être réglée à part, et ce réglage ne change rien à ce qui est déjà publié. Les autres serveurs que vos publications atteignent peuvent proposer leur propre téléchargement.',
      saved: 'Enregistré.',
      notSaved: 'Cela n’a pas pu être enregistré.',
    },
  },
};
