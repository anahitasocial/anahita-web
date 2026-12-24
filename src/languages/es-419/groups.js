export default {
  cTitle: 'Grupos',
  mTitle: 'Grupos',
  add: {
    cTitle: 'Crear grupo',
    mTitle: 'Crear grupo',
    // The form for making one.
    subheader: 'Lo administrarás desde el principio.',
    nameHelp: 'Su identificador se forma a partir de su nombre.',
    bodyHelp: 'De qué trata, en su tarjeta Acerca de.',
    websiteHelp: 'Un enlace, en su tarjeta Acerca de.',
    access: '¿Quién puede verlo?',
    accessHelp: 'Puedes cambiarlo más tarde en su configuración.',
    accessOptions: {
      public: 'Cualquiera',
      registered: 'Cualquiera con sesión iniciada',
      followers: 'Solo sus seguidores',
      admins: 'Solo sus admins, por ahora',
    },
    failed: 'No se pudo crear el grupo. Inténtalo de nuevo.',
  },
  settings: {
    info: 'Información',
    admins: 'Admins',
    features: 'Funciones',
    permissions: 'Permisos',
    rules: 'Reglas',
    reports: 'Reportes',
    fediverse: 'Federado',
    fediverseCard: {
      enable: 'Permitir que personas de otros servidores lo encuentren y lo sigan',
      help: 'Así, las personas de otros servidores del fediverso pueden encontrar el grupo por su identificador, seguirlo y publicar en él. Lo que publican en él las personas del fediverso llega a sus seguidores allí, y el grupo lo comparte con los suyos.',
      stays: 'Lo que publican las personas que no están en el fediverso se queda aquí, al igual que los temas, las colecciones y las líneas de tiempo.',
      handle: 'Su identificador',
      leavesWhenPrivate: 'Si el grupo se hace privado, se desactiva o se elimina, también sale del fediverso, como si hubieras desactivado esto.',
      leave: {
        title: '¿Sacar el grupo del fediverso?',
        body: 'Se pedirá a cada servidor que conoce el grupo que lo elimine, junto con sus publicaciones y sus seguidores allí. Esto no se puede deshacer desde aquí: si vuelves a activarlo más adelante, puede que los servidores que lo eliminaron no lo acepten de nuevo, y nadie que lo seguía lo seguirá.',
        confirm: 'Sacarlo',
      },
      unavailable: {
        site_private: 'Este servidor reserva su contenido a sus miembros, así que ningún grupo de aquí está en el fediverso.',
        site_unreachable: 'Este servidor no tiene una dirección a la que otros servidores puedan llegar, así que ningún grupo de aquí está en el fediverso.',
        profile_not_public: 'Mientras el grupo no sea público, o esté desactivado o eliminado, no puede estar en el fediverso.',
      },
    },
    access: 'Privacidad',
    // Deletion copy, namespace-specific. The shared actor:delete strings told
    // group administrators to "sign in to restore", which a group cannot do,
    // and that their passkeys would be removed, which a group has none of.
    delete: 'Eliminar',
    // The card title. Its text is in the accounts namespace, shared with
    // the accounts list.
    purge: 'Eliminar definitivamente',
    // Archive. The copy does the work here: archive sits next to delete and
    // must never read as the gentler option. Permanence first, then what is
    // preserved — which is the reason to choose it, not a softener.
    archive: 'Archivar',
    archivePrompts: {
      permanent: 'Archivar no se puede deshacer. No hay forma de recuperar este grupo.',
      groupDescription: 'No se elimina nada. Cada publicación, foto y conversación se queda exactamente donde está y conserva su dirección, así que los enlaces que la gente haya guardado seguirán funcionando. Lo que termina es la actividad del grupo: sale de los feeds, las sugerencias y la búsqueda, y nadie puede volver a publicar en él.',
      confirmLabel: 'Escribe {{ alias }} para confirmar',
      action: 'Archivar definitivamente',
      archived: 'Este grupo se archivó.',
      errors: {
        nothingToArchive: 'No hay nada que archivar: este grupo ya está archivado o programado para eliminarse.',
        forbidden: 'No tienes permiso para archivar este grupo.',
        lastSuperAdmin: 'Esta es la única cuenta de superadmin. Asciende a otra persona antes de archivar este grupo.',
        generic: 'No se pudo archivar este grupo. Inténtalo de nuevo.',
      },
    },
    // Disable. Deliberately light — it is a switch, and dressing it up like
    // the two below trains people to type confirmations without reading.
    disable: 'Desactivar',
    disablePrompts: {
      description: 'Desactivar oculta este grupo a todo el mundo. Mientras esté desactivado, sus seguidores no pueden publicar en él ni encontrarlo.',
      descriptionDisabled: 'Este grupo está desactivado. No aparece en ningún lugar y nadie puede publicar en él.',
      reversible: 'Se puede deshacer en cualquier momento, y no se elimina nada. Para quitar un perfil definitivamente, archívalo o elimínalo.',
      action: 'Desactivar',
      actionEnable: 'Activar',
      disabled: 'Este grupo se desactivó.',
      enabled: 'Este grupo se activó.',
      errors: {
        forbidden: 'No tienes permiso para cambiar esto.',
        lastSuperAdmin: 'Esta es la única cuenta de superadmin y no se puede desactivar.',
        generic: 'No se pudo cambiar. Inténtalo de nuevo.',
      },
    },
    deletePrompts: {
      counts: {
        intro: 'En este grupo ahora mismo:',
        posts: '{{ count }} publicación',
        posts_other: '{{ count }} publicaciones',
        replies: '{{ count }} respuesta',
        replies_other: '{{ count }} respuestas',
        followers: '{{ count }} seguidor',
        followers_other: '{{ count }} seguidores',
        admins: '{{ count }} admin',
        admins_other: '{{ count }} admins',
        memberSince: 'Creado el {{ date }}.',
      },
      description: 'Eliminar quita este grupo y todo lo que contiene: publicaciones, fotos, respuestas y la lista de seguidores. El contenido que aportaron sus seguidores se va con él.',
      reversible: 'No es inmediato. El grupo se oculta enseguida y se borra definitivamente después de {{ count }} días. Hasta entonces, cualquier admin puede restaurarlo desde esta página.',
      byAdministrators: 'Los administradores del servidor eliminaron este grupo. Sus admins no pueden restaurarlo, pero pueden apelar la decisión.',
      revoked: 'Sus seguidores pierden el acceso de inmediato, y el grupo desaparece de sus perfiles y feeds.',
      handle: 'El nombre {{ alias }} queda reservado después, para que ningún otro grupo pueda usarlo.',
      scheduled: 'Este grupo está programado para eliminarse y se borrará el {{ date }}.',
      restore: 'Restaurar este grupo',
      restored: 'Este grupo se restauró.',
      errors: {
        restoreFailed: 'No se pudo restaurar este grupo. Es posible que ya se haya borrado definitivamente.',
      },
    },
    // Labels the tab; the card inside it still reads "Delete".
    // What the server's administrators decided about it (row 158).
    decisions: 'Decisiones',
    sections: {
      danger: 'Zona de peligro',
    },
    followRequests: 'Solicitudes de seguimiento',
  },
  confirm: {
    delete: '¿Quieres eliminar el perfil de {{ name }}?',
  },
};
