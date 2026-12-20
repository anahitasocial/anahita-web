export default {
  counts: {
    followers_one: 'seguidor',
    followers_other: 'seguidores',
    following: 'seguindo',
  },
  cTitle: 'Rede social',
  mTitle: 'Rede social',
  followers: 'Seguidores',
  leaders: 'Seguindo',
  mutuals: 'Em comum',
  blocks: 'Bloqueados',
  mutes: 'Silenciados',
  followsYou: 'Segue você',
  // A profile's header, once following (roadmap row 146): its menu.
  following: {
    title: 'Seguindo',
    notifyOn: 'Ativar notificações',
    notifyOff: 'Desativar notificações',
    failed: 'Não foi possível mudar.',
  },
  // The servers the viewer blocked for themselves (roadmap row 152).
  servers: {
    title: 'Servidores bloqueados',
    count_one: '1 servidor',
    count_other: '{{count}} servidores',
    none: 'Nenhum servidor bloqueado.',
    add: 'Bloquear um servidor',
    placeholder: 'server.example',
    block: 'Bloquear',
    invalid: 'Não é um nome de servidor.',
    bluesky: 'Os servidores do Bluesky não se distinguem. Bloqueie as contas de lá uma a uma.',
    failed: 'Não foi possível.',
    menu: 'Bloquear servidor',
    confirmTitle: 'Bloquear {{domain}}?',
    confirmText: 'Você não verá publicações, respostas nem notificações de ninguém em {{domain}}, e seus vínculos de seguir com essas pessoas terminam. Ninguém lá é avisado.',
    done: '{{domain}} está bloqueado',
  },
  // Who may see the lists (roadmap row 151).
  graphAccess: {
    title: 'Seguidores e seguindo',
    cDescription: 'Quem pode ver estas listas.',
    about: [
      'Quem pode ver as listas de seguidores e de quem segue.',
      'Os números continuam no perfil.',
    ],
    same: 'Igual a este perfil',
    sameDescription: 'Quem pode ver este perfil',
    whoCanSee: 'Quem pode vê-las?',
    saved: 'Salvo',
    notSaved: 'Não foi possível salvar. Tente de novo em um instante.',
  },
  // A list its profile keeps to some people.
  hidden: '{{ name }} mostra esta lista só para algumas pessoas.',
  // Removing a follower, which is not a block (roadmap row 150).
  removeFollower: {
    title: 'Remover {{name}}?',
    message: 'A pessoa deixa de seguir você. Ela não é avisada e pode voltar a seguir você.',
  },
  // Somebody from another server who moved their account.
  moved: {
    to: 'Se mudou para',
    view: 'Ver novo perfil',
  },
  followFailed: 'Não foi possível seguir {{ name }} agora. Tente de novo daqui a pouco.',
  unfollowFailed: 'Não foi possível deixar de seguir {{ name }} agora. Tente de novo daqui a pouco.',
  blockedNotice: {
    title: 'Você bloqueou {{name}}',
    help: 'Essa pessoa não pode seguir você, ver suas publicações aqui, responder a você nem curtir o que você publica, e você não vê as publicações dela. Se você conectou sua conta do Bluesky, ela também está bloqueada lá.',
  },
  order: {
    label: 'Ordem',
    latest: 'Mais recentes',
    oldest: 'Mais antigas',
  },
  open: 'Seguidores: {{ count }}. Mostrar quem são',
  failed: 'Não foi possível carregar esta lista.',
  // Finding somebody in one of the lists by name.
  search: 'Encontrar pelo nome',
  noMatch: 'Ninguém aqui tem esse nome.',
  none: {
    followers: 'Nenhum seguidor para mostrar.',
    leaders: 'Não segue ninguém que você possa ver.',
    mutuals: 'Ninguém que você segue segue este perfil.',
  },
  // Inviting people to follow a group.
  invite: {
    open: 'Convidar',
    title: 'Convidar pessoas para seguir {{ name }}',
    tabs: {
      followers: 'Seus seguidores',
      waiting: 'Convidados',
    },
    search: 'Encontrar um seguidor pelo nome',
    help: 'Seus seguidores que ainda não o seguem. Cada um é avisado e decide.',
    noFollowers: 'Não resta nenhum dos seus seguidores para convidar.',
    noMatch: 'Ninguém para convidar tem esse nome.',
    send_one: 'Convidar {{ count }} pessoa',
    send_other: 'Convidar {{ count }} pessoas',
    send_zero: 'Convidar',
    tooMany: 'Você convidou muitas pessoas nos últimos tempos. Tente de novo amanhã.',
    failed: 'Não foi possível fazer isso.',
    noneWaiting: 'Ninguém está esperando para responder.',
    by: 'Convite de {{ name }}',
    withdraw: 'Cancelar',
    accept: 'Aceitar',
    decline: 'Recusar',
    invited: 'Você recebeu um convite para seguir este grupo.',
    answered: {
      accepted: 'Você aceitou.',
      declined: 'Você recusou.',
      gone: 'Este convite não está mais aberto.',
    },
    results: {
      invited: 'Convite enviado',
      already_follower: 'Já segue o grupo',
      not_follower: 'Não segue você',
      blocked: 'Não pode ser convidado',
      // Declined lately: the inviter is not told so.
      cooldown: 'Ainda não pode ser convidado',
      pending: 'Convite já enviado',
      requested: 'Pediu para seguir e está esperando uma resposta',
      unavailable: 'Não pode ser convidado',
      full: 'Há convites demais esperando',
      closed: 'Este evento já terminou ou foi cancelado',
    },
  },
  blocked: {
    title: 'Pessoas que você bloqueou',
    manage: 'Gerenciar',
    count_one: '1 pessoa',
    count_other: '{{count}} pessoas',
    search: 'Encontrar alguém que você bloqueou',
    noMatch: 'Ninguém que você bloqueou tem esse nome.',
    none: 'Você não bloqueou ninguém.',
    failed: 'Não foi possível fazer isso.',
  },
  // Muting somebody (roadmap row 133): the dialog, and the list of whom
  // the viewer muted, in their settings.
  mute: {
    title: 'Silenciar {{name}}?',
    help: 'As publicações, republicações e respostas dessa pessoa saem dos seus feeds e listas; o perfil dela fica como está. Ela não é avisada e pode continuar seguindo você.',
    hideNotifications: 'Ocultar as notificações dela',
    for: 'Por',
    lengths: {
      always: 'Até eu desfazer',
      day: '1 dia',
      week: '1 semana',
      month: '1 mês',
    },
    failed: 'Não foi possível fazer isso.',
  },
  muted: {
    title: 'Pessoas que você silenciou',
    search: 'Encontrar alguém que você silenciou',
    noMatch: 'Ninguém que você silenciou tem esse nome.',
    none: 'Você não silenciou ninguém.',
    failed: 'Não foi possível fazer isso.',
    until: 'Até {{when}}',
  },
  // Who a group or an event has blocked, in its settings.
  groupBlocked: {
    title: 'Pessoas bloqueadas em {{name}}',
    search: 'Encontrar alguém bloqueado',
    noMatch: 'Ninguém bloqueado tem esse nome.',
    none: 'Ninguém está bloqueado.',
  },
  // A group or an event blocking whoever wrote something in it.
  blockFromOwner: {
    action: 'Bloquear no grupo',
    actionEvent: 'Bloquear no evento',
    title: 'Bloquear em {{name}}?',
    confirm: '{{person}} não vai mais ver nem participar de {{name}}, e o que publicou, respondeu e curtiu lá fica escondido de todo mundo. Nada é excluído: desbloquear nas configurações de {{name}} traz tudo de volta.',
    done: 'Bloqueado em {{name}}.',
    failed: 'Não foi possível fazer isso.',
  },
};
