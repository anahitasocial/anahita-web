export default {
  // Before the name of the admin who wrote a channel's post, which only
  // the channel's admins see.
  addedBy: 'Agregado por',
  writtenBy: 'Escrito por',
  // What an article or a topic holds, under its opening in a list.
  summary: {
    photos_one: '{{count}} foto',
    photos_other: '{{count}} fotos',
    videos_one: '{{count}} video',
    videos_other: '{{count}} videos',
    citations_one: '{{count}} cita',
    citations_other: '{{count}} citas',
  },
  // What an article shows within itself, and lists at its end.
  // A post's Cited by tab: what cites it here.
  citations: {
    citedBy: 'Citado por',
  },
  // What kind of post one is, where a list holds several kinds (Cited by).
  kinds: {
    note: 'Nota',
    article: 'Artículo',
    topic: 'Tema',
    photo: 'Foto',
    video: 'Video',
    audio: 'Audio',
    collection: 'Colección',
  },
  embed: {
    in: 'en',
    citations: 'Citas',
    opensNewTab: 'Se abre en una pestaña nueva',
    readMore: 'Leer más',
    viewProfile: 'Ver perfil',
  },
  // A video from elsewhere, not kept here: its poster leads to it.
  videoElsewhere: 'Reproducir en {{site}}',
  // Played here once asked for: what the poster says meanwhile.
  elsewhere: {
    play: 'Reproducir',
    getting: 'Obteniendo el video…',
    failed: 'Este video no se puede reproducir aquí.',
  },
  stepper: {
    position: '{{index}} de {{total}}',
    next: 'Publicación siguiente',
    previous: 'Publicación anterior',
    permalink: 'Abrir el enlace permanente',
    home: 'Ir al inicio',
    open: 'Abrir en el visor',
    zoomIn: 'Ampliar a tamaño completo',
    zoomOut: 'Reducir para ajustar',
    fullScreen: 'Pantalla completa',
    exitFullScreen: 'Salir de pantalla completa',
    showDetails: 'Mostrar detalles',
    hideDetails: 'Ocultar detalles',
  },
  confirm: {
    delete: '¿Quieres eliminar esta publicación?',
  },
  // Pinning a post to the profile it is on.
  pin: {
    pin: 'Fijar en el perfil',
    unpin: 'Dejar de fijar',
    label: 'Fijado',
    pinned: 'Fijado. Ahora aparece primero en el perfil.',
    unpinned: 'Ya no está fijado.',
    failed: 'No se pudo hacer.',
  },
  // A post's interactions: who liked, reposted, quoted and replied.
  activity: {
    title: 'Interacciones',
    likes: 'Me gusta {{ count }}',
    reposts: 'Reposts {{ count }}',
    quotes: 'Citas {{ count }}',
    replies: 'Respuestas {{ count }}',
    none: 'Aquí no hay nada que puedas ver.',
    failed: 'No se pudo cargar esta lista.',
    open: 'Abrir',
    signIn: 'Inicia sesión para ver quién fue.',
    private: 'Las personas aquí mantienen su perfil privado.',
  },
  // An avatar or a cover the server would not take.
  // Where a picture's subject is, so every crop keeps it (roadmap row 136).
  focal: {
    title: 'Punto focal',
    help: 'Toca donde está el sujeto. Cada recorte de la imagen lo mantiene a la vista.',
    failed: 'No se pudo guardar el punto focal.',
  },
  reposition: {
    title: 'Reposicionar',
    hint: 'Arrastra para reposicionar',
    failed: 'No se pudo guardar la posición de la foto de portada.',
  },
  image: {
    tooLarge: 'Esta imagen es demasiado grande. El límite es de 10 MB.',
    unsupported: 'Solo se pueden subir imágenes JPEG y PNG.',
    unreadable: 'Este archivo no se pudo leer como imagen.',
    failed: 'No se pudo subir la imagen.',
  },
  // Saving a post to find it again. Private to whoever saved it.
  saved: {
    title: 'Guardado',
    private: 'Solo tú puedes ver lo guardado',
    save: 'Guardar',
    remove: 'Dejar de guardar',
    saved: 'Guardado. Está en Guardado, en el menú.',
    removed: 'Se quitó de guardados.',
    failed: 'No se pudo hacer.',
    empty: 'Todavía no hay nada guardado.',
    loadFailed: 'No se pudieron cargar tus publicaciones guardadas.',
  },
  // The language button in the composer.
  language: {
    label: 'Idioma: {{ name }}',
  },
  // Downloading a photo or a video, where whoever posted it allows it.
  download: {
    allowed: 'Descargas permitidas. Pulsa para que nadie pueda descargar esto.',
    notAllowed: 'Descargas no permitidas. Pulsa para que quienes pueden ver esto lo puedan descargar.',
    allow: 'Permitir la descarga',
    stop: 'No permitir la descarga',
    failed: 'No se pudo cambiar.',
    photo: 'Foto {{number}} de {{count}}',
    default: {
      title: 'Descargas',
      label: 'Permitir descargar las fotos y los videos publicados aquí',
      help: 'Con lo que empieza una foto o un video nuevo. Solo quienes pueden ver una publicación pueden descargarla, cada publicación se puede configurar por separado, y cambiar esto no cambia nada de lo ya publicado. Otros servidores a los que llegan tus publicaciones pueden ofrecer su propia descarga.',
      saved: 'Guardado.',
      notSaved: 'No se pudo guardar.',
    },
  },
};
