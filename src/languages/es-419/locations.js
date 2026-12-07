export default {
  cTitle: 'Lugares',
  mTitle: 'Lugares',
  location: {
    name: 'Nombre',
    address: 'Dirección',
    city: 'Ciudad',
    province: 'Provincia o estado',
    postalCode: 'Código postal',
    country: 'País',
  },
  add: {
    // In a profile's and a post's menu.
    menu: 'Agregar lugar',
    search: 'Buscar un lugar',
    noneFound: 'Todavía no hay ningún lugar llamado «{{ name }}».',
    noneNearby: 'Todavía no hay lugares cerca. Busca uno o agrégalo.',
    create: 'Agregar «{{ name }}»',
    cTitle: 'Agregar lugares',
    mTitle: 'Agregar lugares',
    // At the most places a post may be tied to (Medium.MAX_LOCATIONS).
    full: 'Una publicación puede tener hasta {{ count }} lugares.',
  },
  confirm: {
    delete: '¿Quieres eliminar este lugar?',
  },
  // The lists of the Locations page.
  lists: {
    search: 'Buscar lugares',
    noneFound: 'Ningún lugar coincide.',
    noneNearby: 'Todavía no hay lugares cerca de ti.',
    asking: 'Buscando dónde estás…',
    denied: 'Permite que tu navegador comparta tu ubicación para ver lugares cerca de ti.',
    tryAgain: 'Intentar de nuevo',
  },
  point: {
    label: 'Dónde está el lugar',
    hint: 'Toca el mapa para poner el pin y arrástralo para moverlo.',
    useMine: 'Usar mi ubicación',
    denied: 'Tu navegador no compartió tu ubicación.',
    needed: 'Pon el pin o da una dirección para encontrarlo.',
  },
};
