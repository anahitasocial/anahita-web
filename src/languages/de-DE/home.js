export default {
  cTitle: 'Startseite',
  mTitle: 'Startseite',
  // The home page of somebody who is not signed in.
  guest: {
    signIn: 'Anmelden',
    join: 'Beitreten',
    people: '{{ formatted }} Person',
    people_other: '{{ formatted }} Personen',
    posts: '{{ formatted }} Beitrag',
    posts_other: '{{ formatted }} Beiträge',
    federated: 'Teil des Fediverse',
    bluesky: 'Mit Bluesky verbunden',
    reasons: {
      follow: {
        title: 'Personen, Gruppen und Veranstaltungen',
        body: 'Folge den Personen, Gruppen und Veranstaltungen, die dir wichtig sind, und lies an einem Ort, was sie veröffentlichen.',
      },
      feeds: {
        title: 'Feeds, die du selbst gestaltest',
        body: 'Stell dir eigene Feeds aus Hashtags, Orten und Profilen deiner Wahl zusammen. Nichts wird hinter deinem Rücken sortiert: Das Neueste kommt zuerst.',
      },
      yours: {
        title: 'Was du veröffentlichst, bleibt deins',
        body: 'Du entscheidest bei jedem Beitrag, wer ihn sieht, und du kannst jederzeit eine Kopie von allem mitnehmen, was du erstellt hast.',
      },
      // On an installation that takes part in other networks: which.
      networks: {
        both: {
          title: 'Auf föderierten Servern',
          body: 'Folge Leuten im Fediverse und auf Bluesky, und lass dir von ihnen folgen und antworten, ohne diesen Server zu verlassen. Er spricht beide Protokolle: ActivityPub, das des Fediverse, und das AT Protocol, das von Bluesky.',
        },
        activitypub: {
          title: 'Teil des Fediverse',
          body: 'Folge Leuten auf den ActivityPub-Servern des Fediverse, und lass dir von ihnen folgen und antworten, ohne diesen Server zu verlassen. Er spricht ihr Protokoll, ActivityPub.',
        },
        atproto: {
          title: 'Mit Bluesky verbunden',
          body: 'Folge Leuten auf Bluesky und antworte ihnen mit deinem eigenen Bluesky-Konto, ohne diesen Server zu verlassen. Er spricht das Protokoll von Bluesky, das AT Protocol.',
        },
      },
    },
    numbers: {
      title: 'Dieser Server in Zahlen',
      people_one: '{{ formatted }} Person hier',
      people_other: '{{ formatted }} Personen hier',
      groups_one: '{{ formatted }} Gruppe hier',
      groups_other: '{{ formatted }} Gruppen hier',
      events_one: '{{ formatted }} anstehende Veranstaltung hier',
      events_other: '{{ formatted }} anstehende Veranstaltungen hier',
      active_one: '{{ formatted }} diesen Monat aktiv',
      active_other: '{{ formatted }} diesen Monat aktiv',
      kept_one: '{{ formatted }} gespeicherter Eintrag',
      kept_other: '{{ formatted }} gespeicherte Einträge',
      elsewhere_one: '{{ formatted }} auf einem anderen Server',
      elsewhere_other: '{{ formatted }} auf anderen Servern',
      pair: '{{ here }}, {{ elsewhere }}',
    },
    lookAround: 'Schau dich um',
    places: {
      explore: 'Entdecken',
      about: 'Über diesen Server',
      support: 'Support',
      terms: 'Bedingungen',
      privacy: 'Datenschutz',
    },
    runsOn: 'Dieser Server läuft mit',
    runsOnAfter: ', freier Software für Gemeinschaften.',
  },
  // Shown in place of every page to somebody who is not signed in, on an
  // installation that is members-only (SITE_READ_ACCESS=registered).
  membersOnly: {
    cTitle: 'Dieser Server ist für seine Mitglieder',
    cDescription: 'Melde dich an, um ihn zu lesen. Wer nicht angemeldet ist, sieht hier nichts.',
    signIn: 'Anmelden',
  },
  // For somebody who is not signed in, on an installation that shows
  // visitors only the start of what is public (SITE_READ_ACCESS=preview).
  preview: {
    cTitle: 'Du siehst eine Vorschau',
    cDescription: 'Melde dich an, um ganze Beiträge, Antworten und alles nach der ersten Seite zu lesen.',
    signIn: 'Anmelden',
    readMore: 'Anmelden, um mehr zu lesen',
    comments: 'Anmelden, um die Antworten zu lesen',
    followers: 'Anmelden, um zu sehen, wer wem folgt',
  },
};
