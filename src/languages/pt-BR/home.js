export default {
  cTitle: 'Início',
  mTitle: 'Início',
  // The home page of somebody who is not signed in.
  guest: {
    signIn: 'Entrar',
    join: 'Participar',
    people: '{{ formatted }} pessoa',
    people_other: '{{ formatted }} pessoas',
    posts: '{{ formatted }} publicação',
    posts_other: '{{ formatted }} publicações',
    federated: 'Parte do fediverso',
    bluesky: 'Conectado ao Bluesky',
    reasons: {
      follow: {
        title: 'Pessoas, grupos e eventos',
        body: 'Siga as pessoas, os grupos e os eventos que importam para você, e leia o que publicam em um só lugar.',
      },
      feeds: {
        title: 'Feeds montados por você',
        body: 'Crie seus próprios feeds a partir de hashtags, locais e dos perfis que você escolher. Nada é classificado pelas suas costas: o mais novo vem primeiro.',
      },
      yours: {
        title: 'O que você publica continua sendo seu',
        body: 'Você escolhe quem vê cada publicação, e pode baixar uma cópia de tudo o que criou quando quiser.',
      },
      // On an installation that takes part in other networks: which.
      networks: {
        both: {
          title: 'Em servidores federados',
          body: 'Siga pessoas no fediverso e no Bluesky, e deixe que elas sigam e respondam você, sem sair deste servidor. Ele fala os dois protocolos: ActivityPub, o do fediverso, e AT Protocol, o do Bluesky.',
        },
        activitypub: {
          title: 'Parte do fediverso',
          body: 'Siga pessoas nos servidores ActivityPub do fediverso, e deixe que elas sigam e respondam você, sem sair deste servidor. Ele fala o protocolo delas, o ActivityPub.',
        },
        atproto: {
          title: 'Conectado ao Bluesky',
          body: 'Siga pessoas no Bluesky e responda a elas com sua própria conta do Bluesky, sem sair deste servidor. Ele fala o protocolo do Bluesky, o AT Protocol.',
        },
      },
    },
    numbers: {
      title: 'Este servidor em números',
      people_one: '{{ formatted }} pessoa aqui',
      people_other: '{{ formatted }} pessoas aqui',
      groups_one: '{{ formatted }} grupo aqui',
      groups_other: '{{ formatted }} grupos aqui',
      events_one: '{{ formatted }} evento por vir aqui',
      events_other: '{{ formatted }} eventos por vir aqui',
      active_one: '{{ formatted }} ativa este mês',
      active_other: '{{ formatted }} ativas este mês',
      kept_one: '{{ formatted }} item guardado',
      kept_other: '{{ formatted }} itens guardados',
      elsewhere_one: '{{ formatted }} em outro servidor',
      elsewhere_other: '{{ formatted }} em outros servidores',
      pair: '{{ here }}, {{ elsewhere }}',
    },
    lookAround: 'Dê uma olhada',
    places: {
      explore: 'Explorar',
      about: 'Sobre este servidor',
      support: 'Suporte',
      terms: 'Termos',
      privacy: 'Privacidade',
    },
    runsOn: 'Este servidor funciona com',
    runsOnAfter: ', software livre para comunidades.',
  },
  // Shown in place of every page to somebody who is not signed in, on an
  // installation that is members-only (SITE_READ_ACCESS=registered).
  membersOnly: {
    cTitle: 'Este servidor é para os membros',
    cDescription: 'Entre para ler. Nada aqui é mostrado a quem não está conectado.',
    signIn: 'Entrar',
  },
  // For somebody who is not signed in, on an installation that shows
  // visitors only the start of what is public (SITE_READ_ACCESS=preview).
  preview: {
    cTitle: 'Você está vendo uma prévia',
    cDescription: 'Entre para ler publicações inteiras, respostas e tudo depois da primeira página.',
    signIn: 'Entrar',
    readMore: 'Entre para ler mais',
    comments: 'Entre para ler as respostas',
    followers: 'Entre para ver quem segue quem',
  },
};
