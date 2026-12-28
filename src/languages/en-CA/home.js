export default {
  cTitle: 'Home',
  mTitle: 'Home',
  // The home page of somebody who is not signed in.
  guest: {
    signIn: 'Sign in',
    join: 'Join',
    people: '{{ formatted }} person',
    people_other: '{{ formatted }} people',
    posts: '{{ formatted }} post',
    posts_other: '{{ formatted }} posts',
    federated: 'Part of the fediverse',
    bluesky: 'Connected to Bluesky',
    reasons: {
      follow: {
        title: 'People, groups and events',
        body: 'Follow the people, groups and events that matter to you, and read what they post in one place.',
      },
      feeds: {
        title: 'Feeds you shape yourself',
        body: 'Build your own feeds from hashtags, locations and the profiles you choose. Nothing is ranked behind your back: the newest comes first.',
      },
      yours: {
        title: 'What you post stays yours',
        body: 'You choose who sees each post, and you can take a copy of everything you have made whenever you like.',
      },
      // On an installation that takes part in other networks: which.
      networks: {
        both: {
          title: 'On federated servers',
          body: 'Follow people on the fediverse and Bluesky, and be followed and answered by them, without leaving this server. It speaks both protocols: ActivityPub, the fediverse’s, and the AT Protocol, Bluesky’s.',
        },
        activitypub: {
          title: 'Part of the fediverse',
          body: 'Follow people on the fediverse’s ActivityPub servers, and be followed and answered by them, without leaving this server. It speaks their protocol, ActivityPub.',
        },
        atproto: {
          title: 'Connected to Bluesky',
          body: 'Follow people on Bluesky, and answer them as your own Bluesky account, without leaving this server. It speaks Bluesky’s protocol, the AT Protocol.',
        },
      },
    },
    numbers: {
      title: 'This server in numbers',
      people_one: '{{ formatted }} person here',
      people_other: '{{ formatted }} people here',
      groups_one: '{{ formatted }} group here',
      groups_other: '{{ formatted }} groups here',
      events_one: '{{ formatted }} event coming up here',
      events_other: '{{ formatted }} events coming up here',
      active_one: '{{ formatted }} active this month',
      active_other: '{{ formatted }} active this month',
      kept_one: '{{ formatted }} thing kept',
      kept_other: '{{ formatted }} things kept',
      elsewhere_one: '{{ formatted }} from another server',
      elsewhere_other: '{{ formatted }} from other servers',
      pair: '{{ here }}, {{ elsewhere }}',
    },
    lookAround: 'Have a look around',
    places: {
      explore: 'Explore',
      about: 'About this server',
      support: 'Support',
      terms: 'Terms',
      privacy: 'Privacy',
    },
    runsOn: 'This server runs on',
    runsOnAfter: ', open source software for communities.',
  },
  // Shown in place of every page to somebody who is not signed in, on an
  // installation that is members-only (SITE_READ_ACCESS=registered).
  membersOnly: {
    cTitle: 'This server is for its members',
    cDescription: 'Sign in to read it. Nothing here is shown to people who are not signed in.',
    signIn: 'Sign in',
  },
  // For somebody who is not signed in, on an installation that shows
  // visitors only the start of what is public (SITE_READ_ACCESS=preview).
  preview: {
    cTitle: 'You are seeing a preview',
    cDescription: 'Sign in to read whole posts, replies and everything past the first page.',
    signIn: 'Sign in',
    readMore: 'Sign in to read more',
    comments: 'Sign in to read the replies',
    followers: 'Sign in to see who follows whom',
  },
};
