// An album (roadmap row 66): photos gathered and put in order, shown as
// an image list, with the same words as a collection's where they are the
// same.
export default {
  // How many photos it holds that the viewer may see, beside its date.
  count_one: '{{count}} foto',
  count_other: '{{count}} fotos',
  cTitle: 'Álbumes',
  mTitle: 'Álbumes',
  // Add to album, in a photo's menu.
  add: {
    menu: 'Agregar a un álbum',
    title: 'Agregar a un álbum',
    // The profile whose albums the list is, where the post is on another.
    whose: 'Álbumes de quién',
    new: 'Nuevo álbum',
    newPlaceholder: 'Título',
    newLabel: 'Título del nuevo álbum',
    search: 'Buscar en tus álbumes',
    none: 'Ningún álbum con ese nombre',
    failed: 'No funcionó. Inténtalo de nuevo.',
    full: 'Ese álbum ya tiene 100 fotos',
    tooMany: 'Agregaste mucho en una hora. Inténtalo más tarde.',
  },
  // Arrange, in an album's menu: its photos dragged into order.
  arrange: {
    menu: 'Ordenar',
    title: 'Ordenar',
    explain: 'Arrastra una foto por su asa hasta su lugar. Nada cambia hasta que guardes.',
    handle: 'Mover {{name}}',
    instructions: 'Para tomar una foto, presiona Espacio o Intro. Muévela con las flechas y presiona de nuevo Espacio o Intro para soltarla, o Escape para cancelar.',
    picked: '{{name}} tomada.',
    over: '{{name}} está ahora en el lugar {{place}}.',
    dropped: '{{name}} soltada en el lugar {{place}}.',
    cancelled: '{{name}} volvió a su lugar.',
    saved: 'Orden guardado',
    changed: 'Sus fotos cambiaron mientras tanto. Cierra e inténtalo de nuevo.',
    failed: 'Eso no funcionó. Inténtalo de nuevo.',
  },
  // Pinning an album first in its profile's Albums tab.
  pin: {
    pin: 'Fijar en Álbumes',
    unpin: 'Desfijar de Álbumes',
    pinned: 'Fijado. Ahora aparece primero en Álbumes.',
    unpinned: 'Desfijada.',
    tooMany: 'Ya hay seis fijadas. Desfija una primero.',
    failed: 'Eso no funcionó. Inténtalo de nuevo.',
  },
  // Remove from album, in a post's menu on its page.
  remove: {
    menu: 'Quitar del álbum',
    removed: 'Se quitó del álbum',
    failed: 'No funcionó. Inténtalo de nuevo.',
    // Asked first: how many photos go, and that they are not deleted.
    title: '¿Quitar del álbum?',
    message_one: 'La foto no se elimina. Se queda donde se publicó.',
    message_other: 'Las {{count}} fotos de esta publicación se van con ella. No se eliminan y se quedan donde se publicaron.',
    confirm: 'Quitar',
  },
  // Varias fotos quitadas a la vez, desde el menú del álbum.
  removeMany: {
    menu: 'Quitar fotos',
    title: 'Quitar fotos',
    explain: 'Elige las fotos que quieres quitar del álbum. No se eliminan y siguen donde se publicaron.',
    chosen_one: '{{count}} foto elegida. No se elimina y sigue donde se publicó.',
    chosen_other: '{{count}} fotos elegidas. No se eliminan y siguen donde se publicaron.',
    confirm: 'Quitar',
    removed_one: 'Se quitó {{count}} foto del álbum',
    removed_other: 'Se quitaron {{count}} fotos del álbum',
    failed: 'Algunas no se quitaron. Inténtalo de nuevo.',
  },
  items: {
    // A photo with no description and no title, as it is called in the list.
    photo: 'Foto',
    empty: 'Todavía no tiene fotos',
  },
  // Photos put up into it many at once, from its page: the + in its
  // header, the bar while they go in, and what was done.
  upload: {
    add: 'Agregar fotos',
    explain: 'Arrástralas al orden en que van. No se agrega nada hasta que las subas.',
    remove: 'Quitar {{name}}',
    more: 'Agregar más fotos',
    refused_one: '{{count}} foto no se pudo agregar. Su cuadro dice por qué.',
    refused_other: '{{count}} fotos no se pudieron agregar. Sus cuadros dicen por qué.',
    retry: 'Reintentar',
    state: {
      waiting: 'En espera',
      going: '{{percent}} % enviado',
      done: 'Agregada',
      failed: 'No se agregó',
      tooLarge: 'Demasiado grande',
      unsupported: 'Formato no admitido',
      unreadable: 'No se puede leer',
    },
    progress: 'Agregando fotos: {{done}} de {{total}}',
    done_one: 'Se agregó {{count}} foto',
    done_other: 'Se agregaron {{count}} fotos',
    some_one: '{{count}} foto no se agregó. Inténtalo de nuevo.',
    some_other: '{{count}} fotos no se agregaron. Inténtalo de nuevo.',
    empty: 'Todavía no tiene fotos. Agrega algunas con el + de arriba o suéltalas aquí.',
    emptyMobile: 'Todavía no tiene fotos. Agrega algunas con el + de arriba.',
  },
  // The slide show: an album's pictures alone, over the whole screen.
  slideshow: {
    open: 'Presentación',
    play: 'Reproducir',
    pause: 'Pausar',
    next: 'Foto siguiente',
    previous: 'Foto anterior',
  },
};
