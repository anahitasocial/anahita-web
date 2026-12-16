export default {
  count_one: '{{count}} publicación',
  count_other: '{{count}} publicaciones',
  cTitle: 'Cronologías',
  mTitle: 'Cronologías',
  // What followers asked to put in it, for whoever may change it
  // (decision 60).
  waiting: {
    button_one: '{{count}} en espera',
    button_other: '{{count}} en espera',
    title: 'Esperando aprobación',
    from: 'De {{name}}',
    decline: 'Rechazar',
    approve: 'Aprobar',
    approved: 'Aprobada, y en la cronología',
    declined: 'Rechazada',
    failed: 'No funcionó. Inténtalo de nuevo.',
  },
  add: {
    menu: 'Agregar a una cronología',
    title: 'Agregar a una cronología',
    whose: 'Cronologías de quién',
    new: 'Nueva cronología',
    button: 'Agregar cronología',
    // The header's red dot, and its dialog (roadmap row 220).
    record: 'Grabar cronología',
    // On the header's record button, as on a camera.
    rec: 'REC',
    // Under the title of the Add dialog: what it is.
    intro: 'Una cronología es un conjunto de publicaciones tuyas y de otros, ubicadas a lo largo de fechas.',
    // Above its buttons: a new one is a draft (decision 49).
    draft: 'La cronología queda como borrador y solo tú la ves hasta que la publiques.',
    make: 'Crear',
    description: 'Descripción',
    newPlaceholder: 'Título',
    newLabel: 'Título de la nueva cronología',
    search: 'Buscar en tus cronologías',
    none: 'Ninguna cronología con ese nombre',
    failed: 'No funcionó. Inténtalo de nuevo.',
    full: 'Esa cronología ya tiene 100 publicaciones',
    tooMany: 'Agregaste mucho en una hora. Inténtalo más tarde.',
    suggested: 'Sugerida',
    // A post asked for, on a profile where the viewer only asks
    // (decision 60).
    waiting: 'Esperando aprobación',
    asks: 'Cada publicación que agregues espera aprobación.',
    waitingFull: 'Esa cronología ya tiene 100 publicaciones esperando',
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
  // A recorded timeline (roadmap rows 203 and 220), from Add timeline.
  generate: {
    // Record timeline's steps (roadmap row 220), under its stepper, and
    // its last step's two ways: Record, from now, or Capture, a time
    // that has passed.
    steps: {
      details: 'Detalles',
      terms: 'Publicaciones',
      when: 'Cuándo',
    },
    capture: 'Capturar',
    recordHelp: 'Empieza ahora y reúne publicaciones a medida que llegan, durante los días que elijas.',
    captureHelp: 'Reúne una vez las publicaciones de un período pasado.',
    publishWhenDone: 'Publicar al terminar',
    startNeeded: 'Elige cuándo empieza.',
    termsHelp: 'Publicaciones con alguno de estos hashtags o ubicaciones.',
    termsHelpBy: 'Publicaciones con alguno de estos hashtags o ubicaciones, escritas por las personas elegidas.',
    termsHelpOnlyBy: 'Todas las publicaciones que escribieron las personas elegidas.',
    start: 'Inicio',
    startHelp: 'Cuándo empezó',
    end: 'Fin',
    endHelp: 'Ahora, si está vacío',
    days: 'Grabar durante',
    daysCount_one: '{{count}} día',
    daysCount_other: '{{count}} días',
    narrow: 'Agrega un hashtag, una ubicación o una persona.',
    times: 'Elige un inicio que no esté en el futuro y un fin posterior.',
    counting: 'Contando publicaciones…',
    count_one: '{{count}} publicación en ese período.',
    count_other: '{{count}} publicaciones en ese período.',
    count_zero: 'No hay publicaciones en ese período.',
    tooMany: 'Más de 100 publicaciones. Acota los hashtags, las ubicaciones o las fechas.',
    make: 'Grabar',
  },
  recorder: {
    record: 'Grabar',
    change: 'Cambiar lo que reúne',
    keeps: 'Lo que ya tiene se queda, y lo que quitaste no vuelve.',
    stop: 'Detener',
    passed: '{{time}} transcurrido',
    left: 'quedan {{time}}',
    stopped_one: 'Detenida. Grabar reúne durante {{count}} día.',
    stopped_other: 'Detenida. Grabar reúne durante {{count}} días.',
    showLeft: 'Mostrar el tiempo restante',
    showPassed: 'Mostrar el tiempo transcurrido',
    failed: 'No funcionó. Inténtalo de nuevo.',
    clock: {
      dh: '{{d}} d {{h}} h',
      hm: '{{h}} h {{m}} min',
      m: '{{m}} min',
    },
  },
  items: {
    empty: 'Todavía no tiene publicaciones',
  },
  // Its order, on its page, turned over by whoever may change it.
  order: {
    label: 'Orden',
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
