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
  },
  items: {
    // A photo with no description and no title, as it is called in the list.
    photo: 'Photo',
    empty: 'No photos in it yet',
    // A post of several photos shows its first, marked with how many.
    more: '{{count}} photos in this post',
  },
  // The light box's slide show, over the whole album.
  slideshow: {
    play: 'Play slide show',
    pause: 'Pause slide show',
  },
};
