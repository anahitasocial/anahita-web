// Quién puede registrarse (fila 190): las reglas de los admins, dominios
// de correo y direcciones, cada uno rechazado o enviado a aprobación.
export default {
  mTitle: 'Reglas de registro',
  search: 'Buscar por nombre o nota',
  noneFound: 'Ninguna regla coincide.',
  remove: 'Detener la regla para {{ value }}',
  cancel: 'Cancelar',
  add: 'Agregar',
  until: 'hasta el {{ date }}',
  actions: {
    refuse: 'Rechazado',
    approval: 'A aprobación',
  },
  action: {
    label: 'Qué pasa',
    help: {
      refuse: 'Los registros se rechazan, sin decir por qué.',
      approval: 'Los registros se vuelven solicitudes que responde un administrador, aunque el servidor esté abierto.',
    },
  },
  days: {
    label: 'Por cuánto tiempo',
    d0: 'Para siempre',
    d1: 'Un día',
    d7: 'Una semana',
    d30: 'Un mes',
    d180: 'Seis meses',
    d365: 'Un año',
    d1095: 'Tres años',
  },
  note: {
    label: 'Nota',
    help: 'Para los demás administradores. Nadie más la ve.',
  },
  domains: {
    tab: 'Dominios de correo',
    cTitle: 'Dominios de correo',
    cDescription: 'Registros por correo.',
    about: [
      'Los registros con una dirección en estos dominios, o cuyo correo va a sus servidores.',
      'Un dominio abarca cada nombre bajo él.',
      'Los servicios de correo desechable, y los dominios que no pueden recibir correo, se rechazan además.',
    ],
    none: 'Ningún dominio de correo tiene una regla.',
    count: '{{ count }} dominio',
    count_other: '{{ count }} dominios',
    open: 'Agregar un dominio',
    field: {
      label: 'Dominio de correo',
      help: 'Por ejemplo example.com. Sirve una dirección de correo: se toma su dominio.',
    },
    added: 'La regla para {{ value }} está guardada.',
    removed: 'La regla para {{ value }} está detenida.',
  },
  addresses: {
    tab: 'Direcciones',
    cTitle: 'Direcciones',
    cDescription: 'Registros por dirección.',
    about: [
      'Los registros desde estas direcciones y rangos.',
      'Muchas personas pueden compartir una, como una escuela o una red móvil: una regla de unos días suele bastar.',
    ],
    none: 'Ninguna dirección tiene una regla.',
    count: '{{ count }} regla',
    count_other: '{{ count }} reglas',
    open: 'Agregar una dirección',
    field: {
      label: 'Dirección o rango',
      help: 'Por ejemplo 203.0.113.7, o 203.0.113.0/24 para un rango.',
    },
    added: 'La regla para {{ value }} está guardada.',
    removed: 'La regla para {{ value }} está detenida.',
  },
  errors: {
    load: 'No se pudieron leer las reglas. Inténtalo de nuevo.',
    domain_unreadable: 'Eso no es un dominio de correo.',
    address_unreadable: 'Eso no es una dirección ni un rango.',
    range_too_wide: 'Ese rango es demasiado amplio: /8 como máximo, /16 en IPv6.',
    generic: 'No funcionó. Inténtalo de nuevo.',
  },
};
