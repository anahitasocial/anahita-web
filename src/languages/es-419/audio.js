// Audio posts (roadmap row 137): a sound, sent as a video is. What is said
// of one where it is not what is said of a video (videos.js).
export default {
  cTitle: 'Audio',
  mTitle: 'Audio',
  upload: {
    preparingAt: 'Preparando tu audio · {{percent}} %',
    ready: 'Tu audio está publicado.',
    preparing: 'Preparando tu audio',
    processing: 'Preparando tu audio. Se publicará cuando esté listo, y puedes salir de esta página.',
  },
  problems: {
    albumTooLarge: 'Este álbum tiene más grabaciones de las que se pueden publicar aquí.',
    none: 'Primero elige un audio.',
    notAudio: 'Este archivo no es un audio que se pueda publicar. Usa MP3, M4A, AAC, Ogg, Opus, WAV o FLAC.',
    tooLarge: 'Este audio pesa más de {{size}}.',
    tooLong: 'Es más largo de lo que se puede publicar: {{minutes}} minutos.',
    closed: 'Este hilo ya no acepta tus respuestas, así que el audio no se publicó.',
    tooMany: 'Ya publicaste hoy todos los videos y audios que puedes.',
    off: 'Aquí no se pueden publicar audios.',
    encoding: 'No se pudo preparar este audio.',
    network: 'La subida no se completó. Revisa tu conexión e inténtalo de nuevo.',
    failed: 'Algo salió mal y no se pudo publicar el audio.',
  },
  // The player (components/AudioPlayer.jsx, roadmap row 184): where the
  // sound is, for screen readers, the time left, and its settings behind
  // a cog: the speed.
  player: {
    // The bar at the bottom of the screen (roadmap row 226).
    nowPlaying: 'Reproduciendo',
    previous: 'Anterior',
    next: 'Siguiente',
    close: 'Detener y cerrar',
    shuffle: 'Aleatorio',
    recordings: 'Grabaciones',
    position: 'Posición',
    left: 'quedan {{time}}',
    settings: 'Ajustes del reproductor',
    speed: 'Velocidad',
  },
  // An audio album (roadmap row 205): many recordings in one post.
  album: {
    preparing: 'Preparando tu álbum · {{done}} de {{count}} grabaciones listas',
    recordings_one: '{{count}} grabación',
    recordings_other: '{{count}} grabaciones',
    tooMany: 'Un álbum tiene como máximo {{max}} grabaciones.',
    name: 'Nombre de la grabación {{number}}',
    remove: 'Quitar la grabación {{number}}',
    postedWithout: 'Tu álbum se publicó sin {{names}}, que no se pudieron preparar.',
  },
  // An audio post's cover, in its menu (roadmap row 184, phase 2).
  cover: {
    add: 'Agregar portada',
    change: 'Cambiar portada',
    remove: 'Quitar portada',
    refused: 'El sonido se publica sin ella; puedes agregar una portada en la publicación.',
  },
};
