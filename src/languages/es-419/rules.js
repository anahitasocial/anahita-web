export default {
  editor: {
    intro: 'Cada persona marca cada regla antes de seguir o responder. Si las cambias, se pedirá de nuevo a todos los que las aceptaron.',
    title: 'Regla',
    body: 'Una línea más (opcional)',
    up: 'Subir',
    down: 'Bajar',
    remove: 'Quitar',
    add: 'Agregar una regla',
    full: 'Como máximo {{max}} reglas',
    suggestions: 'Sugerencias',
    siteRules: 'Las reglas de este servidor también se aplican aquí.',
    siteRulesLink: 'Leerlas',
  },
  // Before joining a group or an event with rules.
  join: {
    title: 'Las reglas de {{name}}',
    intro: 'Marca cada una para aceptarla antes de unirte.',
    introChanged: 'Las reglas cambiaron desde que las aceptaste. Marca cada una de nuevo.',
    introPost: 'Marca cada una para aceptarla antes de publicar.',
    agree: 'Acepto',
  },
  prompts: {
    notAgreed: 'No se pudo registrar tu aceptación. Inténtalo de nuevo.',
    saved: 'Reglas guardadas. Se pedirá de nuevo a todos los que las aceptaron.',
    notSaved: 'No se pudieron guardar las reglas.',
  },
  about: {
    title: 'Reglas',
    // A quiet prompt in the About card of a group or an event that has
    // none, for its administrators alone.
    add: 'Agregar reglas',
    addHelp: {
      group: 'Los seguidores las aceptan primero. Solo los admins ven esto.',
      event: 'Quien responde las acepta primero. Solo los anfitriones ven esto.',
    },
  },
  // A group's or an event's reports against its rules (part 6b).
  reports: {
    intro: 'Los reportes contra tus reglas, los más recientes primero. Nunca se muestra quién los hizo. Actúa sobre una publicación en su propia página: eliminarla cierra su reporte. Los administradores de este servidor también ven cada reporte.',
    none: 'No se ha reportado nada contra tus reglas.',
    loadError: 'No se pudieron cargar los reportes. Inténtalo de nuevo.',
    broke: 'Rompe “{{rule}}”',
    view: 'Ver',
    gone: 'Esto ya no existe.',
  },
};
