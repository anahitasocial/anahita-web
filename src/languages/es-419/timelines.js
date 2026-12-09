export default {
  count_one: '{{count}} publicación',
  count_other: '{{count}} publicaciones',
  cTitle: 'Cronologías',
  mTitle: 'Cronologías',
  add: {
    menu: 'Agregar a una cronología',
    title: 'Agregar a una cronología',
    whose: 'Cronologías de quién',
    new: 'Nueva cronología',
    newPlaceholder: 'Título',
    newLabel: 'Título de la nueva cronología',
    search: 'Buscar en tus cronologías',
    none: 'Ninguna cronología con ese nombre',
    failed: 'No funcionó. Inténtalo de nuevo.',
    full: 'Esa cronología ya tiene 100 publicaciones',
    tooMany: 'Agregaste mucho en una hora. Inténtalo más tarde.',
    suggested: 'Sugerida',
  },
  // A post in it, from the ⋮ on its card: Edit, its date and caption in
  // one dialog (decision 58), and Reset, back to the post's own date, with
  // no caption.
  item: {
    date: 'Fecha',
    precision: 'Qué tan precisa',
    precisions: {
      year: 'Año',
      month: 'Mes',
      day: 'Día',
      minute: 'Día y hora',
    },
    invalid: 'No es una fecha',
    // What a visitor reads beside it, as a gallery's wall card beside a work.
    caption: 'Cédula',
    placeholder: 'Escribe una cédula',
    help: 'Lo que un visitante lee al lado, como en el muro de una galería. Solo en esta cronología: la publicación no cambia.',
    reset: 'Restablecer',
    resetTitle: '¿Restablecer?',
    resetMessage: 'Vuelve a la fecha en que se publicó, sin cédula. La publicación no cambia.',
    saved: 'Guardado',
    wasReset: 'Restablecido',
    failed: 'No funcionó. Inténtalo de nuevo.',
  },
  pin: {
    pin: 'Fijar en Cronologías',
    unpin: 'Desfijar de Cronologías',
    pinned: 'Fijada. Ahora aparece primero en Cronologías.',
    unpinned: 'Desfijada.',
    tooMany: 'Ya hay seis fijadas. Desfija una primero.',
    failed: 'No funcionó. Inténtalo de nuevo.',
  },
  remove: {
    menu: 'Quitar',
    removed: 'Se quitó de la cronología',
    failed: 'No funcionó. Inténtalo de nuevo.',
    title: '¿Quitar de la cronología?',
    message: 'La publicación no se elimina. Se queda donde se publicó.',
    confirm: 'Quitar',
  },
  draft: {
    chip: 'Borrador',
    explain: 'Solo tú la ves hasta que la publiques.',
    publish: 'Publicar',
    published: 'Publicada',
    failed: 'No funcionó. Inténtalo de nuevo.',
  },
  drafts: {
    title: 'Borradores',
    explain: 'Solo tú los ves hasta que los publiques.',
    make: 'Crear',
  },
  items: {
    empty: 'Todavía no tiene publicaciones',
  },
  // Its order, on its page, turned over by whoever may change it.
  order: {
    oldest: 'Lo más antiguo primero',
    newest: 'Lo más reciente primero',
    toNewest: 'Mostrar lo más reciente primero',
    toOldest: 'Mostrar lo más antiguo primero',
    failed: 'No funcionó. Inténtalo de nuevo.',
  },
  views: {
    beside: 'Lado a lado',
    line: 'Cronología',
  },
};
