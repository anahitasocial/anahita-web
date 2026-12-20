export default {
  counts: {
    followers_one: 'seguidor',
    followers_other: 'seguidores',
    following: 'seguidos',
  },
  cTitle: 'Red social',
  mTitle: 'Red social',
  followers: 'Seguidores',
  leaders: 'Seguidos',
  mutuals: 'En común',
  blocks: 'Bloqueados',
  mutes: 'Silenciados',
  followsYou: 'Te sigue',
  // A profile's header, once following (roadmap row 146): its menu.
  following: {
    title: 'Siguiendo',
    notifyOn: 'Activar notificaciones',
    notifyOff: 'Desactivar notificaciones',
    failed: 'No se pudo cambiar.',
  },
  // The servers the viewer blocked for themselves (roadmap row 152).
  servers: {
    title: 'Servidores bloqueados',
    count_one: '1 servidor',
    count_other: '{{count}} servidores',
    none: 'No has bloqueado ningún servidor.',
    add: 'Bloquear un servidor',
    placeholder: 'server.example',
    block: 'Bloquear',
    invalid: 'No es un nombre de servidor.',
    bluesky: 'Los servidores de Bluesky no se distinguen. Bloquea las cuentas de allí una por una.',
    failed: 'No se pudo hacer.',
    menu: 'Bloquear servidor',
    confirmTitle: '¿Bloquear {{domain}}?',
    confirmText: 'No verás publicaciones, respuestas ni notificaciones de nadie en {{domain}}, y tus seguimientos con esas personas terminan. Nadie allí recibe aviso.',
    done: '{{domain}} está bloqueado',
  },
  // Who may see the lists (roadmap row 151).
  graphAccess: {
    title: 'Seguidores y seguidos',
    cDescription: 'Quién puede ver estas listas.',
    about: [
      'Quién puede ver las listas de seguidores y seguidos.',
      'Las cifras siguen en el perfil.',
    ],
    same: 'Igual que este perfil',
    sameDescription: 'Quien pueda ver este perfil',
    whoCanSee: '¿Quién puede verlas?',
    saved: 'Guardado',
    notSaved: 'No se pudo guardar. Inténtalo de nuevo en un momento.',
  },
  // A list its profile keeps to some people.
  hidden: '{{ name }} muestra esta lista solo a algunas personas.',
  // Removing a follower, which is not a block (roadmap row 150).
  removeFollower: {
    title: '¿Quitar a {{name}}?',
    message: 'Deja de ser parte de tus seguidores. No se le avisa y puede volver a seguirte.',
  },
  // Somebody from another server who moved their account.
  moved: {
    to: 'Se mudó a',
    view: 'Ver nuevo perfil',
  },
  followFailed: 'No se pudo seguir a {{ name }} en este momento. Inténtalo de nuevo en un momento.',
  unfollowFailed: 'No se pudo dejar de seguir a {{ name }} en este momento. Inténtalo de nuevo en un momento.',
  blockedNotice: {
    title: 'Bloqueaste a {{name}}',
    help: 'No puede seguirte, ver tus publicaciones aquí, responderte ni dar Me gusta a lo que publicas, y tú no ves lo suyo. Si conectaste tu cuenta de Bluesky, también está bloqueado allí.',
  },
  order: {
    label: 'Orden',
    latest: 'Más recientes',
    oldest: 'Más antiguos',
  },
  open: 'Seguidores: {{ count }}. Mostrar quiénes son',
  failed: 'No se pudo cargar esta lista.',
  // Finding somebody in one of the lists by name.
  search: 'Buscar por nombre',
  noMatch: 'Nadie aquí tiene ese nombre.',
  none: {
    followers: 'No hay seguidores que mostrar.',
    leaders: 'No sigue a nadie que puedas ver.',
    mutuals: 'Nadie a quien sigues sigue este perfil.',
  },
  // Inviting people to follow a group.
  invite: {
    open: 'Invitar',
    title: 'Invitar a personas a seguir {{ name }}',
    tabs: {
      followers: 'Tus seguidores',
      waiting: 'Invitaciones',
    },
    search: 'Buscar un seguidor por nombre',
    help: 'Tus seguidores que aún no lo siguen. Cada uno recibe un aviso y decide.',
    noFollowers: 'No queda ninguno de tus seguidores por invitar.',
    noMatch: 'Nadie por invitar tiene ese nombre.',
    send_one: 'Invitar a {{ count }} persona',
    send_other: 'Invitar a {{ count }} personas',
    send_zero: 'Invitar',
    tooMany: 'Invitaste a muchas personas últimamente. Inténtalo de nuevo mañana.',
    failed: 'No se pudo hacer.',
    noneWaiting: 'Nadie tiene una respuesta pendiente.',
    by: 'Invitación de {{ name }}',
    withdraw: 'Retirar',
    accept: 'Aceptar',
    decline: 'Rechazar',
    invited: 'Te invitaron a seguir este grupo.',
    answered: {
      accepted: 'Aceptaste.',
      declined: 'Rechazaste.',
      gone: 'Esta invitación ya no está abierta.',
    },
    results: {
      invited: 'Invitación enviada',
      already_follower: 'Ya sigue el grupo',
      not_follower: 'No te sigue',
      blocked: 'No se puede invitar',
      // Declined lately: the inviter is not told so.
      cooldown: 'Aún no se puede invitar',
      pending: 'Ya tiene una invitación',
      requested: 'Pidió seguir y espera una respuesta',
      unavailable: 'No se puede invitar',
      full: 'Hay demasiadas invitaciones pendientes',
      closed: 'Este evento terminó o se canceló',
    },
  },
  blocked: {
    title: 'Personas que bloqueaste',
    manage: 'Gestionar',
    count_one: '1 persona',
    count_other: '{{count}} personas',
    search: 'Buscar a alguien que bloqueaste',
    noMatch: 'Nadie de quienes bloqueaste tiene ese nombre.',
    none: 'No bloqueaste a nadie.',
    failed: 'No se pudo hacer.',
  },
  // Muting somebody (roadmap row 133): the dialog, and the list of whom
  // the viewer muted, in their settings.
  mute: {
    title: '¿Silenciar a {{name}}?',
    help: 'Sus publicaciones, republicaciones y respuestas salen de tus feeds y listas; su perfil queda como está. No se le avisa y puede seguir siguiéndote.',
    hideNotifications: 'Ocultar sus notificaciones',
    for: 'Durante',
    lengths: {
      always: 'Hasta que lo deshaga',
      day: '1 día',
      week: '1 semana',
      month: '1 mes',
    },
    failed: 'No se pudo hacer.',
  },
  muted: {
    title: 'Personas que silenciaste',
    search: 'Buscar a alguien que silenciaste',
    noMatch: 'Nadie de quienes silenciaste tiene ese nombre.',
    none: 'No silenciaste a nadie.',
    failed: 'No se pudo hacer.',
    until: 'Hasta el {{when}}',
  },
  // Who a group or an event has blocked, in its settings.
  groupBlocked: {
    title: 'Personas bloqueadas en {{name}}',
    search: 'Buscar a alguien bloqueado',
    noMatch: 'Nadie bloqueado tiene ese nombre.',
    none: 'No hay nadie bloqueado.',
  },
  // A group or an event blocking whoever wrote something in it.
  blockFromOwner: {
    action: 'Bloquear en el grupo',
    actionEvent: 'Bloquear en el evento',
    title: '¿Bloquear en {{name}}?',
    confirm: '{{person}} ya no verá {{name}} ni participará en él, y lo que publicó, respondió y le gustó allí queda oculto para todo el mundo. No se elimina nada: desbloquearlo en la configuración de {{name}} lo recupera.',
    done: 'Bloqueo en {{name}} aplicado.',
    failed: 'No se pudo hacer.',
  },
};
