// Appealing a moderation decision (roadmap row 158). `why` is what an
// administrator is asked when they act on what is not theirs.
export default {
  why: {
    ask: 'Di por qué, si puedes. Se le informa y puede apelar.',
    rule: 'Regla que incumple',
    noRule: 'Ninguna',
    reason: 'Motivo',
    hint: 'Se le comunica a quien concierne.',
  },
  // The decisions about the reader, or a profile they are an admin of, on
  // the Decisions tab of its settings, and appealing one.
  decisions: {
    intro: 'Lo que decidieron los administradores de este servidor, y por qué. Puedes apelar cada decisión una vez.',
    none: 'No hay decisiones.',
    loadError: 'No se pudieron cargar las decisiones.',
    actions: {
      'post-deleted': 'Tu publicación “{{name}}” fue eliminada',
      'warning-set': 'Tu publicación “{{name}}” recibió una advertencia de contenido',
      'profile-disabled': 'Tu cuenta fue desactivada',
      'profile-deleted': 'Tu cuenta fue eliminada',
      'profile-archived': 'Tu cuenta fue archivada',
    },
    // About a group, an event or a channel, named.
    profile: {
      'profile-disabled': '{{name}} fue desactivado',
      'profile-deleted': '{{name}} fue eliminado',
      'profile-archived': '{{name}} fue archivado',
    },
    other: 'Los administradores tomaron una decisión',
    why: 'Motivo: {{why}}',
    until: 'Puedes apelar hasta el {{date}}.',
    closed: 'El plazo para apelar terminó el {{date}}.',
    yourAppeal: 'Tu apelación: {{text}}',
    answer: 'Su respuesta: {{note}}',
    backHereOnly: 'Volvió solo en este servidor. A los demás servidores se les avisó que fue eliminada.',
    appeal: 'Apelar',
    statuses: {
      open: 'Apelada',
      accepted: 'Aceptada',
      rejected: 'Rechazada',
    },
  },
  dialog: {
    cTitle: 'Apelar',
    cDescription: 'Di por qué se debería deshacer la decisión. Puedes apelar una vez, hasta el {{date}}. Los administradores responden aquí.',
    field: 'Por qué deshacerla',
    send: 'Apelar',
    empty: 'Di por qué.',
    closed: 'El plazo para apelar terminó.',
    already: 'Esta decisión ya fue apelada.',
    failed: 'No se pudo enviar tu apelación. Inténtalo de nuevo.',
  },
};
