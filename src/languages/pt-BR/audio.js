// Audio posts (roadmap row 137): a sound, sent as a video is. What is said
// of one where it is not what is said of a video (videos.js).
export default {
  cTitle: 'Áudio',
  mTitle: 'Áudio',
  upload: {
    preparingAt: 'Preparando seu áudio · {{percent}}%',
    ready: 'Seu áudio foi publicado.',
    preparing: 'Preparando seu áudio',
    processing: 'Preparando seu áudio. Ele será publicado quando estiver pronto, e você pode sair desta página.',
  },
  problems: {
    albumTooLarge: 'Este álbum tem mais gravações do que é possível publicar aqui.',
    none: 'Escolha um áudio primeiro.',
    notAudio: 'Este arquivo não é um áudio que possa ser publicado. Use MP3, M4A, AAC, Ogg, Opus, WAV ou FLAC.',
    tooLarge: 'Este áudio tem mais de {{size}}.',
    tooLong: 'É mais longo do que pode ser publicado: {{minutes}} minutos.',
    closed: 'Esta conversa não aceita mais suas respostas, então o áudio não foi publicado.',
    tooMany: 'Você já publicou hoje todos os vídeos e áudios que pode.',
    off: 'Não é possível publicar áudios aqui.',
    encoding: 'Não foi possível preparar este áudio.',
    network: 'O envio não foi concluído. Verifique sua conexão e tente novamente.',
    failed: 'Algo deu errado e o áudio não pôde ser publicado.',
  },
  // The player (components/AudioPlayer.jsx, roadmap row 184): where the
  // sound is, for screen readers, the time left, and its settings behind
  // a cog: the speed.
  player: {
    // The bar at the bottom of the screen (roadmap row 226).
    nowPlaying: 'Tocando agora',
    previous: 'Anterior',
    next: 'Próxima',
    close: 'Parar e fechar',
    shuffle: 'Aleatório',
    recordings: 'Gravações',
    position: 'Posição',
    left: 'faltam {{time}}',
    settings: 'Configurações do player',
    speed: 'Velocidade',
  },
  // An audio album (roadmap row 205): many recordings in one post.
  album: {
    preparing: 'Preparando seu álbum · {{done}} de {{count}} gravações prontas',
    recordings_one: '{{count}} gravação',
    recordings_other: '{{count}} gravações',
    tooMany: 'Um álbum tem no máximo {{max}} gravações.',
    name: 'Nome da gravação {{number}}',
    remove: 'Remover a gravação {{number}}',
    postedWithout: 'Seu álbum foi publicado sem {{names}}, que não puderam ser preparadas.',
  },
  // An audio post's cover, in its menu (roadmap row 184, phase 2).
  cover: {
    add: 'Adicionar capa',
    change: 'Trocar capa',
    remove: 'Remover capa',
    refused: 'O som é publicado sem ela; você pode adicionar uma capa na publicação.',
  },
};
