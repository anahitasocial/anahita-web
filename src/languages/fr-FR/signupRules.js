// Qui peut s’inscrire (ligne 190) : les règles des admins, domaines
// d’e-mail et adresses, chacun refusé ou envoyé en validation.
export default {
  mTitle: 'Règles d’inscription',
  search: 'Chercher par nom ou par note',
  noneFound: 'Aucune règle ne correspond.',
  remove: 'Arrêter la règle pour {{ value }}',
  cancel: 'Annuler',
  add: 'Ajouter',
  until: 'jusqu’au {{ date }}',
  actions: {
    refuse: 'Refusé',
    approval: 'Envoyé en validation',
  },
  action: {
    label: 'Ce qui se passe',
    help: {
      refuse: 'Les inscriptions sont refusées, sans dire pourquoi.',
      approval: 'Les inscriptions deviennent des demandes auxquelles un administrateur répond, même quand le serveur est ouvert.',
    },
  },
  days: {
    label: 'Pour combien de temps',
    d0: 'Pour de bon',
    d1: 'Un jour',
    d7: 'Une semaine',
    d30: 'Un mois',
    d180: 'Six mois',
    d365: 'Un an',
    d1095: 'Trois ans',
  },
  note: {
    label: 'Note',
    help: 'Pour les autres administrateurs. Personne d’autre ne la voit.',
  },
  domains: {
    tab: 'Domaines d’e-mail',
    cTitle: 'Domaines d’e-mail',
    cDescription: 'Inscriptions par e-mail.',
    about: [
      'Les inscriptions avec une adresse à ces domaines, ou dont le courrier va à leurs serveurs de messagerie.',
      'Un domaine couvre tous les noms qui en dépendent.',
      'Les services d’e-mail jetables, et les domaines qui ne peuvent pas recevoir de courrier, sont refusés en plus.',
    ],
    none: 'Aucun domaine d’e-mail n’a de règle.',
    count: '{{ count }} domaine',
    count_other: '{{ count }} domaines',
    open: 'Ajouter un domaine',
    field: {
      label: 'Domaine d’e-mail',
      help: 'Par exemple example.com. Une adresse e-mail convient : le domaine en est tiré.',
    },
    added: 'La règle pour {{ value }} est enregistrée.',
    removed: 'La règle pour {{ value }} est arrêtée.',
  },
  addresses: {
    tab: 'Adresses',
    cTitle: 'Adresses',
    cDescription: 'Inscriptions par adresse.',
    about: [
      'Les inscriptions depuis ces adresses et plages.',
      'Beaucoup de gens peuvent en partager une, comme un campus ou un réseau mobile : une règle de quelques jours suffit souvent.',
    ],
    none: 'Aucune adresse n’a de règle.',
    count: '{{ count }} règle',
    count_other: '{{ count }} règles',
    open: 'Ajouter une adresse',
    field: {
      label: 'Adresse ou plage',
      help: 'Par exemple 203.0.113.7, ou 203.0.113.0/24 pour une plage.',
    },
    added: 'La règle pour {{ value }} est enregistrée.',
    removed: 'La règle pour {{ value }} est arrêtée.',
  },
  errors: {
    load: 'Les règles n’ont pas pu être lues. Veuillez réessayer.',
    domain_unreadable: 'Ce n’est pas un domaine d’e-mail.',
    address_unreadable: 'Ce n’est pas une adresse ni une plage.',
    range_too_wide: 'Cette plage est trop large : /8 au plus, /16 en IPv6.',
    generic: 'Cela n’a pas fonctionné. Veuillez réessayer.',
  },
};
