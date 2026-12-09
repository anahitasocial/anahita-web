// A timeline (roadmap row 66, decisions 27 to 29 and 56 to 57): posts read
// down a line of dates, each with its date as precise as it is known and a
// short label. The same parts as a collection's, read by its namespace
// (utils/collectionKinds), in a timeline's words.
export default {
  // How many posts it holds that the viewer may see, beside its date.
  count_one: '{{count}} post',
  count_other: '{{count}} posts',
  cTitle: 'Timelines',
  mTitle: 'Timelines',
  // Add to timeline, in a post's menu: it goes in at its own date.
  add: {
    menu: 'Add to timeline',
    title: 'Add to timeline',
    // The profile whose timelines the list is, where the post is on another.
    whose: 'Whose timelines',
    new: 'New timeline',
    newPlaceholder: 'Title',
    newLabel: 'Title of the new timeline',
    search: 'Search your timelines',
    none: 'No timeline by that name',
    failed: 'That didn’t work. Try again.',
    full: 'That timeline holds 100 posts already',
    tooMany: 'That’s a lot added in an hour. Try again later.',
    suggested: 'Suggested',
  },
  // Arrange, in a timeline's menu: its posts in the order of their dates,
  // each date changed there.
  arrange: {
    menu: 'Arrange',
    title: 'Arrange',
    explain: 'Posts go in the order of their dates. Change a date, then save.',
    handle: 'Move {{name}}',
    instructions: 'To pick a post up, press Space or Enter. Move it with the arrow keys, then press Space or Enter again to drop it, or Escape to cancel.',
    picked: 'Picked up {{name}}.',
    over: '{{name}} is now at place {{place}}.',
    dropped: '{{name}} dropped at place {{place}}.',
    cancelled: '{{name}} is back where it was.',
    saved: 'Saved',
    changed: 'Its posts changed meanwhile. Close it and try again.',
    failed: 'That didn’t work. Try again.',
    // The button on each row, and its name for a screen reader.
    edit: 'Change the date of {{name}}',
  },
  // A post's date, from Arrange.
  dated: {
    title: 'Date',
    precision: 'How precise',
    precisions: {
      year: 'Year',
      month: 'Month',
      day: 'Day',
      minute: 'Day and time',
    },
    date: 'Date',
    invalid: 'Not a date',
    done: 'Done',
  },
  // A post's caption in this timeline, as a gallery's wall card beside a
  // work (decision 58), from the ⋮ on its card.
  caption: {
    add: 'Add caption',
    edit: 'Edit caption',
    remove: 'Remove caption',
    title: 'Caption',
    placeholder: 'Write a caption',
    help: 'What a visitor reads beside it, as on a gallery wall. Only in this timeline: the post doesn’t change.',
    saved: 'Caption saved',
    removed: 'Caption removed',
    failed: 'That didn’t work. Try again.',
    tooLong: 'At most 500 letters',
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
    menu: 'Remove from timeline',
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
  drafts: {
    title: 'Drafts',
    explain: 'Seen by you alone until you publish them.',
    make: 'Create',
  },
  items: {
    empty: 'No posts in it yet',
  },
  // Its order, on its page, turned over by whoever may change it.
  order: {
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
