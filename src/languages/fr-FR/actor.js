export default {
  scheduledDeletion_one: 'Suppression prévue · {{count}} jour restant',
  scheduledDeletion_other: 'Suppression prévue · {{count}} jours restants',
  about: 'À propos',
  name: 'Nom',
  alias: 'Alias',
  website: 'Site web',
  // The About card's handle on the fediverse, copied when pressed.
  fediverse: {
    title: 'Fédivers',
    copy: 'Copier',
    copied: 'Copié',
  },
  // When a profile joined, or was made: "Joined" over "October 2026".
  since: {
    joined: 'Inscrit·e',
    created: 'Créé',
  },
  body: 'Description',
  unknown: 'Inconnu',
  // Un profil que l'on ne peut pas voir, mais auquel on peut demander.
  limited: {
    private: 'Ce profil est privé. Ses abonnés peuvent le voir.',
    request: 'Demander à suivre',
    requested: 'Demande envoyée',
    withdraw: 'Retirer',
    failed: 'Cette action n\'a pas pu être effectuée.',
  },
  featured: {
    feature: 'Mettre en avant',
    unfeature: 'Ne plus mettre en avant',
    errors: {
      generic: 'Impossible de modifier la mise en avant de ce profil. Veuillez réessayer.',
      conflict: 'Un profil désactivé ou archivé ne peut pas être mis en avant.',
    },
  },
  delete: {
    prompts: {
      challenge: 'Tapez {{ alias }} pour confirmer',
      inProgress: 'Suppression…',
    },
    errors: {
      generic: 'Impossible de supprimer ce profil. Veuillez réessayer.',
      forbidden: 'Vous n\'avez pas la permission de supprimer ce profil.',
      lastSuperAdmin: 'Il s\'agit du seul super administrateur. Promouvez quelqu\'un d\'autre, ou changez ce compte en administrateur, avant de le supprimer.',
    },
  },
  access: {
    title: 'Accès',
    cDescription: 'Qui peut voir ce profil.',
    descriptions: {
      public: 'Tout le monde, connecté ou non.',
      registered: 'Toute personne ayant un compte ici.',
      followers: 'Les personnes abonnées à ce profil.',
      leaders: 'Les personnes suivies par ce profil.',
      mutuals: 'Les personnes abonnées à ce profil et suivies en retour.',
      admins: 'Les admins de ce profil.',
      myself: 'Personne d’autre.',
    },
    labels: {
      whoCanSee: 'Qui peut voir ce profil ?',
      othersCanRequestToFollow: "Les autres peuvent demander à s'abonner",
      whoCanAddFollowers: 'Qui peut ajouter des abonnés ?',
    },
    alerts: {
      success: "L'accès a été mis à jour",
      error: "L'accès n'a pas pu être mis à jour.",
    },
  },
  permissions: {
    title: 'Autorisations',
    cDescription: 'Qui peut faire quoi ici.',
    about: [
      'Qui peut publier, répondre et aimer ici.',
      'Tant qu\'elles ne sont pas enregistrées, les réglages par défaut de ce serveur s\'appliquent.',
    ],
    empty: "Il n'y a aucune autorisation à régler ici.",
    restoreDefaults: 'Rétablir les valeurs par défaut',
    choices: {
      person: {
        registered: 'Personnes connectées',
        followers: 'Abonnés',
        leaders: 'Abonnements',
        mutuals: 'Relations mutuelles',
        admins: 'Moi uniquement',
      },
      group: {
        registered: 'Personnes connectées',
        followers: 'Abonnés',
        admins: 'Admins',
      },
    },
    // Words of a row's own, for a choice the shared words say wrongly
    // there: nobody may mention or tag you (roadmap row 103).
    entities: {
      mention: {
        choices: { admins: 'Personne' },
        descriptions: { admins: 'Personne d’autre que vous.' },
      },
      // Who may add to a profile's collections and timelines
      // (anahita-services decision 60): a follower's post approved first.
      collection: {
        choices: { approve: 'Abonnés, après approbation' },
        descriptions: { approve: 'La publication d’un abonné entre une fois approuvée.' },
      },
      timeline: {
        choices: { approve: 'Abonnés, après approbation' },
        descriptions: { approve: 'La publication d’un abonné entre une fois approuvée.' },
      },
      tag: {
        choices: {
          registered: 'Toute personne connectée',
          approve: 'Approuver chaque fois',
          admins: 'Personne',
        },
        descriptions: {
          registered: 'Toute personne ayant un compte ici. Vous êtes identifié aussitôt.',
          approve: 'On vous le demande chaque fois. Personne ne voit l’identification avant que vous l’acceptiez.',
          admins: 'Personne d’autre que vous.',
        },
      },
    },
    descriptions: {
      person: {
        registered: 'Toute personne connectée',
        followers: 'Les personnes qui vous suivent',
        leaders: 'Les personnes que vous suivez',
        mutuals: 'Vous vous suivez mutuellement',
        admins: 'Personne d’autre',
      },
      group: {
        registered: 'Toute personne connectée',
        followers: 'Les personnes qui suivent {{ name }}',
        admins: 'Les admins de {{ name }}',
      },
    },
    commentLocked: {
      followers: 'Abonnés — ce profil n’est visible que par ses abonnés.',
      readers: 'Toute personne pouvant voir ce profil, selon le réglage Accès.',
    },
  },
  // A profile's verified domain (anahita-services roadmap row 63): its
  // settings card, the mark beside a name, and the About card.
  domain: {
    title: 'Domaine',
    intro: 'Prouvez que ce profil détient le domaine d’un site web, et une marque s’affiche à côté de son nom.',
    add: 'Ajouter un domaine',
    addTitle: 'Ajouter un domaine',
    label: 'Domaine',
    help: 'Le domaine d’un site web, ou un nom sous celui-ci.',
    next: 'Suivant',
    record: 'Ajoutez cet enregistrement TXT là où le DNS du domaine est géré, puis vérifiez. Un nouvel enregistrement peut mettre quelques minutes à être vu.',
    name: 'Nom',
    value: 'Valeur',
    check: 'Vérifier',
    change: 'Changer',
    remove: 'Retirer',
    removeTitle: 'Retirer le domaine ?',
    removeText: 'La marque disparaît. Pour l’ajouter de nouveau, il faudra un nouvel enregistrement.',
    removed: 'Le domaine est retiré.',
    found: 'Trouvé. La marque s’affiche à côté du nom.',
    notFound: 'Pas encore trouvé.',
    states: {
      proving: 'En attente de son enregistrement',
      verified: 'Vérifié',
      fromFeed: 'Vérifié par le site de son flux',
      failing: 'Son enregistrement a disparu {{when}}. La marque reste une semaine.',
      lapsed: 'Son enregistrement manque depuis une semaine. La marque est retirée jusqu’à son retour.',
    },
    mark: 'Vérifié : {{domain}}',
    about: 'Domaine vérifié',
    fediverse: 'Quand ce profil est sur le fédivers, les autres serveurs affichent le domaine comme un lien, et le cochent dès que la page d’accueil du site renvoie vers lui avec ceci :',
    link: 'Lien',
    errors: {
      not_a_domain: 'Ce n’est pas un domaine.',
      domain_taken: 'Un autre profil a déjà prouvé ce domaine.',
      has_feed: 'Le domaine d’une chaîne est celui de son flux.',
      tooMany: 'Trop de vérifications. Réessayez plus tard.',
      generic: 'Cela n’a pas fonctionné. Réessayez.',
    },
  },
  tabs: 'Onglets du profil',
  addAdmins: 'Ajouter des admins',
};
