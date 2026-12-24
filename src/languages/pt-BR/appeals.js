// Appealing a moderation decision (roadmap row 158). `why` is what an
// administrator is asked when they act on what is not theirs.
export default {
  why: {
    ask: 'Diga por quê, se puder. A pessoa é informada e pode recorrer.',
    rule: 'Regra violada',
    noRule: 'Nenhuma',
    reason: 'Motivo',
    hint: 'É informado a quem diz respeito.',
  },
  // The decisions about the reader, or a profile they are an admin of, on
  // the Decisions tab of its settings, and appealing one.
  decisions: {
    intro: 'O que os administradores deste servidor decidiram, e por quê. Você pode recorrer de cada decisão uma vez.',
    none: 'Não há decisões.',
    loadError: 'Não foi possível carregar as decisões.',
    actions: {
      'post-deleted': 'Sua publicação “{{name}}” foi excluída',
      'warning-set': 'Sua publicação “{{name}}” recebeu um aviso de conteúdo',
      'profile-disabled': 'Sua conta foi desativada',
      'profile-deleted': 'Sua conta foi excluída',
      'profile-archived': 'Sua conta foi arquivada',
    },
    // About a group, an event or a channel, named.
    profile: {
      'profile-disabled': '{{name}} foi desativado',
      'profile-deleted': '{{name}} foi excluído',
      'profile-archived': '{{name}} foi arquivado',
    },
    other: 'Os administradores tomaram uma decisão',
    why: 'Motivo: {{why}}',
    until: 'Você pode recorrer até {{date}}.',
    closed: 'O prazo para recorrer terminou em {{date}}.',
    yourAppeal: 'Seu recurso: {{text}}',
    answer: 'A resposta deles: {{note}}',
    backHereOnly: 'Ela voltou apenas neste servidor. Os outros servidores foram avisados de que foi excluída.',
    appeal: 'Recorrer',
    statuses: {
      open: 'Em recurso',
      accepted: 'Aceito',
      rejected: 'Recusado',
    },
  },
  dialog: {
    cTitle: 'Recorrer',
    cDescription: 'Diga por que a decisão deveria ser desfeita. Você pode recorrer uma vez, até {{date}}. Os administradores respondem aqui.',
    field: 'Por que desfazer',
    send: 'Recorrer',
    empty: 'Diga por quê.',
    closed: 'O prazo para recorrer acabou.',
    already: 'Já houve recurso desta decisão.',
    failed: 'Não foi possível enviar seu recurso. Tente novamente.',
  },
  // Appeals for administrators, in Administration › Reports: a select
  // shows them instead of the reports.
  admin: {
    show: 'Mostrar',
    lists: {
      reports: 'Denúncias',
      appeals: 'Recursos',
    },
    statuses: {
      open: 'Abertos',
      accepted: 'Aceitos',
      rejected: 'Recusados',
    },
    empty: {
      open: 'Nada aguardando. Nenhum recurso aberto.',
      accepted: 'Nenhum recurso foi aceito.',
      rejected: 'Nenhum recurso foi recusado.',
    },
    of: {
      'post-deleted': 'A exclusão da publicação “{{name}}”',
      'warning-set': 'O aviso de conteúdo na publicação “{{name}}”',
      'profile-disabled': 'A desativação de {{name}}',
      'profile-deleted': 'A exclusão de {{name}}',
      'profile-archived': 'O arquivamento de {{name}}',
    },
    other: 'Uma decisão',
    by: 'Recurso de {{name}} em {{date}}',
    decided: 'Decidido por {{name}} em {{date}}',
    why: 'Motivo: {{why}}',
    words: '“{{text}}”',
    answeredBy: '{{status}} por {{name}} em {{date}}',
    note: 'Nota: {{note}}',
    ownDecision: 'Outro administrador responde: a decisão foi sua.',
    accept: 'Aceitar',
    reject: 'Recusar',
    loadError: 'Não foi possível carregar os recursos. Tente novamente.',
    dialog: {
      acceptTitle: 'Aceitar o recurso',
      rejectTitle: 'Recusar o recurso',
      acceptDescription: 'A decisão é desfeita. {{name}} é avisado, com sua nota.',
      acceptPostDeleted: 'A publicação volta, apenas neste servidor. {{name}} é avisado, com sua nota.',
      rejectDescription: 'A decisão continua valendo. {{name}} é avisado, com sua nota.',
      note: 'Nota (opcional)',
      answered: 'Outro administrador já respondeu.',
      gone: 'Aquilo de que tratava não existe mais para ser trazido de volta. O recurso continua aberto.',
      own: 'A decisão foi sua: outro administrador responde.',
      failed: 'Não foi possível enviar a resposta. Tente novamente.',
    },
  },
};
