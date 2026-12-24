export default {
  // How many posts it holds that the viewer may see, beside its date.
  count_one: '{{count}} post',
  count_other: '{{count}} posts',
  cTitle: 'Collections',
  mTitle: 'Collections',
  // Add to collection, in a post's menu.
  // What followers asked to put in it, for whoever may change it
  // (decision 60).
  waiting: {
    button_one: '{{count}} waiting',
    button_other: '{{count}} waiting',
    title: 'Waiting for approval',
    from: 'From {{name}}',
    decline: 'Decline',
    approve: 'Approve',
    approved: 'Approved, and in the collection',
    declined: 'Declined',
    failed: 'That didn’t work. Try again.',
  },
  add: {
    menu: 'Add to collection',
    title: 'Add to collection',
    // The profile whose collections the list is, where the post is on another.
    whose: 'Whose collections',
    new: 'New collection',
    button: 'Add collection',
    // Under the title of the Add dialog: what it is.
    intro: 'A collection is a set of posts from you and others, in the order you choose.',
    // Above its buttons: a new one is a draft (decision 49).
    draft: 'The collection stays in draft mode and is only visible to you until you publish it.',
    make: 'Create',
    description: 'Description',
    newPlaceholder: 'Title',
    newLabel: 'Title of the new collection',
    search: 'Search your collections',
    none: 'No collection by that name',
    failed: 'That didn’t work. Try again.',
    full: 'That collection holds 100 posts already',
    tooMany: 'That’s a lot added in an hour. Try again later.',
    // Marked on those likely to suit the post (decision 52).
    suggested: 'Suggested',
    // A post asked for, on a profile where the viewer only asks
    // (decision 60).
    waiting: 'Waiting for approval',
    asks: 'Each post you add waits for approval.',
    waitingFull: 'That collection has 100 posts waiting already',
  },
  // Arrange, in a collection's menu: its posts dragged into order.
  arrange: {
    menu: 'Arrange',
    title: 'Arrange',
    explain: 'Drag a post by its handle to its place. Nothing changes until you save.',
    handle: 'Move {{name}}',
    instructions: 'To pick a post up, press Space or Enter. Move it with the arrow keys, then press Space or Enter again to drop it, or Escape to cancel.',
    picked: 'Picked up {{name}}.',
    over: '{{name}} is now at place {{place}}.',
    dropped: '{{name}} dropped at place {{place}}.',
    cancelled: '{{name}} is back where it was.',
    saved: 'Order saved',
    changed: 'Its posts changed meanwhile. Close it and try again.',
    failed: 'That didn’t work. Try again.',
  },
  // Pinning a collection first in its profile's Collections tab, apart
  // from the profile's one pinned post.
  pin: {
    pin: 'Pin to Collections',
    unpin: 'Unpin from Collections',
    pinned: 'Pinned. It now comes first in Collections.',
    unpinned: 'Unpinned.',
    tooMany: 'Six are pinned already. Unpin one first.',
    failed: 'That didn’t work. Try again.',
  },
  // Remove from collection, in a post's menu on its page.
  remove: {
    menu: 'Remove',
    removed: 'Removed from the collection',
    failed: 'That didn’t work. Try again.',
    // Asked first: the post is not deleted.
    title: 'Remove from the collection?',
    message: 'The post isn’t deleted. It stays where it was posted.',
    confirm: 'Remove',
  },
  // A draft collection's page: the chip beside its time, what a draft
  // is, and Publish (decision 50).
  draft: {
    chip: 'Draft',
    explain: 'Only you can see it until you publish it.',
    publish: 'Publish',
    published: 'Published',
    failed: 'That didn’t work. Try again.',
  },
  // The Narrow card above a collection's posts (roadmap row 204).
  narrow: {
    title: 'Narrow',
    clear: 'Clear',
    more: 'More',
    // Under the dialog's title: where the tags come from.
    about: 'The locations, hashtags and people named in this collection\'s posts.',
    stay_one: '{{shown}} of {{count}} post',
    stay_other: '{{shown}} of {{count}} posts',
    none: 'No post has all of them',
    locations: 'Locations',
    hashtags: 'Hashtags',
    mentions: 'Mentions',
  },
  items: {
    empty: 'No posts in it yet',
  },
  // The two ways its page is laid out, at the foot of its card: its
  // details and replies beside its posts, or its posts alone.
  // A collection's two tabs on a mobile: its posts, and what is said
  // about it.
  tabs: {
    label: 'Posts and replies',
    posts: 'Posts',
    replies: 'Replies',
  },
  views: {
    beside: 'Side by side',
    masonry: 'Masonry',
  },
  // A collection's audio and video, played in turn (roadmap row 245).
  playlist: {
    play: 'Play all',
    label: 'Playlist',
    upNext: 'Up next',
    last: 'Last in the list',
    shuffle: 'Shuffle',
    showList: 'Show the list',
    hideList: 'Hide the list',
    stop: 'Stop playing',
    // Which is playing, of how many: "12 / 50".
    position: '{{index}} / {{total}}',
  },
};
