// Audio posts (roadmap row 137): a sound, sent as a video is. What is said
// of one where it is not what is said of a video (videos.js).
export default {
  cTitle: 'Audio',
  mTitle: 'Audio',
  upload: {
    preparingAt: 'Préparation de votre audio · {{percent}} %',
    ready: 'Votre audio est publié.',
    preparing: 'Préparation de votre audio',
    processing: 'Préparation de votre audio. Il sera publié dès qu’il sera prêt ; vous pouvez quitter cette page.',
  },
  problems: {
    albumTooLarge: 'Cet album compte plus d’enregistrements qu’on ne peut en publier ici.',
    none: 'Choisissez d’abord un son.',
    notAudio: 'Ce fichier n’est pas un son qui peut être publié. Utilisez MP3, M4A, AAC, Ogg, Opus, WAV ou FLAC.',
    tooLarge: 'Ce son dépasse {{size}}.',
    tooLong: 'C’est plus long que ce qui peut être publié : {{minutes}} minutes.',
    closed: 'Ce fil n’accepte plus vos réponses ; le son n’a donc pas été publié.',
    tooMany: 'Vous avez publié aujourd’hui autant de vidéos et de sons que possible.',
    off: 'Les sons ne peuvent pas être publiés ici.',
    encoding: 'Ce son n’a pas pu être préparé.',
    network: 'Le téléversement n’a pas abouti. Vérifiez votre connexion et réessayez.',
    failed: 'Un problème est survenu et le son n’a pas pu être publié.',
  },
  // The player (components/AudioPlayer.jsx, roadmap row 184): where the
  // sound is, for screen readers, the time left, and its settings behind
  // a cog: the speed.
  player: {
    // The bar at the bottom of the screen (roadmap row 226).
    nowPlaying: 'En cours de lecture',
    previous: 'Précédent',
    next: 'Suivant',
    close: 'Arrêter et fermer',
    shuffle: 'Lecture aléatoire',
    recordings: 'Enregistrements',
    position: 'Position',
    left: 'il reste {{time}}',
    settings: 'Réglages du lecteur',
    speed: 'Vitesse',
  },
  // An audio album (roadmap row 205): many recordings in one post.
  album: {
    preparing: 'Préparation de votre album · {{done}} enregistrements sur {{count}} prêts',
    recordings_one: '{{count}} enregistrement',
    recordings_other: '{{count}} enregistrements',
    tooMany: 'Un album contient au plus {{max}} enregistrements.',
    name: 'Nom de l’enregistrement {{number}}',
    remove: 'Retirer l’enregistrement {{number}}',
    postedWithout: 'Votre album est publié sans {{names}}, dont la préparation a échoué.',
  },
  // An audio post's cover, in its menu (roadmap row 184, phase 2).
  cover: {
    add: 'Ajouter une pochette',
    change: 'Changer la pochette',
    remove: 'Retirer la pochette',
    refused: 'Le son est publié sans elle ; vous pouvez ajouter une pochette sur la publication.',
  },
};
