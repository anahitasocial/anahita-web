export default {
  scheduledDeletion_one: 'Eliminación programada · queda {{count}} día',
  scheduledDeletion_other: 'Eliminación programada · quedan {{count}} días',
  about: 'Acerca de',
  name: 'Nombre',
  alias: 'Alias',
  website: 'Sitio web',
  // The About card's handle on the fediverse, copied when pressed.
  fediverse: {
    title: 'Fediverso',
    copy: 'Copiar',
    copied: 'Copiado',
  },
  // When a profile joined, or was made: "Joined" over "October 2026".
  since: {
    joined: 'Se unió',
    created: 'Creado',
  },
  body: 'Descripción',
  unknown: 'Desconocido',
  // A profile the viewer may not see, which lets people ask to follow it.
  limited: {
    private: 'Este perfil es privado. Sus seguidores pueden verlo.',
    request: 'Solicitar seguir',
    requested: 'Solicitado',
    withdraw: 'Retirar',
    failed: 'No se pudo hacer.',
  },
  featured: {
    feature: 'Destacar',
    unfeature: 'Dejar de destacar',
    errors: {
      generic: 'No se pudo cambiar si este perfil está destacado. Inténtalo de nuevo.',
      conflict: 'Un perfil desactivado o archivado no se puede destacar.',
    },
  },
  delete: {
    // The card said nothing about what deletion does, whether it is
    // reversible, or when it takes effect — it offered one text field and a
    // red button. These strings are the disclosure.
    prompts: {
      challenge: 'Escribe {{ alias }} para confirmar',
      inProgress: 'Eliminando…',
    },
    errors: {
      generic: 'No se pudo eliminar este perfil. Inténtalo de nuevo.',
      forbidden: 'No tienes permiso para eliminar este perfil.',
      // Fallback only. The server sends a message naming the way out, and
      // it is more specific than this can be.
      lastSuperAdmin: 'Esta es la única cuenta de superadmin. Asciende a otra persona, o cambia esta cuenta a admin, antes de eliminarla.',
    },
  },
  access: {
    title: 'Acceso',
    cDescription: 'Quién puede ver este perfil.',
    // One sentence per level, because the label alone does not say who
    // it means — "Mutuals" and "Following" are the site's words, not
    // everybody's.
    descriptions: {
      public: 'Cualquier persona, con sesión iniciada o no.',
      registered: 'Cualquier persona con una cuenta aquí.',
      followers: 'Las personas que siguen este perfil.',
      leaders: 'Las personas a las que sigue este perfil.',
      mutuals: 'Las personas que siguen este perfil y a las que este perfil sigue.',
      admins: 'Los admins de este perfil.',
      myself: 'Nadie más.',
    },
    labels: {
      whoCanSee: '¿Quién puede ver este perfil?',
      othersCanRequestToFollow: 'Otras personas pueden solicitar seguirlo',
      whoCanAddFollowers: '¿Quién puede añadir seguidores?',
    },
    alerts: {
      success: 'Se actualizó el acceso',
      error: 'No se pudo actualizar el acceso.',
    },
  },
  permissions: {
    title: 'Permisos',
    cDescription: 'Quién puede hacer qué aquí.',
    about: [
      'Quién puede publicar, responder y dar Me gusta aquí.',
      'Hasta que se guarden, se aplican los valores predeterminados de este servidor.',
    ],
    empty: 'Aquí no hay nada con permisos que configurar.',
    restoreDefaults: 'Restablecer valores predeterminados',
    // Per actor type, because "Admins" of a person is that person.
    choices: {
      person: {
        registered: 'Miembros con sesión iniciada',
        followers: 'Seguidores',
        leaders: 'Seguidos',
        mutuals: 'Mutuos',
        admins: 'Solo yo',
      },
      group: {
        registered: 'Miembros con sesión iniciada',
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
        choices: { admins: 'Nadie' },
        descriptions: { admins: 'Nadie más que tú.' },
      },
      // Who may add to a profile's collections and timelines
      // (anahita-services decision 60): a follower's post approved first.
      collection: {
        choices: { approve: 'Seguidores, con aprobación' },
        descriptions: { approve: 'La publicación de un seguidor entra una vez aprobada.' },
      },
      timeline: {
        choices: { approve: 'Seguidores, con aprobación' },
        descriptions: { approve: 'La publicación de un seguidor entra una vez aprobada.' },
      },
      tag: {
        choices: {
          registered: 'Cualquier persona con sesión iniciada',
          approve: 'Aprobar cada vez',
          admins: 'Nadie',
        },
        descriptions: {
          registered: 'Cualquier persona con cuenta aquí. Se te etiqueta al instante.',
          approve: 'Se te pregunta cada vez. Nadie ve la etiqueta hasta que la aceptes.',
          admins: 'Nadie más que tú.',
        },
      },
    },
    descriptions: {
      person: {
        registered: 'Cualquiera que haya iniciado sesión',
        followers: 'Las personas que te siguen',
        leaders: 'Las personas que sigues',
        mutuals: 'Se siguen mutuamente',
        admins: 'Nadie más',
      },
      group: {
        registered: 'Cualquiera que haya iniciado sesión',
        followers: 'Las personas que siguen a {{ name }}',
        admins: 'Los admins de {{ name }}',
      },
    },
    // Replies on a profile narrower than registered follow its access.
    commentLocked: {
      followers: 'Seguidores: este perfil solo es visible para sus seguidores.',
      readers: 'Cualquier persona que pueda ver este perfil, según lo configurado en Acceso.',
    },
  },
  // A profile's verified domain (anahita-services roadmap row 63): its
  // settings card, the mark beside a name, and the About card.
  domain: {
    title: 'Dominio',
    intro: 'Demuestra que este perfil tiene el dominio de un sitio web, y aparece una marca junto a su nombre.',
    add: 'Agregar dominio',
    addTitle: 'Agregar un dominio',
    label: 'Dominio',
    help: 'El dominio de un sitio web, o un nombre bajo él.',
    next: 'Siguiente',
    record: 'Agrega este registro TXT donde se administra el DNS del dominio y luego verifica. Un registro nuevo puede tardar unos minutos en verse.',
    name: 'Nombre',
    value: 'Valor',
    check: 'Verificar',
    change: 'Cambiar',
    remove: 'Quitar',
    removeTitle: '¿Quitar el dominio?',
    removeText: 'La marca desaparece. Para agregarlo otra vez hará falta un registro nuevo.',
    removed: 'El dominio se quitó.',
    found: 'Encontrado. La marca aparece junto al nombre.',
    notFound: 'Todavía no se encuentra.',
    states: {
      proving: 'Esperando su registro',
      verified: 'Verificado',
      fromFeed: 'Verificado por el sitio de su feed',
      failing: 'Su registro desapareció {{when}}. La marca se queda una semana.',
      lapsed: 'Su registro falta desde hace una semana. La marca se quita hasta que vuelva.',
    },
    mark: 'Verificado: {{domain}}',
    about: 'Dominio verificado',
    fediverse: 'Cuando este perfil está en el fediverso, otros servidores muestran el dominio como un enlace en él, y lo marcan en cuanto la página de inicio del sitio enlaza de vuelta con esto:',
    link: 'Enlace',
    errors: {
      not_a_domain: 'Eso no es un dominio.',
      domain_taken: 'Otro perfil ya demostró este dominio.',
      has_feed: 'El dominio de un canal es el de su feed.',
      tooMany: 'Demasiadas verificaciones. Intenta más tarde.',
      generic: 'No funcionó. Intenta de nuevo.',
    },
  },
  tabs: 'Pestañas del perfil',
  addAdmins: 'Añadir admins',
};
