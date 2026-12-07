export default {
  cTitle: 'Orte',
  mTitle: 'Orte',
  location: {
    name: 'Name',
    address: 'Adresse',
    city: 'Stadt',
    province: 'Bundesland',
    postalCode: 'Postleitzahl',
    country: 'Land',
  },
  add: {
    // In a profile's and a post's menu.
    menu: 'Ort hinzufügen',
    search: 'Nach einem Ort suchen',
    noneFound: 'Noch kein Ort namens „{{ name }}“.',
    noneNearby: 'Noch keine Orte in der Nähe. Such nach einem oder füge ihn hinzu.',
    create: '„{{ name }}“ hinzufügen',
    cTitle: 'Orte hinzufügen',
    mTitle: 'Orte hinzufügen',
    // At the most places a post may be tied to (Medium.MAX_LOCATIONS).
    full: 'Ein Beitrag kann bis zu {{ count }} Orte haben.',
  },
  confirm: {
    delete: 'Möchtest du diesen Ort löschen?',
  },
  // The lists of the Locations page.
  lists: {
    search: 'Orte suchen',
    noneFound: 'Keine passenden Orte.',
    noneNearby: 'Noch keine Orte in deiner Nähe.',
    asking: 'Dein Standort wird ermittelt …',
    denied: 'Erlaube deinem Browser, deinen Standort zu teilen, um Orte in deiner Nähe zu sehen.',
    tryAgain: 'Noch einmal versuchen',
  },
  point: {
    label: 'Wo der Ort liegt',
    hint: 'Tippe auf die Karte, um die Stecknadel zu setzen, und ziehe sie, um sie zu verschieben.',
    useMine: 'Meinen Standort verwenden',
    denied: 'Dein Browser hat deinen Standort nicht geteilt.',
    needed: 'Setze die Stecknadel oder gib eine Adresse an, um sie zu finden.',
  },
};
