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
  // An auto-generated timeline (roadmap row 203), from Add timeline.
  generate: {
    label: 'Auto-generate',
    help: 'From hashtags and locations',
    start: 'Start',
    end: 'End',
    narrow: 'Add a hashtag or a location.',
    times: 'Choose a start and a later end. The start can’t be in the future.',
    counting: 'Counting posts…',
    count_one: '{{count}} post will be gathered.',
    count_other: '{{count}} posts will be gathered.',
    count_zero: 'No posts match yet.',
    tooMany: 'More than 100 posts. Narrow the hashtags, locations or dates.',
    every: {
      label: 'Gather',
      once: 'Once',
      hourly: 'Every hour',
      daily: 'Every day',
    },
    tooFar_one: 'A timeline that keeps gathering ends within {{count}} day.',
    tooFar_other: 'A timeline that keeps gathering ends within {{count}} days.',
    make: 'Generate',
  },
  // A timeline that keeps gathering until its end (roadmap row 206), for
  // whoever may change it.
  recording: {
    chip: 'Recording',
    title: 'Recording',
    hourly: 'It gathers new posts every hour until {{end}}.',
    daily: 'It gathers new posts every day until {{end}}.',
    kept: 'If you stop it, what it gathered stays.',
    stop: 'Stop',
    stopped: 'Recording stopped',
    failed: 'That didn’t work. Try again.',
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
