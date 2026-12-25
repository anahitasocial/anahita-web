export default {
  cTitle: 'Inicio',
  mTitle: 'Inicio',
  // The home page of somebody who is not signed in.
  guest: {
    signIn: 'Iniciar sesión',
    join: 'Unirse',
    people: '{{ formatted }} persona',
    people_other: '{{ formatted }} personas',
    posts: '{{ formatted }} publicación',
    posts_other: '{{ formatted }} publicaciones',
    federated: 'Parte del fediverso',
    bluesky: 'Conectado a Bluesky',
    reasons: {
      follow: {
        title: 'Personas, grupos y eventos',
        body: 'Sigue a las personas, los grupos y los eventos que te importan, y lee lo que publican en un solo lugar.',
      },
      feeds: {
        title: 'Feeds a tu medida',
        body: 'Crea tus propios feeds con hashtags, lugares y los perfiles que elijas. Nada se ordena a tus espaldas: lo más nuevo va primero.',
      },
      yours: {
        title: 'Lo que publicas sigue siendo tuyo',
        body: 'Tú eliges quién ve cada publicación, y puedes llevarte una copia de todo lo que has creado cuando quieras.',
      },
      // On an installation that takes part in other networks: which.
      networks: {
        both: {
          title: 'En servidores federados',
          body: 'Sigue a personas del fediverso y de Bluesky, y deja que te sigan y te respondan, sin salir de este servidor. Habla ambos protocolos: ActivityPub, el del fediverso, y AT Protocol, el de Bluesky.',
        },
        activitypub: {
          title: 'Parte del fediverso',
          body: 'Sigue a personas de los servidores ActivityPub del fediverso, y deja que te sigan y te respondan, sin salir de este servidor. Habla su protocolo, ActivityPub.',
        },
        atproto: {
          title: 'Conectado a Bluesky',
          body: 'Sigue a personas de Bluesky y respóndeles con tu propia cuenta de Bluesky, sin salir de este servidor. Habla el protocolo de Bluesky, AT Protocol.',
        },
      },
    },
    numbers: {
      title: 'Este servidor en números',
      people_one: '{{ formatted }} persona aquí',
      people_other: '{{ formatted }} personas aquí',
      groups_one: '{{ formatted }} grupo aquí',
      groups_other: '{{ formatted }} grupos aquí',
      events_one: '{{ formatted }} evento próximo aquí',
      events_other: '{{ formatted }} eventos próximos aquí',
      active_one: '{{ formatted }} activa este mes',
      active_other: '{{ formatted }} activas este mes',
      kept_one: '{{ formatted }} elemento guardado',
      kept_other: '{{ formatted }} elementos guardados',
      elsewhere_one: '{{ formatted }} en otro servidor',
      elsewhere_other: '{{ formatted }} en otros servidores',
      pair: '{{ here }}, {{ elsewhere }}',
    },
    lookAround: 'Echa un vistazo',
    places: {
      explore: 'Explorar',
      about: 'Acerca de este servidor',
      support: 'Soporte',
      terms: 'Términos',
      privacy: 'Privacidad',
    },
    runsOn: 'Este servidor funciona con',
    runsOnAfter: ', software de código abierto para comunidades.',
  },
  // Shown in place of every page to somebody who is not signed in, on an
  // installation that is members-only (SITE_READ_ACCESS=registered).
  membersOnly: {
    cTitle: 'Este servidor es para sus miembros',
    cDescription: 'Inicia sesión para leerlo. Aquí no se muestra nada a quienes no han iniciado sesión.',
    signIn: 'Iniciar sesión',
  },
  // For somebody who is not signed in, on an installation that shows
  // visitors only the start of what is public (SITE_READ_ACCESS=preview).
  preview: {
    cTitle: 'Estás viendo una vista previa',
    cDescription: 'Inicia sesión para leer las publicaciones completas, las respuestas y todo lo que va después de la primera página.',
    signIn: 'Iniciar sesión',
    readMore: 'Inicia sesión para leer más',
    comments: 'Inicia sesión para leer las respuestas',
    followers: 'Inicia sesión para ver quién sigue a quién',
  },
};
