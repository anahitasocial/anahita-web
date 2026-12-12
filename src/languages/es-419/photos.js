export default {
  cTitle: 'Fotos',
  mTitle: 'Fotos',
  // The photos card on a profile: its link to the Photos tab.
  seeAll: 'Ver todas',
  composer: {
    namePlaceholder: 'Título de la foto...',
    bodyPlaceholder: 'Escribe una descripción...',
  },
  editor: {
    add: 'Añadir fotos',
    // Where a post may hold a video instead.
    addOrVideo: 'Añadir fotos o video',
    addMore: 'Añadir otra',
    limit: 'Hasta {{max}} fotos por publicación. La primera se muestra primero.',
    first: 'Primera',
    leftOut_one: 'Una publicación admite {{max}} fotos, así que 1 de las que elegiste quedó fuera.',
    leftOut_other: 'Una publicación admite {{max}} fotos, así que {{count}} de las que elegiste quedaron fuera.',
    remove: 'Quitar esta foto',
    earlier: 'Mover antes',
    later: 'Mover después',
    alt: 'ALT',
    describe: 'Describe esta foto',
    described: 'Cambiar la descripción',
    describeTitle: 'Describe esta foto',
    altLabel: 'Texto alternativo',
    askAlt: 'Añadir texto alternativo',
    askAltWhy: 'Se lee en voz alta a las personas que no pueden ver la foto, y se muestra cuando una foto no carga.',
    altWhy: 'Se lee en voz alta a las personas que no pueden ver la foto. No es el pie de foto: di qué hay en la imagen.',
    altHelp: 'Por ejemplo: un banano enano junto a una ventana, al lado de un sillón gris.',
    undescribed_one: '1 foto todavía no tiene texto alternativo.',
    undescribed_other: '{{count}} fotos todavía no tienen texto alternativo.',
    uploading: 'Subiendo',
    failed: 'Esta foto no se subió.',
    notFollowing: 'Ya no sigues a este grupo.',
    forbidden: 'Ya no puedes publicar aquí.',
    retry: 'Reintentar',
    unsupported: 'Solo se pueden subir fotos JPEG y PNG.',
    tooLarge: 'Esta foto es demasiado grande. El límite es de 10 MB.',
    unreadable: 'Este archivo no se pudo leer como foto.',
    stillUploading: 'Las fotos todavía se están subiendo. Inténtalo de nuevo en un momento.',
  },
  // On a photo that has a description, for somebody who can see it.
  alt: {
    show: 'Leer la descripción de esta foto',
    title: 'Texto alternativo',
  },
  // In place of the pictures of a post from another server that are no
  // longer stored here.
  removed: {
    kept: 'Esta publicación tiene una imagen que ya no se guarda aquí.',
    kept_other: 'Esta publicación tiene {{count}} imágenes que ya no se guardan aquí.',
    show: 'Mostrar la imagen',
    show_other: 'Mostrar las imágenes',
    gone: 'La imagen de esta publicación ya no está disponible en {{domain}}.',
    gone_other: 'Las {{count}} imágenes de esta publicación ya no están disponibles en {{domain}}.',
    failed: 'No se pudieron obtener ahora. Inténtalo de nuevo en un momento.',
  },
  // How a post of several photos is shown on its own page.
  views: {
    carousel: 'Carrusel',
    masonry: 'Mosaico',
    grid: 'Cuadrícula',
  },
  // Its photos alone, one at a time, over the whole screen.
  slideshow: {
    open: 'Presentación',
    play: 'Reproducir',
    pause: 'Pausar',
  },
  slides: {
    position: '{{index}} de {{total}}',
    next: 'Foto siguiente',
    previous: 'Foto anterior',
    // A slide on a profile whose post holds more photos.
    album: 'Varias fotos',
  },
  // How a photo was taken (roadmap row 192): the setting that shares it,
  // and the line and dialog under a photo on its own page.
  camera: {
    title: 'Datos de la cámara',
    label: 'Mostrar los datos de la cámara',
    help: 'La cámara, el lente y los ajustes con que se tomaron tus fotos, y cuándo, debajo de cada foto. Nunca dónde se tomaron.',
    kept: 'Otros servidores los reciben con cada publicación que hagas o edites mientras esto esté activado, y conservan lo que recibieron.',
    saved: 'Se guardó la configuración.',
    notSaved: 'No se pudo guardar la configuración.',
    lens: 'Lente',
    focalLength: 'Distancia focal',
    focalLength35: 'Equivalente en 35 mm',
    aperture: 'Apertura',
    shutter: 'Velocidad de obturación',
    iso: 'ISO',
    flash: 'Flash',
    fired: 'Se disparó',
    notFired: 'No se disparó',
    taken: 'Tomada',
    postedOn: 'Publicada el {{ date }}',
    takenOn: 'Tomada el {{ date }}',
  },
  settings: {
    photo: {
      add: '¿Quién puede publicar fotos en este perfil?',
      addcomment: '¿Quién puede responder a las fotos?',
    },
    set: {
      add: '¿Quién puede crear álbumes en este perfil?',
      addcomment: '¿Quién puede responder a los álbumes?',
    },
  },
};
