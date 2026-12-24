export default {
  cTitle: 'Eventos',
  mTitle: 'Eventos',
  // The page of events: what is on, the first of its tabs.
  discover: {
    title: 'Descobrir',
    when: {
      label: 'Quando',
      any: 'Qualquer data',
      today: 'Hoje',
      tomorrow: 'Amanhã',
      weekend: 'Este fim de semana',
      week: 'Esta semana',
      month: 'Este mês',
    },
    where: {
      label: 'Onde',
      anywhere: 'Qualquer lugar',
      online: 'On-line',
    },
    who: {
      label: 'De quem',
      everyone: 'Todos',
      following: 'Seguindo',
      forYou: 'Para você',
    },
    none: 'Nada por enquanto. Aqui aparecem os eventos abertos a qualquer pessoa.',
    noneMatching: 'Nada para essas escolhas.',
  },
  add: {
    cTitle: 'Criar evento',
    mTitle: 'Criar evento',
  },
  settings: {
    cancel: 'Cancelar evento',
    info: 'Informações',
    admins: 'Anfitriões', // its administrators, who put it on
    // The field on the Hosts tab for adding one.
    addAdmins: 'Adicionar anfitriões',
    features: 'Recursos',
    permissions: 'Permissões',
    rules: 'Regras',
    reports: 'Denúncias',
    access: 'Privacidade',
    // Deletion copy, namespace-specific. The shared actor:delete strings told
    // event administrators to "sign in to restore", which an event cannot do,
    // and that their passkeys would be removed, which an event has none of.
    delete: 'Excluir',
    // The card title. Its text is in the accounts namespace, shared with
    // the accounts list.
    purge: 'Excluir permanentemente',
    // Archive. The copy does the work here: archive sits next to delete and
    // must never read as the gentler option. Permanence first, then what is
    // preserved — which is the reason to choose it, not a softener.
    archive: 'Arquivar',
    archivePrompts: {
      permanent: 'Arquivar não pode ser desfeito. Não há como trazer este evento de volta.',
      eventDescription: 'Nada é excluído. Cada publicação, foto e discussão fica exatamente onde está e mantém o seu endereço, então os links que as pessoas salvaram continuam funcionando. O que acaba é a atividade do evento: ele sai dos feeds, das sugestões e da busca, e ninguém pode mais publicar nele.',
      confirmLabel: 'Digite {{ alias }} para confirmar',
      action: 'Arquivar permanentemente',
      archived: 'Este evento foi arquivado.',
      errors: {
        nothingToArchive: 'Nada para arquivar — este evento já está arquivado ou com exclusão agendada.',
        forbidden: 'Você não tem permissão para arquivar este evento.',
        lastSuperAdmin: 'Esta é a única pessoa com superadministração. Promova outra pessoa antes de arquivar este evento.',
        generic: 'Não foi possível arquivar este evento. Tente de novo.',
      },
    },
    // Disable. Deliberately light — it is a switch, and dressing it up like
    // the two below trains people to type confirmations without reading.
    disable: 'Desativar',
    disablePrompts: {
      description: 'Desativar esconde este evento de todo mundo. Enquanto ele estiver desativado, os seguidores não podem publicar nele nem encontrá-lo.',
      descriptionDisabled: 'Este evento está desativado. Ele não aparece em lugar nenhum e ninguém pode publicar nele.',
      reversible: 'Isso pode ser desfeito a qualquer momento, e nada é excluído. Para remover um perfil de vez, arquive ou exclua.',
      action: 'Desativar',
      actionEnable: 'Ativar',
      disabled: 'Este evento foi desativado.',
      enabled: 'Este evento foi ativado.',
      errors: {
        forbidden: 'Você não tem permissão para mudar isso.',
        lastSuperAdmin: 'Esta é a única pessoa com superadministração e não pode ser desativada.',
        generic: 'Não foi possível mudar isso. Tente de novo.',
      },
    },
    deletePrompts: {
      counts: {
        intro: 'Neste evento, agora:',
        posts: '{{ count }} publicação',
        posts_other: '{{ count }} publicações',
        replies: '{{ count }} resposta',
        replies_other: '{{ count }} respostas',
        followers: '{{ count }} seguidor',
        followers_other: '{{ count }} seguidores',
        admins: '{{ count }} anfitrião',
        admins_other: '{{ count }} anfitriões',
        memberSince: 'Criado em {{ date }}.',
      },
      description: 'Excluir remove este evento e tudo o que há nele: publicações, fotos, respostas e a lista de seguidores. O conteúdo que os seguidores publicaram vai junto.',
      reversible: 'Não é imediato. O evento fica oculto na hora e é apagado de vez depois de {{ count }} dias. Até lá, qualquer anfitrião pode restaurá-lo nesta página.',
      byAdministrators: 'Os administradores do servidor excluíram este evento. Seus anfitriões não podem restaurá-lo, mas podem recorrer da decisão.',
      revoked: 'Os seguidores perdem o acesso na hora, e o evento some dos perfis e dos feeds deles.',
      handle: 'O nome {{ alias }} continua reservado depois, então nenhum outro evento pode usá-lo.',
      scheduled: 'Este evento está com exclusão agendada e será apagado em {{ date }}.',
      restore: 'Restaurar este evento',
      restored: 'Este evento foi restaurado.',
      errors: {
        restoreFailed: 'Não foi possível restaurar este evento. Talvez ele já tenha sido apagado de vez.',
      },
    },
    // Labels the tab; the card inside it still reads "Delete".
    // What the server's administrators decided about it (row 158).
    decisions: 'Decisões',
    sections: {
      danger: 'Zona de perigo',
    },
    followRequests: 'Pedidos para seguir',
  },
  // What only an event has.
  event: {
    mine: {
      upcoming: 'Próximos',
      invited: 'Convites',
      hosting: 'Organizando',
      past: 'Anteriores',
    },
    none: {
      upcoming: 'Nada por vir. Os eventos em que você disser que vai aparecem aqui.',
      invited: 'Nenhum convite esperando.',
      hosting: 'Você não está organizando nenhum evento.',
      past: 'Nenhum evento anterior.',
      hosted: 'Nenhum evento para mostrar.',
    },
    failed: 'Não foi possível carregar os eventos.',
    form: {
      name: 'Qual é o nome?',
      body: 'Descrição',
      startsAt: 'Começa',
      endsAt: 'Termina',
      timezone: 'Fuso horário',
      capacity: 'Capacidade',
      capacityUnlimited: 'Ilimitada',
      capacityHelp: 'Quantas pessoas podem ir. Com o controle no máximo, não há limite.',
      onlineUrl: 'Link para participar on-line',
      onlineUrlHelp: 'Mostrado só para quem vai.',
      websiteUrl: 'Site',
      websiteUrlHelp: 'Mostrado para todo mundo que pode ver o evento.',
      access: 'Quem pode ver?',
      accessOptions: {
        public: 'Qualquer pessoa',
        registered: 'Qualquer pessoa conectada',
        followers: 'Só quem vai ou foi convidado',
      },
      hostedBy: 'Organizado por {{ name }}',
      openToHostFollowers: 'Todo mundo que segue {{ name }} pode ver e responder',
      address: {
        title: 'Onde é?',
        help: 'Mostrado só para quem vai. Não é adicionado aos locais deste servidor.',
        street: 'Endereço',
        city: 'Cidade',
        stateProvince: 'Estado ou província',
        country: 'País',
        showMap: 'Mostrar um mapa',
        showMapHelp: 'O endereço é enviado a um serviço de mapas para ser encontrado. O mapa é mostrado só para quem vai.',
      },
      create: 'Criar',
      save: 'Salvar',
      edit: 'Editar evento',
      errors: {
        invalid_time: 'Escolha quando começa e quando termina.',
        ends_before_start: 'Tem que terminar depois de começar.',
        too_long: 'Um evento pode durar no máximo um ano.',
        invalid_timezone: 'Escolha um fuso horário.',
        already_over: 'Esse horário já passou.',
        host_not_allowed: 'Você só pode organizar um evento com um grupo que você administra.',
        generic: 'Não foi possível salvar o evento.',
      },
    },
    when: {
      // The same day: 5 November 2026, 19:00 to 21:00.
      sameDay: '{{ date }}, das {{ start }} às {{ end }}',
      // Different days.
      range: 'De {{ start }} a {{ end }}',
      inZone: 'Horários mostrados em {{ zone }}.',
      eventZone: 'O evento é em {{ zone }}: {{ time }} lá.',
    },
    state: {
      upcoming: 'Em breve',
      happening: 'Acontecendo agora',
      past: 'Este evento já terminou.',
      cancelled: 'Este evento foi cancelado.',
    },
    rsvp: {
      label: 'A sua resposta',
      going: 'Vou',
      maybe: 'Talvez',
      leave: 'Não vou',
      youAreGoing: 'Você vai',
      youSaidMaybe: 'Você disse talvez',
      full: 'O evento está lotado',
      closed: 'Este evento não está mais recebendo respostas.',
      failed: 'Não foi possível fazer isso.',
    },
    counts: {
      going_one: '{{ count }} vai',
      going_other: '{{ count }} vão',
      maybe_one: '{{ count }} talvez',
      maybe_other: '{{ count }} talvez',
      places: '{{ going }} de {{ capacity }} vagas ocupadas',
    },
    attendees: {
      title: 'Quem vai',
      going: 'Vão',
      maybe: 'Talvez',
      none: {
        going: 'Ninguém disse ainda que vai.',
        maybe: 'Ninguém disse talvez.',
      },
    },
    online: {
      join: 'Participar on-line',
      forGoing: 'Há um link para participar on-line. Ele é mostrado para quem vai.',
    },
    host: 'Organizado por',
    address: {
      title: 'Onde',
      maps: {
        apple: 'Apple Maps',
        google: 'Google Maps',
        osm: 'OpenStreetMap',
      },
      forGoing: 'O endereço é mostrado para quem vai.',
    },
    viaHost: 'Este evento é para os seguidores do grupo que o organiza. Você segue esse grupo, então pode responder.',
    calendar: 'Adicionar à agenda',
    cancel: {
      already: 'Este evento foi cancelado.',
      over: 'Este evento já terminou, então não há nada para cancelar.',
      action: 'Cancelar evento',
      title: 'Cancelar este evento?',
      message: 'Todo mundo que vai verá que ele foi cancelado. O evento continua onde está, e isso não pode ser desfeito.',
      confirm: 'Cancelar evento',
      keep: 'Manter',
      done: 'O evento foi cancelado.',
      failed: 'Não foi possível cancelar o evento.',
    },
    add: 'Adicionar evento',
    tab: 'Eventos',
  },
  confirm: {
    delete: 'Você quer excluir o perfil de {{ name }}?',
  },
};
