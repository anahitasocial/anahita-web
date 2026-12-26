// The kinds of notification the services send (`type`), as
// anahita-services' docs/notifications.md lists them. Each has its words in
// the `notifications` strings, by its name in camel case (`reply_add`,
// `replyAdd`), and a test keeps it so; a kind the app does not know is shown
// with the words `other`. An edit tells nobody (the user, 2026-10-19).
const KINDS = [
  'note_add',
  'article_add',
  'photo_add',
  'topic_add',
  'video_add',
  'audio_add',
  'collection_add',
  'timeline_add',
  'reply_add',
  'quote_add',
  // The reader's post put in somebody's collection (roadmap row 66).
  'collection_item_add',
  // A follower asked to put a post in a collection the reader looks after,
  // waiting for approval (decision 60).
  'collection_item_request',
  'repost_add',
  'voteup',
  'actor_mention',
  'actor_mention_reply',
  // A channel, a group or an event named, told to its admins or hosts
  // (roadmap row 199).
  'profile_mention',
  'profile_mention_reply',
  // Somebody in a photo or a video (roadmap row 103): asked, tagged at
  // once, and the author told of a yes.
  'actor_tag_request',
  'actor_tag',
  'actor_tag_accept',
  'actor_follow',
  'actor_follow_request',
  'actor_follow_request_accept',
  // A profile on another server said no to a follow or a request.
  'actor_follow_request_decline',
  // Somebody followed moved their account, and the reader follows the new
  // one, or has asked to (roadmap row 124, part 2).
  'actor_moved',
  'actor_moved_asked',
  'actor_invite',
  'actor_invite_accept',
  'admin_add',
  'event_rsvp',
  'event_changed',
  'event_cancelled',
  'event_reminder',
  // The server's administrators decided something about the reader, or a
  // profile they are an admin of, that can be appealed (anahita-services
  // row 158): the decision comes with it.
  'moderated',
  // The administrators answered the reader's appeal of such a decision:
  // the decision comes with it, with the answer (`appeal`, `appealNote`).
  'appeal_answered',
  // A group's admins, or an event's hosts, removed the reader's post or
  // reply from it, here or on another server (anahita-services row 158,
  // item 9): the removal comes with it (`removal`), with the post's
  // opening words and, from another server, why. Not appealed here.
  'removed_by_group',
  // The administrators gave the reader's post a content warning
  // (anahita-services row 122, phase 4): before row 158, and still when the
  // administrator is an admin of the group the post is in.
  'medium_warned',
  // The reader's profile, or one they look after, is no longer verified:
  // its domain's record has been missing a week (anahita-services row 63).
  'domain_lapsed',
  // An import from Bluesky the reader asked for ended: their account's
  // followers there follow here too, or they follow here whom they follow
  // there.
  'bluesky_followers_imported',
  'bluesky_follows_imported',
  // Somebody mentioned the reader in a chat of several (row 123): who, and
  // the chat, never the words. Its object is the chat, of type `chat`.
  'chat_mention',
];

export default {
  KINDS,
};
