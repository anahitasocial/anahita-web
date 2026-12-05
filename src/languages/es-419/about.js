// The public About page. Not a setting — see containers/about.
export default {
  cTitle: 'Acerca de',
  mTitle: 'Acerca de',
  cDescription: 'Lo que ejecuta este servidor.',
  unavailable: 'Este servidor no devolvió su documento NodeInfo.',
  readOnly: 'Informado por el servidor. Cámbialo en la configuración del servidor.',
  promises: {
    title: 'Nuestras promesas para ti',
    rules: 'Lee nuestras reglas',
  },
  // Two headings and one set of bare field labels, so a row says
  // "Repository" rather than "Server repository" under a heading
  // that already said Server.
  server: {
    mTitle: 'Servidor',
  },
  client: {
    mTitle: 'Cliente',
  },
  fields: {
    name: 'Nombre',
    version: 'Versión',
    license: 'Licencia',
    repository: 'Repositorio',
  },
  usage: {
    mTitle: 'Uso',
    people: 'Personas',
    activeMonth: 'Activas este mes',
    activeHalfyear: 'Activas en seis meses',
    localPosts: 'Publicaciones',
  },
  registration: {
    mTitle: 'Registro',
    mode: 'Modo',
    open: 'Abierto',
    closed: 'Cerrado',
    approvalRequired: 'Requiere aprobación',
    invitationsAccepted: 'Se aceptan invitaciones',
  },
  contact: {
    mTitle: 'Contacto y aspectos legales',
    supportEmail: 'Correo de soporte',
    supportPhone: 'Teléfono de soporte',
    termsOfService: 'Términos del servicio',
    privacyPolicy: 'Política de privacidad',
  },
};
