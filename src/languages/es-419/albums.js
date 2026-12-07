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
  },
  items: {
    // A photo with no description and no title, as it is called in the list.
    photo: 'Foto',
    empty: 'Todavía no tiene fotos',
    // A post of several photos shows its first, marked with how many.
    more: '{{count}} fotos en esta publicación',
  },
  // The light box's slide show, over the whole album.
  slideshow: {
    play: 'Reproducir presentación',
    pause: 'Pausar presentación',
  },
};
