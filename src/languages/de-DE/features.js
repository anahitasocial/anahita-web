export default {
  story: {
    title: 'Storys',
    description: 'Teile vergängliche Neuigkeiten mit deinen Followern.',
    addPermissions: {},
  },
  feed: {
    title: 'Feed',
    description: 'Erhalte Neuigkeiten aus deinem sozialen Netz in chronologischer Reihenfolge.',
    addPermissions: {},
  },
  socialgraph: {
    title: 'Soziales Netz',
    description: 'Sieh dein soziales Netz an und verwalte deine Follower.',
    addPermissions: {
      title: 'Berechtigungen',
      follower: 'Wer kann Follower hinzufügen?',
      invite: 'Wer kann Leute zum Folgen einladen?',
      mention: 'Wer kann dich erwähnen?',
      tag: 'Wer kann dich auf Fotos und in Videos markieren?',
    },
  },
  text: {
    title: 'Text',
    description: 'Textbeiträge, die du mit deinen Followern teilst.',
    addPermissions: {
      title: 'Berechtigungen',
      note: 'Wer kann eine Notiz veröffentlichen?',
      article: 'Wer kann einen Artikel veröffentlichen?',
      topic: 'Wer kann ein Thema starten?',
      comment: 'Wer kann antworten?',
      like: 'Wer kann mit „Gefällt mir“ markieren?',
    },
  },
  photo: {
    title: 'Fotos',
    description: 'Teile deine Fotos mit deinen Followern.',
    addPermissions: {
      title: 'Berechtigungen',
      photo: 'Wer kann ein Foto veröffentlichen?',
      comment: 'Wer kann antworten?',
      like: 'Wer kann mit „Gefällt mir“ markieren?',
    },
  },
  curation: {
    title: 'Sammlungen und Zeitleisten',
    description: 'Beiträge, gesammelt und geordnet.',
    addPermissions: {
      title: 'Berechtigungen',
      collection: 'Wer kann Sammlungen anlegen und ihnen etwas hinzufügen?',
      timeline: 'Wer kann Zeitleisten anlegen und ihnen etwas hinzufügen?',
      comment: 'Wer kann antworten?',
      like: 'Wer kann mit „Gefällt mir“ markieren?',
    },
  },
};
