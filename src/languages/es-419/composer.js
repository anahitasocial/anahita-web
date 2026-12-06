// The composer: the one box a post is written in, and the extended composer
// for writing at length.
export default {
  newPost: 'Nueva publicación',
  thread: {
    add: 'Agregar al hilo',
    placeholder: 'Sigue escribiendo…',
    part: 'Nota {{number}} del hilo',
    // Where a note is in its thread, under its writer's name.
    position: '{{number}}/{{count}}',
    positionLabel: 'Nota {{number}} de {{count}}',
    remove: 'Quitar del hilo',
    count: '{{ count }} / {{ max }}',
    split: 'Dividir en un hilo',
    splitDone: 'Dividido en {{ count }} notas.',
    undo: 'Deshacer',
    tooLong: 'Más largo de lo que caben en diez notas: un artículo lo toma entero.',
  },
  close: 'Cerrar',
  // Opens the extended composer from the short box: an article or a topic.
  longContent: 'Publicación larga',
  // What can be added to a post: the words beside each icon where there is
  // room, and the icon's name where it stands alone, on a mobile.
  photo: 'Foto',
  gif: 'GIF',
  addGif: 'Añadir un GIF',
  video: 'Video',
  addVideo: 'Añadir un video',
  audio: 'Audio',
  addAudio: 'Añadir un audio',
  // Recording a sound in the page (the user, 2026-11-08).
  record: 'Grabar',
  recordTip: 'Grabar un audio',
  recording: 'Grabando',
  recordDone: 'Listo',
  micAsking: 'Permite el micrófono para grabar.',
  micRefused: 'No se permitió el micrófono. Puedes permitirlo en la configuración del navegador.',
  listenBack: 'Escuchar antes de publicar',
  // Taking the sound picked out again.
  removeAudio: 'Quitar el audio',
  // The extended composer's heading, and the button where a profile takes
  // only long writing.
  // Said under the box where a profile takes pictures and videos but not
  // words alone.
  needsPicture: 'Añade una foto o un video para publicar aquí.',
  // Under the title and the text of an article or a topic, when posting
  // without them.
  titleNeeded: 'Hace falta un título.',
  bodyNeeded: 'Escribe algo primero.',
  // An article's cover, chosen in the extended composer.
  removeCover: 'Quitar la portada',
  // After why the server would not take it.
  coverRefused: 'El artículo se publica sin ella; puedes añadir una portada en el artículo.',
  // The extended composer's tabs.
  // The extended composer's text, and the buttons above it.
  tooLong: 'Como máximo {{count}} caracteres.',
  editor: {
    bold: 'Negrita',
    italic: 'Cursiva',
    heading: 'Encabezado',
    bullets: 'Lista con viñetas',
    numbers: 'Lista numerada',
    quote: 'Cita',
    code: 'Código',
    link: 'Enlace',
    linkAddress: 'Dirección',
    unlink: 'Quitar el enlace',
    apply: 'Aplicar',
    resize: 'Arrastra para cambiar la altura',
    removeEmbed: 'Quitar',
    showAsLink: 'Mostrar como enlace',
    media: 'Fotos y videos',
  },
  // The library of one's own photos and videos, in the editor.
  library: {
    title: 'Tus archivos multimedia',
    // Beside a post put up from the article editor, in its author's own
    // list of photos or videos: nobody else sees it there.
    only: 'Solo en tus archivos multimedia',
    photos: 'Fotos',
    videos: 'Videos',
    upload: 'Subir',
    uploadNote: 'Lo que subas aquí queda en tu biblioteca y solo en este texto: no en tu feed ni en tu perfil.',
    insert: 'Insertar',
    chooseVideo: 'GIF o video',
    preparing: 'Preparando tu video. Se insertará en cuanto esté listo.',
    none: {
      photos: 'Todavía no hay fotos.',
      videos: 'Todavía no hay videos.',
    },
    untitled: {
      photos: 'Foto',
      videos: 'Video',
    },
  },
  // What a post's fields are called, the same in every form: a title; the
  // content of writing; the description of a photo or a video, as
  // WordPress says.
  fields: {
    title: 'Título',
    content: 'Contenido',
    description: 'Descripción',
  },
  // Drafts: articles and topics still being written, kept on the server.
  drafts: {
    title: 'Borradores',
    save: 'Guardar borrador',
    saved: 'Borrador guardado. Solo tú puedes verlo.',
    notSaved: 'No se pudo guardar el borrador.',
    none: 'Todavía no hay borradores aquí.',
    new: 'Empezar uno nuevo',
    remove: 'Eliminar borrador',
    untitled: 'Sin título',
  },
  kinds: {
    article: 'Artículo',
    topic: 'Tema',
  },
  // A video handed over without a title, in the list of those being
  // prepared.
  untitledVideo: 'Video',
  untitledAudio: 'Audio',
  // Hashtags offered while writing (roadmap row 78).
  // Profiles offered as a handle is typed after an @ (row 198).
  profiles: {
    label: 'Perfiles',
  },
  hashtags: {
    label: 'Hashtags',
    suggested: 'Hashtags sugeridos',
    writeMore: 'Aparecen a medida que escribes.',
    none: 'Ninguno en uso coincide todavía con lo que escribiste.',
    full: 'Solo cuentan los primeros {{ count }} hashtags.',
    // `short` is the count as a few characters: 1.2K.
    uses_one: '{{ short }} publicación',
    uses_other: '{{ short }} publicaciones',
    followed: 'Lo sigues',
  },
  locations: {
    add: 'Agregar lugar',
    nearMe: 'Cerca de mí',
    photoSuggest: 'Esta foto tiene una ubicación. ¿Sugerir lugares cerca?',
    nearPhoto: 'Cerca de la foto',
    hint: 'Escribe un nombre o toca Cerca de mí.',
    addNew: 'Agregar “{{name}}” como lugar nuevo',
    addTitle: 'Agregar lugar',
    goesOut: 'Se envía con la publicación a otros servidores del fediverso.',
  },
  // The short composer's two steps (roadmap row 114): Next, from the post
  // itself to the choices that go with it, each a row; back returns.
  // One video at a time: said by the Video button while one is sent.
  videoOnItsWay: 'Hay un video en camino: podrás agregar otro cuando se publique.',
  audioOnItsWay: 'Hay un audio en camino: podrás agregar otro cuando se publique.',
  next: 'Siguiente',
  details: {
    back: 'Atrás',
    audience: 'Quién puede verla',
    language: 'Idioma',
    replies: 'Quién puede responder',
    location: 'Lugar',
  },
};
