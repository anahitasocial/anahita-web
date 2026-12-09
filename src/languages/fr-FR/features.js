export default {
  story: {
    title: 'Stories',
    description: 'Partagez des publications éphémères avec vos abonnés.',
    addPermissions: {},
  },
  feed: {
    title: "Fil d'actualité",
    description: 'Recevez les publications de votre graphe social par ordre chronologique.',
    addPermissions: {},
  },
  socialgraph: {
    title: 'Graphe social',
    description: 'Consultez votre graphe social et gérez vos abonnés.',
    addPermissions: {
      title: 'Autorisations',
      follower: 'Qui peut ajouter un abonné ?',
      invite: 'Qui peut inviter des personnes à suivre ?',
      mention: 'Qui peut vous mentionner ?',
      tag: 'Qui peut vous identifier sur des photos et des vidéos ?',
    },
  },
  text: {
    title: 'Texte',
    description: 'Publications textuelles à partager avec vos abonnés.',
    addPermissions: {
      title: 'Autorisations',
      note: 'Qui peut publier une note ?',
      article: 'Qui peut publier un article ?',
      topic: 'Qui peut lancer un sujet ?',
      comment: 'Qui peut répondre ?',
      like: 'Qui peut aimer ?',
    },
  },
  photo: {
    title: 'Photos',
    description: 'Partagez vos photos avec vos abonnés.',
    addPermissions: {
      title: 'Autorisations',
      photo: 'Qui peut publier une photo ?',
      comment: 'Qui peut répondre ?',
      like: 'Qui peut aimer ?',
    },
  },
  curation: {
    title: 'Collections et chronologies',
    description: 'Des publications rassemblées et mises en ordre.',
    addPermissions: {
      title: 'Autorisations',
      collection: 'Qui peut créer des collections et y ajouter ?',
      timeline: 'Qui peut créer des chronologies et y ajouter ?',
      comment: 'Qui peut répondre ?',
      like: 'Qui peut aimer ?',
    },
  },
};
