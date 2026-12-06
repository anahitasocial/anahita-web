// The composer: the one box a post is written in, and the extended composer
// for writing at length.
export default {
  newPost: 'New post',
  // A thread written in one go: the notes after the first (roadmap row
  // 101).
  thread: {
    add: 'Add to thread',
    placeholder: 'Say more…',
    part: 'Note {{number}} of the thread',
    // Where a note is in its thread, under its writer's name.
    position: '{{number}}/{{count}}',
    positionLabel: 'Note {{number}} of {{count}}',
    remove: 'Remove from the thread',
    count: '{{ count }} / {{ max }}',
    split: 'Split into a thread',
    splitDone: 'Split into {{ count }} notes.',
    undo: 'Undo',
    tooLong: 'Longer than ten notes hold: an article takes it whole.',
  },
  close: 'Close',
  // Opens the extended composer from the short box: an article or a topic.
  longContent: 'Long post',
  // What can be added to a post: the words beside each icon where there is
  // room, and the icon's name where it stands alone, on a mobile.
  photo: 'Photo',
  gif: 'GIF',
  addGif: 'Add a GIF',
  video: 'Video',
  addVideo: 'Add a video',
  audio: 'Audio',
  addAudio: 'Add audio',
  // Recording a sound in the page (the user, 2026-11-08).
  record: 'Record',
  recordTip: 'Record a sound',
  recording: 'Recording',
  recordDone: 'Done',
  micAsking: 'Allow the microphone to record.',
  micRefused: 'The microphone was not allowed. It can be allowed in the browser\'s settings.',
  listenBack: 'Listen before posting',
  // Taking the sound picked out again.
  removeAudio: 'Remove the sound',
  // The extended composer's heading, and the button where a profile takes
  // only long writing.
  // Said under the box where a profile takes pictures and videos but not
  // words alone.
  needsPicture: 'Add a picture or a video to post here.',
  // Under the title and the text of an article or a topic, when posting
  // without them.
  titleNeeded: 'A title is needed.',
  bodyNeeded: 'Write something first.',
  // An article's cover, chosen in the extended composer.
  removeCover: 'Remove the cover',
  // After why the server would not take it.
  coverRefused: 'The article is posted without it; you can add a cover on the article.',
  // The extended composer's tabs.
  // The extended composer's text, and the buttons above it.
  tooLong: 'At most {{count}} characters.',
  editor: {
    bold: 'Bold',
    italic: 'Italic',
    heading: 'Heading',
    bullets: 'Bulleted list',
    numbers: 'Numbered list',
    quote: 'Quote',
    code: 'Code',
    link: 'Link',
    linkAddress: 'Address',
    unlink: 'Remove link',
    apply: 'Apply',
    resize: 'Drag to change the height',
    removeEmbed: 'Remove',
    showAsLink: 'Show as a link',
    media: 'Photos and videos',
  },
  // The library of one's own photos and videos, in the editor.
  library: {
    title: 'Your media',
    // Beside a post put up from the article editor, in its author's own
    // list of photos or videos: nobody else sees it there.
    only: 'In your media only',
    photos: 'Photos',
    videos: 'Videos',
    upload: 'Upload',
    uploadNote: 'Put up here, it is in your library and in this writing only: not in your feed or on your profile.',
    insert: 'Insert',
    chooseVideo: 'GIF or video',
    preparing: 'Preparing your video. It goes in as soon as it is ready.',
    none: {
      photos: 'No photos yet.',
      videos: 'No videos yet.',
    },
    untitled: {
      photos: 'Photo',
      videos: 'Video',
    },
  },
  // What a post's fields are called, the same in every form: a title; the
  // content of writing; the description of a photo or a video, as
  // WordPress says.
  fields: {
    title: 'Title',
    content: 'Content',
    description: 'Description',
  },
  // Drafts: articles and topics still being written, kept on the server.
  drafts: {
    title: 'Drafts',
    save: 'Save draft',
    saved: 'Draft saved. Only you can see it.',
    notSaved: 'The draft could not be saved.',
    none: 'No drafts here yet.',
    new: 'Start a new one',
    remove: 'Delete draft',
    untitled: 'Untitled',
  },
  kinds: {
    article: 'Article',
    topic: 'Topic',
  },
  // A video handed over without a title, in the list of those being
  // prepared.
  untitledVideo: 'Video',
  untitledAudio: 'Audio',
  // Hashtags offered while writing (roadmap row 78).
  // Profiles offered as a handle is typed after an @ (row 198).
  profiles: {
    label: 'Profiles',
  },
  hashtags: {
    label: 'Hashtags',
    suggested: 'Suggested hashtags',
    writeMore: 'They appear as you write.',
    none: 'None in use match what you wrote yet.',
    full: 'Only the first {{ count }} hashtags count.',
    // `short` is the count as a few characters: 1.2K.
    uses_one: '{{ short }} post',
    uses_other: '{{ short }} posts',
    followed: 'You follow it',
  },
  // The Add location button and its chips (roadmap row 82, part 3).
  locations: {
    add: 'Add location',
    nearMe: 'Near me',
    photoSuggest: 'This photo has a location. Suggest locations near it?',
    nearPhoto: 'Near the photo',
    hint: 'Type a name, or tap Near me.',
    addNew: 'Add “{{name}}” as a new location',
    addTitle: 'Add location',
    goesOut: 'Goes with the post to other servers on the fediverse.',
  },
  // The short composer's two steps (roadmap row 114): Next, from the post
  // itself to the choices that go with it, each a row; back returns.
  // One video at a time: said by the Video button while one is sent.
  videoOnItsWay: 'A video is on its way: another can be added once it is posted.',
  audioOnItsWay: 'A sound is on its way: another can be added once it is posted.',
  next: 'Next',
  details: {
    back: 'Back',
    audience: 'Who can see it',
    language: 'Language',
    replies: 'Who can reply',
    location: 'Location',
  },
};
