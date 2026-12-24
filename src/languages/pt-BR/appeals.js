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
};
