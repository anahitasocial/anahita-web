// An album (roadmap row 66): photos gathered and put in order, shown as
// an image list, with the same words as a collection's where they are the
// same.
export default {
  // How many photos it holds that the viewer may see, beside its date.
  count_one: '{{count}} photo',
  count_other: '{{count}} photos',
  cTitle: 'Albums',
  mTitle: 'Albums',
  // Add to album, in a photo's menu.
  add: {
    menu: 'Add to album',
    title: 'Add to album',
    // The profile whose albums the list is, where the post is on another.
    whose: 'Whose albums',
    new: 'New album',
    newPlaceholder: 'Title',
    newLabel: 'Title of the new album',
    search: 'Search your albums',
    none: 'No album by that name',
    failed: 'That didn’t work. Try again.',
    full: 'That album holds 100 photos already',
    tooMany: 'That’s a lot added in an hour. Try again later.',
  },
  // Arrange, in an album's menu: its photos dragged into order.
  arrange: {
    menu: 'Arrange',
    title: 'Arrange',
    explain: 'Drag a photo by its handle to its place. Nothing changes until you save.',
    handle: 'Move {{name}}',
    instructions: 'To pick a photo up, press Space or Enter. Move it with the arrow keys, then press Space or Enter again to drop it, or Escape to cancel.',
    picked: 'Picked up {{name}}.',
    over: '{{name}} is now at place {{place}}.',
    dropped: '{{name}} dropped at place {{place}}.',
    cancelled: '{{name}} is back where it was.',
    saved: 'Order saved',
    changed: 'Its photos changed meanwhile. Close it and try again.',
    failed: 'That didn’t work. Try again.',
  },
  // Pinning an album first in its profile's Albums tab.
  pin: {
    pin: 'Pin to Albums',
    unpin: 'Unpin from Albums',
    pinned: 'Pinned. It now comes first in Albums.',
    unpinned: 'Unpinned.',
    tooMany: 'Six are pinned already. Unpin one first.',
    failed: 'That didn’t work. Try again.',
  },
  // Remove from album, in a post's menu on its page.
  remove: {
    menu: 'Remove from album',
    removed: 'Removed from the album',
    failed: 'That didn’t work. Try again.',
    // Asked first: how many photos go, and that they are not deleted.
    title: 'Remove from the album?',
    message_one: 'The photo isn’t deleted. It stays where it was posted.',
    message_other: 'All {{count}} photos of this post go with it. They aren’t deleted, and stay where they were posted.',
    confirm: 'Remove',
  },
  // Many photos taken out at once, from the album's menu.
  removeMany: {
    menu: 'Remove photos',
    title: 'Remove photos',
    explain: 'Choose the photos to take out of the album. They aren’t deleted, and stay where they were posted.',
    chosen_one: '{{count}} photo chosen. It isn’t deleted, and stays where it was posted.',
    chosen_other: '{{count}} photos chosen. They aren’t deleted, and stay where they were posted.',
    confirm: 'Remove',
    removed_one: '{{count}} photo removed from the album',
    removed_other: '{{count}} photos removed from the album',
    failed: 'Some didn’t come out. Try again.',
  },
  items: {
    // A photo with no description and no title, as it is called in the list.
    photo: 'Photo',
    empty: 'No photos in it yet',
  },
  // Photos put up into it many at once, from its page: the + in its
  // header, the bar while they go in, and what was done.
  upload: {
    add: 'Add photos',
    explain: 'Drag them into the order they go in. Nothing is added until you upload.',
    remove: 'Remove {{name}}',
    more: 'Add more photos',
    refused_one: '{{count}} photo couldn’t go in. Its square says why.',
    refused_other: '{{count}} photos couldn’t go in. Their squares say why.',
    retry: 'Try again',
    state: {
      waiting: 'Waiting',
      going: '{{percent}}% sent',
      done: 'Added',
      failed: 'Didn’t go in',
      tooLarge: 'Too large to send',
      unsupported: 'Not a photo it takes',
      unreadable: 'Can’t be read',
    },
    progress: 'Adding photos: {{done}} of {{total}}',
    done_one: '{{count}} photo added',
    done_other: '{{count}} photos added',
    some_one: '{{count}} photo didn’t go in. Try again.',
    some_other: '{{count}} photos didn’t go in. Try again.',
    empty: 'No photos in it yet. Add some with the + above, or drop them here.',
    emptyMobile: 'No photos in it yet. Add some with the + above.',
  },
  // The slide show: an album's pictures alone, over the whole screen.
  slideshow: {
    open: 'Slide show',
    play: 'Play',
    pause: 'Pause',
    next: 'Next photo',
    previous: 'Previous photo',
  },
};
