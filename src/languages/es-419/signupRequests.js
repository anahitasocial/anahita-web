export default {
  cTitle: 'Solicitudes de registro',
  mTitle: 'Solicitudes de registro',
  empty: 'Nadie está esperando.',
  restricted: {
    cTitle: 'Las solicitudes de registro están restringidas',
    cDescription: 'Solo para admins.',
  },
  usernameTakenHint: 'Este nombre de usuario ya fue ocupado, así que la solicitud no se puede aprobar.',
  invited: 'Con invitación',
  fields: {
    note: 'Nota',
  },
  actions: {
    approve: 'Aprobar',
    reject: 'Rechazar',
  },
  form: {
    noteHint: 'Opcional. Queda en tus registros; no se le muestra a la persona.',
  },
  confirmApprove: {
    cTitle: '¿Aprobar esta solicitud?',
    cTitle_other: '¿Aprobar {{ count }} solicitudes?',
    cDescription: 'Crea una cuenta para {{ username }} y envía un correo a {{ email }}.',
    cDescription_other: 'Crea {{ count }} cuentas y envía un correo a cada persona.',
  },
  confirmReject: {
    cTitle: '¿Rechazar esta solicitud?',
    cTitle_other: '¿Rechazar {{ count }} solicitudes?',
    cDescription: 'Rechaza a {{ username }} y le envía un correo.',
    cDescription_other: 'Rechaza {{ count }} solicitudes y envía un correo a cada persona.',
  },
  alerts: {
    approved: '{{ count }} solicitud aprobada',
    approved_other: '{{ count }} solicitudes aprobadas',
    rejected: '{{ count }} solicitud rechazada',
    rejected_other: '{{ count }} solicitudes rechazadas',
    refused: '{{ count }} no se pudo responder: cambió mientras esperaba.',
    refused_other: '{{ count }} no se pudieron responder: cambiaron mientras esperaban.',
  },
  // The queue when many come at once (roadmap row 190).
  waiting: '{{ count }} en espera',
  waiting_other: '{{ count }} en espera',
  selected: '{{ count }} seleccionada',
  selected_other: '{{ count }} seleccionadas',
  selectAll: 'Seleccionar todas',
  filter: {
    network: 'Desde {{ value }}',
    domain: 'En {{ value }}',
  },
  fromNetwork: '{{ network }} · {{ count }} ese día',
  fromNetwork_other: '{{ network }} · {{ count }} ese día',
  queuedBecause: {
    cap: 'Enviada aquí cuando ya se habían creado las cuentas del día.',
    away: 'Enviada aquí porque ningún admin había pasado en una semana.',
    domain: 'Enviada aquí por una regla para su dominio de correo.',
    address: 'Enviada aquí por una regla para su dirección.',
  },
  errors: {
    browse: 'No se pudieron cargar las solicitudes.',
    approve: 'No se pudo aprobar la solicitud.',
    reject: 'No se pudo rechazar la solicitud.',
    // Says what to do instead, because retrying cannot work.
    usernameTaken: 'Alguien ocupó ese nombre de usuario mientras la solicitud esperaba. Recházala y pide otro.',
    alreadyDecided: 'Otra persona de la administración ya respondió esta solicitud.',
    notVerified: 'Todavía no confirmó su dirección de correo electrónico.',
  },
};
