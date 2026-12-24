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
  // Appeals for administrators, in Administration › Reports: a select
  // shows them instead of the reports.
  admin: {
    show: 'Mostrar',
    lists: {
      reports: 'Denuncias',
      appeals: 'Apelaciones',
    },
    statuses: {
      open: 'Abiertas',
      accepted: 'Aceptadas',
      rejected: 'Rechazadas',
    },
    empty: {
      open: 'Nada en espera. No hay apelaciones abiertas.',
      accepted: 'No se aceptó ninguna apelación.',
      rejected: 'No se rechazó ninguna apelación.',
    },
    of: {
      'post-deleted': 'La eliminación de la publicación “{{name}}”',
      'warning-set': 'La advertencia de contenido en la publicación “{{name}}”',
      'profile-disabled': 'La desactivación de {{name}}',
      'profile-deleted': 'La eliminación de {{name}}',
      'profile-archived': 'El archivo de {{name}}',
    },
    other: 'Una decisión',
    by: 'Apelada por {{name}} el {{date}}',
    decided: 'Decidida por {{name}} el {{date}}',
    why: 'Motivo: {{why}}',
    words: '“{{text}}”',
    answeredBy: '{{status}} por {{name}} el {{date}}',
    note: 'Su nota: {{note}}',
    ownDecision: 'Otro administrador la responde: la decisión fue tuya.',
    accept: 'Aceptar',
    reject: 'Rechazar',
    loadError: 'No se pudieron cargar las apelaciones. Inténtalo de nuevo.',
    dialog: {
      acceptTitle: 'Aceptar la apelación',
      rejectTitle: 'Rechazar la apelación',
      acceptDescription: 'La decisión se deshace. Se le avisa a {{name}}, con tu nota.',
      acceptPostDeleted: 'La publicación vuelve, solo en este servidor. Se le avisa a {{name}}, con tu nota.',
      rejectDescription: 'La decisión se mantiene. Se le avisa a {{name}}, con tu nota.',
      note: 'Nota (opcional)',
      answered: 'Otro administrador ya la respondió.',
      gone: 'Aquello de lo que trataba ya no está para recuperarlo. La apelación sigue abierta.',
      own: 'La decisión fue tuya: otro administrador la responde.',
      failed: 'No se pudo enviar la respuesta. Inténtalo de nuevo.',
    },
  },
};
