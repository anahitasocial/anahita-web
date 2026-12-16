// A timeline (roadmap row 66, decisions 27 to 29 and 56 to 57): posts read
// down a line of dates, each with its date as precise as it is known and a
// caption. The same parts as a collection's, read by its namespace
// (utils/collectionKinds), in a timeline's words.
export default {
  // How many posts it holds that the viewer may see, beside its date.
  count_one: '{{count}} post',
  count_other: '{{count}} posts',
  cTitle: 'Timelines',
  mTitle: 'Timelines',
  // Add to timeline, in a post's menu: it goes in at its own date.
  // What followers asked to put in it, for whoever may change it
  // (decision 60).
  waiting: {
    button_one: '{{count}} waiting',
    button_other: '{{count}} waiting',
    title: 'Waiting for approval',
    from: 'From {{name}}',
    decline: 'Decline',
    approve: 'Approve',
    approved: 'Approved, and in the timeline',
    declined: 'Declined',
    failed: 'That didn’t work. Try again.',
  },
  add: {
    menu: 'Add to timeline',
    title: 'Add to timeline',
    // The profile whose timelines the list is, where the post is on another.
    whose: 'Whose timelines',
    new: 'New timeline',
    button: 'Add timeline',
    // The header's red dot, and its dialog (roadmap row 220).
    record: 'Record timeline',
    // On the header's record button, as on a camera.
    rec: 'REC',
    // Under the title of the Add dialog: what it is.
    intro: 'A timeline is a set of posts from you and others, placed along a line of dates.',
    // Above its buttons: a new one is a draft (decision 49).
    draft: 'The timeline stays in draft mode and is only visible to you until you publish it.',
    make: 'Create',
    description: 'Description',
    newPlaceholder: 'Title',
    newLabel: 'Title of the new timeline',
    search: 'Search your timelines',
    none: 'No timeline by that name',
    failed: 'That didn’t work. Try again.',
    full: 'That timeline holds 100 posts already',
    tooMany: 'That’s a lot added in an hour. Try again later.',
    suggested: 'Suggested',
    // A post asked for, on a profile where the viewer only asks
    // (decision 60).
    waiting: 'Waiting for approval',
    asks: 'Each post you add waits for approval.',
    waitingFull: 'That timeline has 100 posts waiting already',
  },
  // A post in it, from the ⋮ on its card: Edit, its date and caption in
  // one dialog (decision 58), and Reset, back to the post's own date, with
  // no caption.
  item: {
    date: 'Date',
    precision: 'How precise',
    precisions: {
      year: 'Year',
      month: 'Month',
      day: 'Day',
      minute: 'Day and time',
    },
    invalid: 'Not a date',
    // What a visitor reads beside it, as a gallery's wall card beside a work.
    caption: 'Caption',
    placeholder: 'Write a caption',
    help: 'What a visitor reads beside it, as on a gallery wall. Only in this timeline: the post doesn’t change.',
    reset: 'Reset',
    resetTitle: 'Reset it?',
    resetMessage: 'Back to the date it was posted, with no caption. The post doesn’t change.',
    saved: 'Saved',
    wasReset: 'Reset',
    failed: 'That didn’t work. Try again.',
  },
  pin: {
    pin: 'Pin to Timelines',
    unpin: 'Unpin from Timelines',
    pinned: 'Pinned. It now comes first in Timelines.',
    unpinned: 'Unpinned.',
    tooMany: 'Six are pinned already. Unpin one first.',
    failed: 'That didn’t work. Try again.',
  },
  remove: {
    menu: 'Remove',
    removed: 'Removed from the timeline',
    failed: 'That didn’t work. Try again.',
    title: 'Remove from the timeline?',
    message: 'The post isn’t deleted. It stays where it was posted.',
    confirm: 'Remove',
  },
  draft: {
    chip: 'Draft',
    explain: 'Only you can see it until you publish it.',
    publish: 'Publish',
    published: 'Published',
    failed: 'That didn’t work. Try again.',
  },
  // A recorded timeline's posts to gather, in Add timeline (roadmap rows
  // 203 and 220).
  generate: {
    // Record timeline's steps (roadmap row 220), under its stepper, and
    // its last step's two ways: Record, from now, or Capture, a time
    // that has passed.
    steps: {
      details: 'Details',
      terms: 'Posts',
      when: 'When',
    },
    capture: 'Capture',
    recordHelp: 'Starts now, and gathers posts as they arrive, for the days you choose.',
    captureHelp: 'Gathers the posts of a time that has passed, once.',
    publishWhenDone: 'Publish when done',
    startNeeded: 'Choose when it starts.',
    termsHelp: 'Posts with any of these hashtags or locations.',
    termsHelpBy: 'Posts with any of these hashtags or locations, written by the people chosen.',
    termsHelpOnlyBy: 'Every post the people chosen wrote.',
    start: 'Start',
    startHelp: 'When it began',
    end: 'End',
    endHelp: 'Now, if left empty',
    days: 'Record for',
    daysCount_one: '{{count}} day',
    daysCount_other: '{{count}} days',
    narrow: 'Add a hashtag, a location or a person.',
    times: 'Choose a start that isn’t in the future, and an end after it.',
    counting: 'Counting posts…',
    count_one: '{{count}} post in that time.',
    count_other: '{{count}} posts in that time.',
    count_zero: 'No posts in that time.',
    tooMany: 'More than 100 posts. Narrow the hashtags, locations or dates.',
    make: 'Record',
  },
  // A recorded timeline's recorder, for whoever may change it (roadmap
  // row 220).
  recorder: {
    record: 'Record',
    change: 'Change what it gathers',
    keeps: 'What is in it stays, and what you took out stays out.',
    stop: 'Stop',
    passed: '{{time}} passed',
    left: '{{time}} left',
    stopped_one: 'Stopped. Record gathers for {{count}} day.',
    stopped_other: 'Stopped. Record gathers for {{count}} days.',
    showLeft: 'Show time left',
    showPassed: 'Show time passed',
    failed: 'That didn’t work. Try again.',
    clock: {
      dh: '{{d}} d {{h}} h',
      hm: '{{h}} h {{m}} min',
      m: '{{m}} min',
    },
  },
  items: {
    empty: 'No posts in it yet',
  },
  // Its order, on its page, turned over by whoever may change it.
  order: {
    label: 'Order',
    oldest: 'Oldest first',
    newest: 'Newest first',
    toNewest: 'Show the newest first',
    toOldest: 'Show the oldest first',
    failed: 'That didn’t work. Try again.',
  },
  // Its two layouts, at the foot of its card: its details and replies
  // beside its posts, or its posts alone down a line of dates.
  views: {
    beside: 'Side by side',
    line: 'Timeline',
  },
};
