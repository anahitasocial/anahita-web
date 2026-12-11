export default {
  cTitle: 'Buscar',
  mTitle: 'Buscar',
  sort: 'Ordenar por',
  // What is searched among, in the search's options.
  show: 'Mostrar',
  // How many a search finds, in its bar.
  found_one: '{{ shown }} resultado',
  found_other: '{{ shown }} resultados',
  sortOptions: {
    relevant: 'Más relevantes',
    recent: 'Más recientes',
  },
  filterNodeTypes: {
    all: 'Todo',
    posts: 'Publicaciones',
    media: 'Multimedia',
    actors: 'Perfiles',
    feeds: 'Feeds',
  },
  failed: 'La búsqueda no funcionó en este momento.',
  retry: 'Intentar de nuevo',
  boxPlaceholder: 'Buscar...',
  recent: {
    title: 'Búsquedas recientes',
    forget: 'Olvidar «{{ term }}»',
    clear: 'Borrar',
  },
  distance: {
    unavailable: 'Este navegador no puede decir dónde estás, así que esta búsqueda no se limita por distancia.',
    refused: 'Tu navegador no compartió dónde estás, así que esta búsqueda no se limita por distancia. Permite que este sitio conozca tu ubicación para buscar cerca.',
  },
  distanceLabel: 'Distancia',
  anywhere: 'En cualquier lugar',
  within: 'A menos de {{ radius }} km',
  km: '{{ radius }} km',
  // The dialog the bar's one button opens: order, choices and distance
  // (roadmap row 164). `open` is what the button says to a screen reader.
  options: {
    title: 'Opciones de búsqueda',
    open: 'Opciones de búsqueda: {{summary}}',
    more: 'Más opciones',
    cancel: 'Cancelar',
    done: 'Listo',
  },
  choices: {
    followedFirst: 'Primero los perfiles que sigo',
    followedFirstHelp: 'Las personas, los grupos y los eventos que sigues, y lo que se publica en ellos, antes que todo lo demás',
    recentFirst: 'Primero los resultados más nuevos',
    recentFirstHelp: 'Entre los resultados que coinciden igual de bien, primero los más nuevos',
  },
  weights: {
    // What the (i) beside the title opens: how Most relevant orders.
    howItWorks: [
      'Primero van los resultados que mejor coinciden con tus palabras: un identificador o un nombre exacto, luego los nombres que empiezan por ellas, luego los hashtags y luego las palabras de las publicaciones. Por muy popular que sea una publicación, una coincidencia mejor va antes.',
      'Entre los resultados que coinciden igual de bien, primero van los que a la gente le resultaron útiles: cuentan cada Me gusta, cada guardado, cada respuesta, cada seguidor y cada cita. Muchos ayudan, pero una sola publicación muy popular no entierra todo lo demás.',
      'Nada baja por ser antiguo. El interés reciente cuenta un poco más y se desvanece en aproximadamente un año de forma predeterminada, así que una guía guardada este mes queda tan alta como las noticias de esta semana. Las citas no se desvanecen.',
      'Quién y qué sigues, y lo que se publica en ello, reciben un impulso.',
      'Tus controles multiplican para ti los pesos propios de este servidor: «No» ignora una señal, «Mucho más» la duplica. Solo cambian lo que ves tú.',
    ],
    open: 'Ajustar el algoritmo de clasificación',
    openHelp: 'Cuánto cuenta para ti cada señal de que algo resultó útil',
    title: 'Ajustar «Más relevantes»',
    help: 'Primero van los resultados que coinciden con tus palabras. Entre ellos, esto decide cuáles van antes que otros. Solo cambia lo que ves tú.',
    names: {
      like: 'Me gusta',
      save: 'Guardados',
      reply: 'Respuestas',
      follow: 'Seguidores',
      cite: 'Citas',
      following: 'Quién o qué sigo',
    },
    steps: {
      off: 'No',
      less: 'Menos',
      asIs: 'Igual',
      more: 'Más',
      muchMore: 'Mucho más',
    },
    cancel: 'Cancelar',
    reset: 'Restablecer',
    save: 'Guardar',
    saved: 'Búsqueda ajustada.',
    notSaved: 'No se pudo ajustar la búsqueda. Inténtalo de nuevo.',
  },
  nothingFound: 'Nada coincide con «{{ term }}».',
  foundUnder_one: '{{ count }} en {{ tab }}',
  foundUnder_other: '{{ count }} en {{ tab }}',
};
