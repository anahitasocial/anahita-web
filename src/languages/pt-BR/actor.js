export default {
  scheduledDeletion_one: 'Exclusão programada · falta {{count}} dia',
  scheduledDeletion_other: 'Exclusão programada · faltam {{count}} dias',
  about: 'Sobre',
  name: 'Nome',
  alias: 'Nome de usuário',
  website: 'Site',
  // The About card's handle on the fediverse, copied when pressed.
  fediverse: {
    title: 'Fediverso',
    copy: 'Copiar',
    copied: 'Copiado',
  },
  // When a profile joined, or was made: "Joined" over "October 2026".
  since: {
    joined: 'Entrou',
    created: 'Criado',
  },
  body: 'Descrição',
  unknown: 'Desconhecido',
  // A profile the viewer may not see, which lets people ask to follow it.
  limited: {
    private: 'Este perfil é privado. Os seguidores podem vê-lo.',
    request: 'Pedir para seguir',
    requested: 'Pedido enviado',
    withdraw: 'Cancelar pedido',
    failed: 'Não foi possível fazer isso.',
  },
  featured: {
    feature: 'Destacar',
    unfeature: 'Deixar de destacar',
    errors: {
      generic: 'Não foi possível mudar o destaque deste perfil. Tente de novo.',
      conflict: 'Um perfil desativado ou arquivado não pode ser destacado.',
    },
  },
  delete: {
    // The card said nothing about what deletion does, whether it is
    // reversible, or when it takes effect — it offered one text field and a
    // red button. These strings are the disclosure.
    prompts: {
      challenge: 'Digite {{ alias }} para confirmar',
      inProgress: 'Excluindo…',
    },
    errors: {
      generic: 'Não foi possível excluir este perfil. Tente de novo.',
      forbidden: 'Você não tem permissão para excluir este perfil.',
      // Fallback only. The server sends a message naming the way out, and
      // it is more specific than this can be.
      lastSuperAdmin: 'Este é o único superadmin. Promova outra pessoa, ou mude esta conta para admin, antes de excluí-la.',
    },
  },
  access: {
    title: 'Acesso',
    cDescription: 'Quem pode ver este perfil.',
    // One sentence per level, because the label alone does not say who
    // it means — "Mutuals" and "Following" are the site's words, not
    // everybody's.
    descriptions: {
      public: 'Qualquer pessoa, conectada ou não.',
      registered: 'Qualquer pessoa com conta aqui.',
      followers: 'Pessoas que seguem este perfil.',
      leaders: 'Pessoas que este perfil segue.',
      mutuals: 'Pessoas que seguem este perfil e são seguidas de volta.',
      admins: 'Os admins deste perfil.',
      myself: 'Mais ninguém.',
    },
    labels: {
      whoCanSee: 'Quem pode ver este perfil?',
      othersCanRequestToFollow: 'Outras pessoas podem pedir para seguir',
      whoCanAddFollowers: 'Quem pode adicionar seguidores?',
    },
    alerts: {
      success: 'O acesso foi atualizado',
      error: 'Não foi possível atualizar o acesso.',
    },
  },
  permissions: {
    title: 'Permissões',
    cDescription: 'Quem pode fazer o quê aqui.',
    about: [
      'Quem pode publicar, responder e curtir aqui.',
      'Até que isto seja salvo, valem os padrões deste servidor.',
    ],
    empty: 'Não há nada aqui com permissões para definir.',
    restoreDefaults: 'Restaurar os padrões',
    // Per actor type, because "Admins" of a person is that person.
    choices: {
      person: {
        registered: 'Pessoas conectadas',
        followers: 'Seguidores',
        leaders: 'Seguindo',
        mutuals: 'Mútuos',
        admins: 'Só eu',
      },
      group: {
        registered: 'Pessoas conectadas',
        followers: 'Seguidores',
        admins: 'Admins',
      },
    },
    // Shown under each choice in the open list — "Following" and "Mutuals"
    // are the site's words, not everybody's.
    // Words of a row's own, for a choice the shared words say wrongly
    // there: nobody may mention or tag you (roadmap row 103).
    entities: {
      mention: {
        choices: { admins: 'Ninguém' },
        descriptions: { admins: 'Ninguém além de você.' },
      },
      // Who may add to a profile's collections and timelines
      // (anahita-services decision 60): a follower's post approved first.
      collection: {
        choices: { approve: 'Seguidores, com aprovação' },
        descriptions: { approve: 'A publicação de um seguidor entra depois de aprovada.' },
      },
      timeline: {
        choices: { approve: 'Seguidores, com aprovação' },
        descriptions: { approve: 'A publicação de um seguidor entra depois de aprovada.' },
      },
      tag: {
        choices: {
          registered: 'Qualquer pessoa conectada',
          approve: 'Aprovar cada vez',
          admins: 'Ninguém',
        },
        descriptions: {
          registered: 'Qualquer pessoa com conta aqui. Você é marcado na hora.',
          approve: 'Você é consultado toda vez. Ninguém vê a marcação até você aceitar.',
          admins: 'Ninguém além de você.',
        },
      },
    },
    descriptions: {
      person: {
        registered: 'Qualquer pessoa conectada',
        followers: 'Pessoas que seguem você',
        leaders: 'Pessoas que você segue',
        mutuals: 'Vocês se seguem mutuamente',
        admins: 'Mais ninguém',
      },
      group: {
        registered: 'Qualquer pessoa conectada',
        followers: 'Pessoas que seguem {{ name }}',
        admins: 'Os admins de {{ name }}',
      },
    },
    // Replies on a profile narrower than registered follow its access.
    commentLocked: {
      followers: 'Seguidores — este perfil só é visível para seguidores.',
      readers: 'Qualquer pessoa que possa ver este perfil, conforme definido em Acesso.',
    },
  },
  // A profile's verified domain (anahita-services roadmap row 63): its
  // settings card, the mark beside a name, and the About card.
  domain: {
    title: 'Domínio',
    intro: 'Prove que este perfil tem o domínio de um site, e uma marca aparece ao lado do nome.',
    add: 'Adicionar domínio',
    addTitle: 'Adicionar um domínio',
    label: 'Domínio',
    help: 'O domínio de um site, ou um nome abaixo dele.',
    next: 'Próximo',
    record: 'Adicione este registro TXT onde o DNS do domínio é gerenciado e depois verifique. Um registro novo pode levar alguns minutos para aparecer.',
    name: 'Nome',
    value: 'Valor',
    check: 'Verificar',
    change: 'Trocar',
    remove: 'Remover',
    removeTitle: 'Remover o domínio?',
    removeText: 'A marca sai. Para adicioná-lo de novo será preciso um registro novo.',
    removed: 'O domínio foi removido.',
    found: 'Encontrado. A marca aparece ao lado do nome.',
    notFound: 'Ainda não encontrado.',
    states: {
      proving: 'Aguardando o registro',
      verified: 'Verificado',
      fromFeed: 'Verificado pelo site do seu feed',
      failing: 'O registro sumiu {{when}}. A marca fica por uma semana.',
      lapsed: 'O registro está sumido há uma semana. A marca sai até ele voltar.',
    },
    mark: 'Verificado: {{domain}}',
    about: 'Domínio verificado',
    fediverse: 'Quando este perfil está no fediverso, outros servidores mostram o domínio como um link nele, e o marcam assim que a página inicial do site aponta de volta com isto:',
    link: 'Link',
    errors: {
      not_a_domain: 'Isso não é um domínio.',
      domain_taken: 'Outro perfil já provou este domínio.',
      has_feed: 'O domínio de um canal é o do seu feed.',
      tooMany: 'Verificações demais. Tente mais tarde.',
      generic: 'Não funcionou. Tente de novo.',
    },
  },
  tabs: 'Abas do perfil',
  addAdmins: 'Adicionar admins',
};
