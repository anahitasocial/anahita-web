export default {
  cTitle: 'Search',
  mTitle: 'Search',
  sort: 'Sort by',
  // What is searched among, in the search's options.
  show: 'Show',
  // How many a search finds, in its bar.
  found_one: '{{ shown }} found',
  found_other: '{{ shown }} found',
  sortOptions: {
    relevant: 'Most relevant',
    recent: 'Most recent',
  },
  filterNodeTypes: {
    all: 'All',
    posts: 'Posts',
    media: 'Media',
    actors: 'Profiles',
    feeds: 'Feeds',
  },
  // A search that failed, and asking again.
  failed: 'Search didn’t work just now.',
  retry: 'Try again',
  boxPlaceholder: 'Search...',
  recent: {
    title: 'Recent searches',
    forget: 'Forget "{{ term }}"',
    clear: 'Clear',
  },
  distance: {
    unavailable: 'This browser cannot say where you are, so this search is not limited by distance.',
    refused: 'Your browser did not share where you are, so this search is not limited by distance. Allow this site to know your location to search nearby.',
  },
  distanceLabel: 'Distance',
  anywhere: 'Anywhere',
  within: 'Within {{ radius }} km',
  km: '{{ radius }} km',
  // The dialog the bar's one button opens: order, choices and distance
  // (roadmap row 164). `open` is what the button says to a screen reader.
  options: {
    title: 'Search options',
    open: 'Search options: {{summary}}',
    more: 'More options',
    cancel: 'Cancel',
    done: 'Done',
  },
  choices: {
    followedFirst: 'Profiles I follow first',
    followedFirstHelp: 'The people, groups and events you follow, and what is posted on them, before everything else',
    recentFirst: 'Newer results first',
    recentFirstHelp: 'Among results that match equally well, the newest first',
  },
  weights: {
    // What the (i) beside the title opens: how Most relevant orders.
    howItWorks: [
      'Results that match your words best come first: a handle or a name exactly, then names that begin with them, then hashtags, then words in posts. However popular a post is, a better match comes before it.',
      'Among results that match equally well, the ones people found useful come first: each like, save, reply, follower and citation counts. Many of them help, but one very popular post does not bury everything else.',
      'Nothing is pushed down for being old. Recent interest counts a little more, fading over about a year by default, so a guide saved this month stands as high as this week\'s news. Citations do not fade.',
      'Who and what you follow, and what is posted on them, get a boost.',
      'Your sliders multiply this server\'s own weights for you: Off ignores a sign, Much more doubles it. They change only what you see.',
    ],
    open: 'Adjust ranking algorithm',
    openHelp: 'How much each sign that something was found useful counts for you',
    title: 'Adjust “Most relevant”',
    help: 'Results that match your words come first. Among them, these decide which come before the others. They change only what you see.',
    names: {
      like: 'Likes',
      save: 'Saves',
      reply: 'Replies',
      follow: 'Followers',
      cite: 'Citations',
      following: 'Who or what I follow',
    },
    steps: {
      off: 'Off',
      less: 'Less',
      asIs: 'As is',
      more: 'More',
      muchMore: 'Much more',
    },
    cancel: 'Cancel',
    reset: 'Reset',
    save: 'Save',
    saved: 'Search adjusted.',
    notSaved: 'Could not adjust search. Try again.',
  },
  nothingFound: 'Nothing matches “{{ term }}”.',
  foundUnder_one: '{{ count }} under {{ tab }}',
  foundUnder_other: '{{ count }} under {{ tab }}',
};
