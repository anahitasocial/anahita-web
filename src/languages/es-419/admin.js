export default {
  cTitle: 'Administración',
  cDescription: 'Reportes, registros e invitaciones.',
  mTitle: 'Administración',
  tabWithCount: '{{title}} ({{count}})',
  waiting_one: '{{count}} elemento pendiente',
  waiting_other: '{{count}} elementos pendientes',
  restricted: {
    cTitle: 'La administración está restringida',
    cDescription: 'Solo para admins.',
  },
  scheduled: {
    title: 'Eliminaciones programadas',
    description: 'Perfiles que se van a eliminar.',
    about: [
      'Todos los perfiles que se van a eliminar, los más próximos primero.',
      'Cada uno se puede restaurar o eliminar para siempre desde su configuración mientras le queden días.',
    ],
    empty: 'No hay eliminaciones programadas.',
    settings: 'Configuración',
    loadError: 'No se pudieron cargar las eliminaciones programadas.',
    kinds: {
      person: 'Persona',
      group: 'Grupo',
      event: 'Evento',
      channel: 'Canal',
    },
  },
};
