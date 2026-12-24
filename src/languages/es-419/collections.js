export default {
  // How many posts it holds that the viewer may see, beside its date.
  count_one: '{{count}} publicación',
  count_other: '{{count}} publicaciones',
  cTitle: 'Colecciones',
  mTitle: 'Colecciones',
  // Add to collection, in a post's menu.
  // What followers asked to put in it, for whoever may change it
  // (decision 60).
  waiting: {
    button_one: '{{count}} en espera',
    button_other: '{{count}} en espera',
    title: 'Esperando aprobación',
    from: 'De {{name}}',
    decline: 'Rechazar',
    approve: 'Aprobar',
    approved: 'Aprobada, y en la colección',
    declined: 'Rechazada',
    failed: 'No funcionó. Inténtalo de nuevo.',
  },
  add: {
    menu: 'Agregar a una colección',
    title: 'Agregar a una colección',
    // The profile whose collections the list is, where the post is on another.
    whose: 'Colecciones de quién',
    new: 'Nueva colección',
    button: 'Agregar colección',
    // Under the title of the Add dialog: what it is.
    intro: 'Una colección es un conjunto de publicaciones tuyas y de otros, en el orden que elijas.',
    // Above its buttons: a new one is a draft (decision 49).
    draft: 'La colección queda como borrador y solo tú la ves hasta que la publiques.',
    make: 'Crear',
    description: 'Descripción',
    newPlaceholder: 'Título',
    newLabel: 'Título de la nueva colección',
    search: 'Buscar en tus colecciones',
    none: 'Ninguna colección con ese nombre',
    failed: 'No funcionó. Inténtalo de nuevo.',
    full: 'Esa colección ya tiene 100 publicaciones',
    tooMany: 'Agregaste mucho en una hora. Inténtalo más tarde.',
    // Marked on those likely to suit the post (decision 52).
    suggested: 'Sugerida',
    // A post asked for, on a profile where the viewer only asks
    // (decision 60).
    waiting: 'Esperando aprobación',
    asks: 'Cada publicación que agregues espera aprobación.',
    waitingFull: 'Esa colección ya tiene 100 publicaciones esperando',
  },
  // Arrange, in a collection's menu: its posts dragged into order.
  arrange: {
    menu: 'Ordenar',
    title: 'Ordenar',
    explain: 'Arrastra una publicación por su asa hasta su lugar. Nada cambia hasta que guardes.',
    handle: 'Mover {{name}}',
    instructions: 'Para tomar una publicación, presiona Espacio o Intro. Muévela con las flechas y presiona de nuevo Espacio o Intro para soltarla, o Escape para cancelar.',
    picked: '{{name}} tomada.',
    over: '{{name}} está ahora en el lugar {{place}}.',
    dropped: '{{name}} soltada en el lugar {{place}}.',
    cancelled: '{{name}} volvió a su lugar.',
    saved: 'Orden guardado',
    changed: 'Sus publicaciones cambiaron mientras tanto. Cierra e inténtalo de nuevo.',
    failed: 'Eso no funcionó. Inténtalo de nuevo.',
  },
  // Pinning a collection first in its profile's Collections tab, apart
  // from the profile's one pinned post.
  pin: {
    pin: 'Fijar en Colecciones',
    unpin: 'Desfijar de Colecciones',
    pinned: 'Fijada. Ahora aparece primero en Colecciones.',
    unpinned: 'Desfijada.',
    tooMany: 'Ya hay seis fijadas. Desfija una primero.',
    failed: 'Eso no funcionó. Inténtalo de nuevo.',
  },
  // Remove from collection, in a post's menu on its page.
  remove: {
    menu: 'Quitar',
    removed: 'Se quitó de la colección',
    failed: 'No funcionó. Inténtalo de nuevo.',
    // Asked first: the post is not deleted.
    title: '¿Quitar de la colección?',
    message: 'La publicación no se elimina. Se queda donde se publicó.',
    confirm: 'Quitar',
  },
  // A draft collection's page: the chip beside its time, what a draft
  // is, and Publish (decision 50).
  draft: {
    chip: 'Borrador',
    explain: 'Solo tú la ves hasta que la publiques.',
    publish: 'Publicar',
    published: 'Publicada',
    failed: 'No funcionó. Inténtalo de nuevo.',
  },
  // The Narrow card above a collection's posts (roadmap row 204).
  narrow: {
    title: 'Acotar',
    clear: 'Borrar',
    more: 'Más',
    // Under the dialog's title: where the tags come from.
    about: 'Los lugares, hashtags y personas nombradas en las publicaciones de esta colección.',
    stay_one: '{{shown}} de {{count}} publicación',
    stay_other: '{{shown}} de {{count}} publicaciones',
    none: 'Ninguna publicación los tiene todos',
    locations: 'Lugares',
    hashtags: 'Hashtags',
    mentions: 'Menciones',
  },
  items: {
    empty: 'Todavía no tiene publicaciones',
  },
  // The two ways its page is laid out, at the foot of its card: its
  // details and replies beside its posts, or its posts alone.
  // A collection's two tabs on a mobile: its posts, and what is said
  // about it.
  tabs: {
    label: 'Publicaciones y respuestas',
    posts: 'Publicaciones',
    replies: 'Respuestas',
  },
  views: {
    beside: 'Lado a lado',
    masonry: 'Mosaico',
  },
  // A collection's audio and video, played in turn (roadmap row 245).
  playlist: {
    play: 'Reproducir todo',
    label: 'Lista de reproducción',
    upNext: 'A continuación',
    last: 'Último de la lista',
    shuffle: 'Aleatorio',
    showList: 'Mostrar la lista',
    hideList: 'Ocultar la lista',
    stop: 'Dejar de reproducir',
    // Which is playing, of how many: "12 / 50".
    position: '{{index}} / {{total}}',
  },
};
