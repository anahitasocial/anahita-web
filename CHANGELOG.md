# Changelog

What changes in Anahita Web that people using it, or somebody running it,
would notice. The newest first. **Embryo** is `main`, which is what a server
building from `main` runs; a Birth release, with its own version, takes
the Embryo section under its version and date, and says first which
Anahita Services releases it works with. Each change adds its line here
when it is made. Kept from 2026-11-07; what came before is in the commits.

## Embryo

### Changed

- A new message's chime is heard only in the open chat, as the message
  shows, and no longer from the messages button elsewhere in the app.
  When the count on that button rises, the open chat shows what is new at
  once, instead of after up to half a minute.

## v1.21.1 Birth, 2026-12-28

Works with Anahita Services v1.27.2 or later, as v1.21.0 does.

### Changed

- Messages come and go gently: a new one opens its line as it fades in,
  and one deleted or vanished fades as its line closes, so that nothing
  in the chat jumps. Nothing moves for somebody who asks their system
  for reduced motion.

## v1.21.0 Birth, 2026-12-27

Works with Anahita Services v1.27.2 or later: deleting old posts and
vanishing messages need it.

### Added

- Delete old posts, under Settings › Your data: choose to have your posts
  and replies older than a month, three months, six months, a year or two
  years deleted, here and on other servers, keeping pinned posts, posts
  you saved, articles and posts with at least 10 likes and reposts, as
  you choose. The card says how many would go before you save, and
  nothing is deleted until a day later. Off unless you turn it on.
- Vanishing messages: a chat's Details has a timer, Off, 1 day, 1 week
  or 4 weeks, for either of two in a chat of two or a chat's admins. The
  messages sent after it is set vanish that long after, for everybody,
  and leave the screen when their time comes; the chat says who set it.
  Not in Bluesky chats.

### Changed

- A chat's name, in its Details, is text with a pencil for its admins:
  it opens a field with Cancel and Save, in place of a field always open
  that saved when you left it. The chat's photo and name sit at the left.
- A Bluesky chat says it is text only: photos and voice notes aren’t yet
  supported there.
- The homepage counts people from other servers, not on other servers:
  those this server knows of.

## v1.20.0 Birth, 2026-12-27

Works with Anahita Services v1.27.1 or later: photos and voice notes in
messages need it.

### Added

- Sounds in messages: a soft tick when yours is sent, and a light chime
  when somebody writes to you. Made by the browser, with no recording.
  Turn them off or on in the Messages menu (the gear).
- Photos in messages: up to four in a message, picked with the photo
  button at the start of the line, each with a description if you like.
  They open larger with a tap, with Download. A message may be photos
  alone. Not in Bluesky chats, which take words alone. Needs Anahita
  Services with photos in messages.
- A case of reported messages shows them, with the photos of those
  reported.
- Voice notes in messages: while the line is empty, the microphone records
  one, up to five minutes, sent with Enter or the send button, or
  cancelled with ×. It plays in its bubble with its waveform, one sound
  at a time. Not in Bluesky chats. Needs Anahita Services with voice
  notes in messages. A reported voice note plays in its case. While it
  records, its waveform grows as you speak, in the secondary colour, as
  a sound recorded for a post does, with a button to stop; stopped, it
  can be heard before it is sent, or thrown away and recorded again.

### Changed

- A message's menu opens from a ⋮ beside it, which shows when the pointer
  is on the message, and always on a touch screen. Its text can be
  selected.
- A message's reactions a tap away are ❤️ 👍 👎 😂 😮 😢; any other is
  still behind +.
- While a sound is recorded for a post, its waveform and stop button are
  in the secondary colour, as a voice note's are while it is recorded, not
  red.
- Headings in a post's text, which posts from other servers often carry,
  are no larger than a post's title on a card, and as long writing's
  editor shows them on an article's own page.

## v1.19.0 Birth, 2026-12-26

Works with Anahita Services v1.26.0 or later: translating profiles and
messages needs it.

### Added

- Translate under a post, a reply or a feed's card in another language,
  for whoever is signed in: the translation takes the post's place, with
  Show original under it. Needs Anahita Services with translation-service
  and a provider.
- Translate under a profile's About text, on its page and on its card,
  and under a post from another server that says no language, where the
  server can tell which language it is in.
- Translate under somebody's message in another language, translated on
  the server alone, never by DeepL. Needs Anahita Services with message
  translation.

### Changed

- Messages: while one's Bluesky account can't write messages from here,
  New message says so over the people on Bluesky it finds, and Message
  on a Bluesky profile explains why, each with the way to the Bluesky
  settings.

## v1.18.0 Birth, 2026-12-26

Works with Anahita Services v1.22.1 or later: Mark all as read, and
reactions that reach other servers, need it.

### Changed

- On a mobile, Messages is in the bar at the foot of the screen, and the
  magnifying glass in the top bar, at its right.
- Messages: a chat's details show what the other person in a chat of two
  says of themselves, and a chat not begun yet opens its details from its
  header too.
- Messages: New message suggests people, those of recent chats first,
  then followers followed back, then other followers, then the rest one
  follows; what is typed narrows it before the server's results, and a
  whole handle is looked up on its server. The people one follows are no
  longer listed under the chats.
- Messages: reactions work in chats on Bluesky too, and reach the
  fediverse.
- Messages: ⚙ beside + opens Mark all as read and Settings, which goes
  straight to who can message you; with no chats yet, the list offers
  New message.
- Messages: Several people in New message is called New chat with
  several.

### Fixed

- Messages: Settings in a chat on Bluesky, when one's account can't
  write there, opens one's settings again, not an empty page.

## v1.17.0 Birth, 2026-12-26

Works with Anahita Services v1.22.0 or later: messages, with the fediverse
and Bluesky, need it.

### Changed

- The initials in a small round picture are smaller with it, 40% of
  the circle, everywhere.
- Messages: each chat in the list shows when beside its title, the other
  person's handle in a chat of two, and two lines of its latest message.
- Messages: New message is a line to search for people, Several people,
  and the people you follow. A tap on somebody opens the chat; Several
  people ticks up to nine. What is found shows in place, and somebody who
  can't be messaged is shown all the same and says so.

### Added

- Messages with Bluesky: chats on Bluesky are answered from Messages, as
  your own Bluesky account, and somebody on Bluesky can be written to in
  a chat of two, from New message or their profile. In a chat on Bluesky
  a message is removed, never deleted, and has no reactions; without a
  Bluesky account that allows messages, a line and Settings take the
  place of the reply box. Needs Anahita Services that write to Bluesky's
  chat.
- The Bluesky card says whether your app password allows direct
  messages, and Allow messages connects again with one that does: the
  first part of messages with Bluesky. Needs Anahita Services that say so.
- Message, an icon beside + Follow on a person's profile, opens a chat
  with them. It shows only where you may write to them, in a chat or as a
  request. Needs Anahita Services with `GET /messages/people/{id}`.
- Messages: New message and Send in a message find people on other
  servers of the fediverse by name, and People you follow lists the people
  you follow there too.
- Messages with the fediverse: people on other ActivityPub servers, other
  Anahita servers among them, can be in a chat. A mark beside a chat's
  title says where it reaches beyond this server: the fediverse, Bluesky,
  or both. Their messages are drawn in a line, unless their server keeps
  messages encrypted as Anahita does, and the chat says their copy is kept
  on their server. Needs Anahita Services with messages with
  the fediverse.
- Messages: direct messages and chats of up to ten people on this server,
  under the new icon beside the bell. Text, links and posts shared as
  cards; requests from people one does not follow; photos, names, admins
  and invite links for chats; reporting a message. A chat of several can
  become a group, for its followers only. Settings › Privacy says who can
  message you. Share has Send in a message. It needs Anahita Services with
  message-service; somebody signed in already signs in again for it.
- Messages: a person is chosen before anything is written, as in an app
  for messages. With no chats yet, the people you follow are listed, and a
  tap opens your chat with them, or an empty one that your first message
  begins. New message chooses people, then Chat; Add people in a chat of
  two begins a new chat. A session from before messages says to sign in
  again.
- Messages: there is one chat between two people, always. Leaving it
  takes it off your list and keeps its history: their name opens it
  again, and writing in it puts it back. Back in a chat always goes to
  the list, however the chat was opened.
- Messages: the people you follow are listed under your chats, always,
  those you have a chat with left out. Add people is on a chat's bar,
  beside its menu, and chooses among the people you follow, as New
  message does.
- Messages: a line, "New messages", above what came in since you last
  read a chat. Only you see where you read to; nobody is told.
- Messages: somebody added to a chat of several sees only what is written
  after they join; Add people says so. Everyone already in it keeps the
  whole history.
- Messages: a chat of two is archived, not left: Archive takes it off your
  list, and it comes back when either of you writes. Your newest message
  says Sent; whether it was read is never shown.
- Messages: Remove takes somebody else's message out of your own view of
  a chat; the others still see it, and nobody is told. The line at the top
  of a chat says the people who run the server could read its messages,
  with an (i) that says exactly who. Needs Anahita Services with the
  `message_removals` migration.
- Messages: a send button inside the line you write in, beside Enter. The
  bar over the list of chats is as tall as a chat's, as one bar across.
- Messages: mentions in a chat of three or more. An @ offers the people in
  the chat, and only them; whoever is mentioned sees their name in bold,
  and the bell says who mentioned them and in which chat, never the
  words. Settings › Notifications has "Mentions in chats" to turn it off.
- Messages: tap a message to react with an emoji, from a row of five or
  any other behind +, to reply to it, quoted above yours and cut short,
  or to copy its text; Remove, Report and Delete are there too. On a
  desktop, an emoji button beside send opens standard emojis to write
  with.
- Messages: View profile, first in a chat's menu, opens the profile of
  the person a chat of two is with; in a chat's details, each person
  opens their profile.

### Fixed

- In a list where a row has a button at its end, as Follow in a post's
  Interactions, the row's highlight under the pointer now reaches the
  end of the row, under the button too.

## v1.16.0 Birth, 2026-12-24

Works with Anahita Services v1.19.0 or later: appeals and the server's
numbers need it.

### Added

- An administrator deleting a post or a reply, giving a content warning,
  or disabling, archiving or deleting a profile that is not theirs is
  asked why: the rule it breaks and a few words, both optional. It needs
  Anahita Services with `reason` and `rule` on those routes.
- The bell tells of the administrators' decisions about the reader, or a
  profile they look after: a post deleted or given a warning, an account
  disabled or deleted, a group archived, each with the reason given. It
  needs Anahita Services with the `moderated` notification.
- Settings › Decisions lists the administrators' decisions about a person,
  or about a group, an event or a channel for its admins, with the reason,
  and appeals one within the server's time; the answer comes under the
  bell. The tab is there only when there is a decision. It needs Anahita
  Services with appeals.
- Administration › Reports shows the appeals too, with Show: Appeals:
  each with the decision, its reason and the person's words, and Reject
  and Accept, with a note the person is told. Open appeals count in the
  Administration menu's number.
- The bell tells a person when a group's admins or an event's hosts
  removed their post, here or on another server, with the reason a group
  elsewhere gave. Settings › Notifications has a ninth choice for it,
  Posts removed from groups and events.
- The home page of somebody not signed in says the server in numbers:
  people here and on other servers, groups, events coming up, people
  active this month, and things kept. The top then says only the networks.

### Changed

- The Reports list in the administration loads more as it is scrolled,
  in place of Show more.
- A group, an event or a channel the server's administrators deleted
  offers its admins Appeal in place of Restore, in its Danger zone. It
  needs Anahita Services that refuses their restore.
- A timeline's card marks an album with the stacked-photos icon, as a
  profile's photos do.
- In a timeline's light box, an album's photos are swiped through on its
  card, and the arrow keys step through them before the next card.

## v1.15.0 Birth, 2026-12-24

Works with Anahita Services v1.18.4 or later: captions and the moderation
log need it.

### Added

- A video plays with the captions or subtitles it was made with, chosen
  in the player by their language.
- Caption files made elsewhere, `.vtt` or `.srt`, can be added to a video
  in the composer, each with its language, read from the file's name when
  it says one. One larger than Bluesky takes says so before the post is
  sent, where the post goes there.
- A posted video's captions can be changed from its menu, Captions:
  tracks taken off and files added, saved together.
- Administration has a Log tab, the moderation log: what every
  administrator has done, newest first, by who and by kind, each in one
  sentence. It needs Anahita Services with `GET /moderation-log`.
- A collection with audio or video has Play all: its audio and video
  posts play one after the other in the light box, each moving on when
  it ends; photos and text are left out. Up next, beside them, lists
  what plays, numbered, with Shuffle, and folds to one line; on a mobile,
  it is open under the video until ✕ folds it to that line.

### Changed

- Add to collection and Add to timeline end with Done, which closes
  them; each tick is saved as it is made.
- On a mobile, a video in the light box fills the whole space between
  its bars, edge to edge when it is wide.
- A feed's page says, in one line on a mobile, whose it is, or to its
  owner, who can see it; when it was made is no longer there.

### Fixed

- Vite and axios are upgraded for two security advisories: a development
  server open to the network could run code sent to it, and a crafted
  request path could reach another host.
- In Safari, what stays in view as the page scrolls, as the tabs beside
  Home's posts, no longer jumps up on a fast scroll, nor bounces when the
  scroll reaches the end of a feed.
- A list no longer opens with what was there before it: the post last
  read, or the posts of the hashtag or location seen before. A post's or
  a location's page shows that it is loading until the one asked for
  arrives, not the one seen before it.
- The first search, and a list of people, of a hashtag's or a location's
  posts, show that they are loading while their first page comes, where
  nothing was shown for a moment.

## v1.14.0 Birth, 2026-12-19

Works with Anahita Services v1.18.3 or later: limited servers and the
allowed servers need it.

### Added

- Limited servers: in Server settings › Federated, the Refused servers
  tab is now Servers, each with a chip, Refused or Limited, and the +
  asks which. A limited server's posts reach only those who follow its
  profiles, and a follow from it waits for approval. Importing a list
  takes Mastodon's `silence` as Limited.
- Allowed servers, a tab beside it: a switch, Only these servers, by
  which this server federates only with the servers on its list, Bluesky
  one entry. It cannot be turned on with the list empty.

### Changed

- Cards say what they are in one short line that fits a mobile, in
  every language, and the (i) beside a title opens the rest: Server
  settings, Administration, a person's and a channel's settings, Create
  channel and Support.

## v1.13.0 Birth, 2026-12-19

Works with Anahita Services v1.18.2 or later: audio albums, a picture
for each recording and how far an upload is made need it.

### Added

- A sound goes on playing while you move from page to page, in a bar at
  the bottom of the screen: its picture and name, previous, play and next,
  where it is, shuffle for an album, and ✕ to stop it. A mobile's lock
  screen and a keyboard's media keys control it too.
- Audio albums: pick several sounds with Audio to post them as one album,
  up to 20, each with a name (its file's until another is typed); it
  plays as one player with its recordings listed, in order or shuffled,
  and Edit renames them. Needs Anahita Services with audio albums.

### Changed

- An audio album shows its cover image wide above its player, as an
  article's cover is, how many recordings and how long, and each
  recording with its own picture, shown behind the play button while it
  plays; its cover shows in the composer as soon as it is chosen.
- A sound's waveform is thin bars, close together, one for each of the
  100 peaks measured.
- What happens after a video or a sound is sent is said as it happens,
  on a bar that fills, on the card at the head of the home feed and round
  the + button: waiting its turn, how far it is made, an album's
  recordings ready of how many, and when it is taking longer than usual.
  Needs Anahita Services with upload progress.
- A post in search, on a hashtag's or a location's page, in Saved and on
  a profile's tabs opens in the light box over the list, as in a feed:
  closing it shows the list where it was left, with nothing searched
  again. Its page is a step further, by its date or its page icon.
- The top of the home page, before signing in, is laid out as the
  server's link card is: its logo on the left, its name and description
  beside it, and under all three the buttons, as wide as them, and its
  facts in two columns; on a mobile, a small logo beside the name and the
  rest under both. It is on a band across the whole page, a light tint of
  the theme's main colour fading into the page, as anahita.io's is.
- Home's feed tabs, above the feed in columns or in one column, stay
  under the top bar as the feeds are scrolled, at every size, as they did
  on a mobile alone.

### Fixed

- Following a link within the app, to a profile, a post, a page of the
  menu or a list row, no longer loads the app again: what plays goes on,
  and a dialog the link was in closes.
- Opening or closing the light box over a feed or a profile's photos no
  longer takes the page back to its top.
- The site's logo leads home within the app: it loaded the page afresh,
  which stopped what was playing.
- The composer on a channel shows the channel as the post's writer, with
  its name and picture, as the post will be: it showed the admin writing
  it.

## v1.12.2 Birth, 2026-12-16

Works with Anahita Services v1.18.0 or later; v1.18.1 refuses a longer
note on such a profile as the composer does.

### Fixed

- On a channel with its own Bluesky account connected, the composer counts
  to Bluesky's 300, as it does for a person connected: a longer note went
  to Bluesky split by the server.

## v1.12.1 Birth, 2026-12-16

Works with Anahita Services v1.18.0 or later.

### Fixed

- On a mobile, a link in the lightbox (the post's date, View post, its
  writer) opens that page again, instead of going back to where the
  lightbox was opened.

## v1.12.0 Birth, 2026-12-16

Works with Anahita Services v1.18.0 or later.

### Added

- Recorded timelines: beside the Timelines tab's +, which makes an empty
  timeline, a REC button opens Record timeline, in three steps under a
  stepper: what it is, the posts to gather (hashtags, locations and kinds
  of post), then Record, from now for how many days, and published when
  done if asked, or Capture, a time that has passed, gathered once. On its
  page its maker has a recorder, Record and Stop, with a clock of time
  passed or left; in the list, a timeline that records shows its clock and
  Stop.
- Record on a timeline that is there already, from its ⋮, a draft or
  published: one made by hand records an event's posts as it happens,
  and a recorded one's Change what it gathers starts from what it
  gathers now. What is in it stays; what was taken out stays out.
- Posts by, in a custom feed and in Record timeline: only posts these
  people wrote, wherever they posted them, with You offered first.
- A recorded timeline gathers its own profile's posts, whoever may see
  them, and other people's only when public: a private group's timeline
  holds its own private posts.

### Changed

- View, the way from a light box to a post's own page, is a chain link,
  where it was a page.
- Related posts' rows begin with a small icon of what kind of post each
  is, the icon of its tab on a profile: a note, an article, a video.
- Single on and off choices are switches, as on a mobile: Publish when
  done, Include replies, And profiles I follow, Hide notifications, Show
  map, Open to the host's followers, and forwarding a report to its
  server. Lists of choices keep their checkboxes.
- Somebody connected to Bluesky writes notes of 300 characters whatever
  the audience, as for a reply, and the composer asks whether they are
  connected each time it opens: a note made public on the second step, or
  written in a page left open a long while, no longer goes to Bluesky cut
  with a link back.

### Removed

- Auto-generate, and its Generate button: Record timeline takes their
  place.

## v1.11.0 Birth, 2026-12-15

Works with Anahita Services v1.17.3 or later.

### Changed

- A page opened for the first time shows sooner, about 0.2 s: the page
  is drawn as soon as its code has come, where React held it back behind
  its loading indicator for 0.3 s.
- A first visit waits less for what the server says about itself
  (NodeInfo): the app asks its own API for it, one request, where it
  followed two, the second to another host; the two are followed still
  where the API does not have it.
- Who is looking and what the server says about itself are asked for
  while the language shown is still coming, where they waited for it:
  a first visit shows its page about 0.1 s sooner.
- The code of the page asked for is fetched as the app starts, with
  the session and NodeInfo, where it waited for both: a page shows about
  0.1 s sooner, on a first visit and after.
- A hashtag's page asks for the hashtag and its posts at once, its posts
  by its name, where they waited for the hashtag's id: about 0.1 s
  sooner. Needs Anahita Services v1.17.3.

## v1.10.0 Birth, 2026-12-15

Works with Anahita Services v1.17.0 or later.

### Added

- A profile on another server that nobody here follows shows
  its three latest posts when it is opened, so that it can be judged
  before it is followed, and a line under its posts leads to its page on
  its own server. Needs Anahita Services v1.17.0.
- A person from another server has a Reposts tab.
- A thread that began on another server shows its whole conversation:
  opening it reads its replies, everybody's, from where it began, on the
  fediverse and on Bluesky. A post that came through a repost showed
  alone before, without its author's other parts or the replies of people
  nobody here follows. Needs Anahita Services v1.17.0.

### Changed

- A post in a feed opens in the light box over the feed, its picture,
  title or words pressed, and steps on through the feed's posts; its own
  page is a step further, by its date or its page icon. A repost opens
  the post reposted; a reply, a collection and a timeline open their own
  pages, as before.
- A post's date, the way to its own page, is underlined, so that it is
  seen as a link on a touch screen too, says where it goes to a screen
  reader, and shows the whole date in a tooltip. Every light box has a
  page icon in the post's top corner that opens it, for guests too, who
  have no menu; View is no longer in a post's menu. A timeline's viewer
  shows each post's date under its words.
- Who to follow and Similar people show each profile on one same small
  line, with Follow and the ✕ at its end, 8 pixels from the edge; read in
  columns, Who to follow has that line, with a thin line between each, in
  place of an outlined box with the ✕ on its corner, and a line above See
  more in both layouts.
- The new posts button on a feed slides down when new posts arrive and
  slides back up after 5 seconds, where it stayed until pressed; it comes
  again when more arrive.
- A word filter's places are Feeds, Notifications, Replies and Profiles:
  Feeds is every feed, Following, custom feeds, Explore, hashtags,
  locations and search, which were Home and Explore and search. A filter
  made for either applies to Feeds.
- View on a profile photo or a cover photo has the eye for its icon,
  easier to make out than the page with an eye it had.

### Fixed

- On a mobile, the back gesture closes the light box on a post without a
  picture too, and Close no longer goes a page too far back after
  stepping from a post without a picture to one with one.
- A post's Locations: a row's hover reaches its ✕, the browser's own
  tooltip no longer covers the card, and a location opens without
  reloading the page.
- A pinned draft collection or timeline is shown once on its maker's tab,
  first, with Pinned and its Draft chip, where it was shown twice. A
  profile's Feeds tab shows each feed once, also when it is read again
  while more is coming.
- A Blur word filter covers a post's link preview when the post has no
  photos or videos, with the filter's name and View, its words shown as
  they are. It left such a post as it was.
- A collection or timeline deleted from a profile's tab goes from it at
  once when it is a draft or pinned, where it stayed until the tab was
  opened again.

## v1.9.0 Birth, 2026-12-13

Works with Anahita Services v1.16.5 or later.

### Added

- **A profile's Photos card** has Carousel and Grid, three rows of three
  squares, in its header, and Slide show, its nine photos one after
  another, full screen.
- **One column on Explore and Recommendations:** on a wide screen, the
  pair of buttons Home has: columns, the tabs above, or one column, the
  page's header as wide as it and the tabs beside it. Each page keeps its
  own choice, apart from Home's, and starts in columns.
- **Related posts and similar profiles:** beside a post, three related
  posts, found in the same collections, cited by the same
  articles, or with the same rare hashtags or location; on a profile,
  three similar people, groups, events or channels, of its own kind,
  each with its handle, a Follow button and an ✕ that turns it down for
  good; See all opens every one, in the same rows, in a dialog. A
  related post says why, from what people did here, with no model and nothing
  tracked.
  Related photos are a grid of up to nine pictures, with up to three
  other posts under it, each row its text alone. See all
  steps through every one, up to a hundred, by how related they are, in
  the light box a collection opens in. Needs Anahita
  Services v1.16.2; the Follow buttons, the ✕ and See all on similar
  profiles, v1.16.5.
- **What counts in related posts:** a Tune button on Related posts opens
  sliders for why posts go together, in the same collections, cited
  together, citing the same posts, the same rare hashtags, the same
  location, as What counts does for recommendations. They change only the
  related posts you see. Needs Anahita Services v1.16.2.
- The light box says where its posts come from, atop it: a collection's
  title, or "Related to:" and the post's title, in place of the post's own title,
  which is beside it already.
- **Keyboard and screen readers:** a ring shows where the keyboard is on
  every button, link and tab, and the caret in a field; "Skip to content" comes first on every
  page; a field's error, loading and alerts are said by a screen reader;
  every button and link has a name, a photo with no description by its
  post's title. Somebody who asked their device for less motion sees none,
  and somebody who asked it for more contrast (Increase contrast on macOS
  and iOS) gets the colours of the palette they chose made readable as
  text.
- **Word filters,** in Settings › Content: words and phrases you would
  rather not see, each filter with its name, the places it applies, what
  it does and when it ends. Warn folds a post to one line, "Filtered:
  Spoilers", Blur blurs its photos and videos, and Hide leaves it out.
  **Filter**, in the menu of a post or a reply, puts that post in one of
  your filters, or a new one.
- A timeline's light box has a link on top of each post, in its corner,
  to the post's own page.
- Add to collection and Add to timeline offer every channel, group and
  event you are an admin of, beside your own profile, each with its photo
  (an event, its date) and name in the select at the top.
- The Bluesky card has **Import followers**: whoever follows your Bluesky
  account, or a channel's, becomes a follower here too, the 1,000 who
  followed most recently, without a notification for each. **Import
  following** is the follows import as before, now a button of its own
  beside them, and Disconnect is the first of the three. While an import
  runs, the card shows how far it has got ("150 of 315"), also after you
  leave the page and come back, and you get a notification when it ends.
  The numbers are the active followers Bluesky lists; its own count, which
  takes in deactivated, deleted and suspended accounts, is said beside
  them.
  Needs Anahita Services v1.16.2.

### Changed

- See all on Related posts turns into a spinner while every related post
  is read, until the light box opens.
- Profile photos in notifications are 48 pixels on the Notifications
  page and 40, MUI's own size, in the bell's popup, on every screen.
- Every notification is as high as the next: + Follow back and Reply are
  a small button at the row's end, after the time on a mobile, and the
  words two lines at most.
- **View,** first in a post's menu wherever it is, in a feed, on a card,
  in a collection or a timeline and in the light box, goes to the post's
  own page. It has one icon wherever it is, a page with an eye.
- Delete is the last item of every menu, in red.
- A timeline's card lights up whole when pointed at, its ⋮ in its corner.
- A line between the rows of Cited by, Related posts, similar profiles
  and an article's citations, as between a card's other parts.
- What counts in your recommendations has five sliders, the reasons that
  change most what you are suggested, in place of twelve: people you
  follow follow or cite them, they post about what you post about, you
  liked their posts, and they follow you. The others count as the server
  sets them.
- Explore, Recommendations and Channels have only their titles at the
  top, with no line under them.
- People and groups are one list each, on their pages and on Explore:
  those on this server first, then those from other servers, each with
  its whole handle, its server's name included. People had Local and Remote
  tabs; groups on other servers were on no list, and now are when
  somebody here follows them. An administrator no longer sees a "Joined"
  date on a profile from another server. Needs Anahita Services v1.16.2.
- A timeline's light box has **View** on each card, where there was
  a link icon. The photo theatre and a collection's viewer have none any
  more: closing them shows the post. Copy link is in Share.
- A collection's viewer has no Home button in its bar any more: Close
  leads back, and the app's own menu is a step away.
- A photo post's **Slide show** slides each photo in from the side, as
  its carousel does, in place of a slow fade, and a finger or a trackpad
  moves it too. It is in the address (`?slideshow=3`), so an address sent
  opens it at that photo.
- **Cited by** has its own icon, lines joining into one, in place of the
  link icon a post's own links have; **Citations**, at the end of an
  article or a topic, has its mirror, one line splitting into many.

### Fixed

- The slide show shows a photo from before this platform, which may have
  no large copy, at the next size down, as the light box does, and not
  as a broken image.
- **The composer** sits close above a link's preview, as it does above a
  photo or a video, with no empty lines between them.
- The Administering tab of Groups and Channels lists only what you look
  after. It listed every group or channel. Needs Anahita Services v1.16.2.
- The Following tab of Groups lists only the groups you follow, here and
  on other servers. It listed every group. Needs Anahita Services v1.16.2.
- In every list, a long name is cut short before the buttons at the end
  of its row (Follow, Unblock, Undo), in any language. It could run under
  them, as in a post's Interactions.

## v1.8.0 Birth, 2026-12-12

Works with Anahita Services v1.16.0 or later.

### Added

- Events from other servers: one kept from the fediverse has an event's
  page, its organiser as its host and its server under About, leading to
  its page there, which says where it is held. It has no tabs, since
  nothing is posted on it here. Needs Anahita Services v1.16.0 or
  later.

### Fixed

- In a list of profiles, a handle ran into "· Follows you", with no space
  before the dot.

## v1.7.0 Birth, 2026-12-11

Works with Anahita Services v1.15.0 or later.

### Added

- Groups on the fediverse: a group's settings have a Federated tab, where
  its admins let people on other servers find, follow and post in it,
  with what goes out and what stays here said beside the switch. A group
  from another server has a group's page, its posts under their authors,
  and its followers post in it from there. Needs Anahita Services that
  federates groups.
- A view in the address: a profile, a collection, a timeline or a post
  of several photos opens in the view its address names
  (`?view=columns`, `?view=timeline`, `?view=grid`), and choosing a view
  puts it there, so a link sent on opens as its sender saw it.
- Add timeline asks its order, Newest first unless Oldest first is
  chosen, for a story told from its start; a timeline made from Add to
  collection is newest first too. A draft timeline's Edit form asks it
  again, and its page's order button still turns it over.
- The lightbox in the address: a post's page, a profile's posts, a
  collection or a timeline opens the lightbox on the post its address
  names (`?lightbox=183125`, with `&photo=2` for a later photo), and
  opening it, stepping and closing it change the address, so a link sent
  on opens on that post.
- A profile on another server that says no to your follow tells you, in
  your notifications ("Photography didn’t accept your follow"). Needs
  Anahita Services v1.15.1 or later.

### Changed

- A person's feeds are a Feeds tab on their profile, as their collections
  and timelines are: the feeds they made that you may see, and all of
  yours on your own, where the + adds one and Arrange your home puts
  Home's feeds in order. The form is a dialog. The Feeds page and Feeds in
  the menu are gone; their addresses lead to your Feeds tab. Needs Anahita
  Services with `oid` in `GET /feeds/discover`.
- Add to timeline, in a post's menu, has the icon the Timelines tab has.
- Search has no tabs: what to show (All, Posts, Media, Profiles or Feeds)
  is a select in its options, and a search makes one request, not six. One
  that finds nothing offers the others that would, with how many. On a
  desktop, Show, Sort by and the distance are in the search's bar, with
  More options beside them; and the bar says how many the search finds.
  Adjust, in the search options, is "Adjust ranking algorithm".
- The app says the fediverse and ActivityPub servers where it said
  Mastodon: the Federated tab is "Fediverse (ActivityPub servers)", Share
  offers "Post on the fediverse", and examples use `social.example`.
- People's header has no line under its title; its tabs say whose list
  each is.
- "Open in the lightbox" is "Lightbox".
- A post's page stands 16 below the app bar on a desktop, its cards with
  every corner round, where other pages meet the bar.

### Fixed

- A photo refused because you may no longer post where it goes says so:
  "You don’t follow this group any more" in a group on another server,
  "You can’t post here any more" elsewhere, not "This photo was not
  uploaded".
- A group from another server has no Events tab, where it said the
  events could not be loaded: events do not come from other servers yet.
- A search failed now and then on a busy server and asked to be tried
  again. Needs Anahita Services with `GET /search/counts`.
- On a desktop, the top of search's bar, Show and Sort by, was under the
  app bar once the page scrolled.
- A page's first card, a profile's cover among them, meets the app bar
  with square top corners, so the bar no longer cuts them however round
  the corners are.
- A hashtag's and a location's tabs, Most recent and Most relevant, stand
  16 under the card above them on a desktop, with its corners, and a
  location with no address keeps no empty room for one.

## v1.6.0 Birth, 2026-12-09

Works with Anahita Services v1.14.0 or later.

### Added

- Collections and timelines from other servers: on the profile of
  somebody on the fediverse, a Collections tab and a Timelines tab when
  some of theirs are kept here, each read-only, as their server has it.
  Needs Anahita Services that receives them.

- Auto-generated timelines: Add timeline's **Auto-generate** gathers into
  a new draft timeline the posts with the hashtags or locations chosen,
  of the kinds chosen, posted between a start and an end, counted as the
  terms change, at most 100, newest first. Its fields are the custom feed form's own.
  Needs Anahita Services with auto-generated timelines.

- **Timelines:** posts down a line of dates, each with its date as
  precise as it is known, a year, a month, a day or a day and time, and
  a caption of the curator's, as a gallery's wall card. Add to timeline
  is in a post's menu; a post goes in at its own date. A card's ⋮ has
  Edit, for its date and caption together, in that timeline alone;
  Reset, back to the post's own date with no caption; and Remove. After
  a change, the cards glide to their new places. A profile has a Timelines tab. A timeline's page shows
  each post as a small card,
  alternating on either side of the line on a wide screen, the dates
  across from them, or down one side on a mobile. A card opens the
  timeline's light box, a carousel: the card on show, its picture large, its neighbours
  faded at the sides, and under it a line of dates with a thumbnail for
  each post, moved along with the arrow keys, by swiping or dragging
  with a finger, a mouse or a trackpad, or by pressing a thumbnail. Oldest first or Newest first, a button on the page
  for whoever may change it, turns the order over. Needs Anahita
  Services with timelines.

### Changed

- The light box moves from one post to the next as it moves from one
  photo to the next: the post slides away and the next one slides in,
  rather than appearing all at once.
- A profile's Collections and Timelines tabs begin with a card, the
  kind's icon and name, in place of the Drafts card; its + is Add
  collection or Add timeline. Their dialog says what a collection or a
  timeline is, asks for a title, a description and who can see it, and
  says above its buttons that a new one is a draft only its maker sees
  until it is published. The viewer's drafts are first in the list, and a
  new one opens its page.
- On a mobile, a collection's page has no button to open its posts in the
  light box; a card's picture still does.
- The Draft chip is amber, to be seen at a glance.
- Remove from collection is now **Remove**, in a post's ⋮ on a
  collection's page.
- Nothing goes in a profile's collections and timelines without its
  consent: only the profile and its admins make and fill them. In
  Settings › Permissions, a profile may let its followers add posts,
  each approved first. A follower's post shows **Waiting for approval**
  in Add to collection; whoever looks after the collection is told, and
  sees **3 waiting** on its page, with Decline and Approve on each, as
  in the notification. An approved post says **Added by** and their
  name, and they may take it out.
- A timeline's icon is a line of events, no longer a rising chart.

### Fixed

- A collection's Edit form no longer asks for a description; its title
  is enough.

## v1.5.0 Birth, 2026-12-08

Works with Anahita Services v1.13.4 or later.

### Added

- A collection can be narrowed by its posts' tags. Narrow, a filter icon
  on the collection's card, opens a dialog that gathers their locations,
  on a map of their own, their hashtags and the people they name;
  choosing one or several keeps only the posts that have them all, in
  the page, and says how many stay; a line under its title says where
  the tags come from. View, in a tag's menu (a long press on a mobile),
  opens its own page. Needs Anahita Services with `include=tags` on a
  collection's posts.

### Changed

1. **A collection's two views each do one thing.** Side by side is the
   collection itself: its posts on the left, its replies first on the
   right, then Locations and Cited by. Masonry is its posts alone.
2. **On a mobile, a collection has tabs** right under it: Posts, then
   Replies, Locations and Cited by, swiped between as on Home, so
   replying no longer means scrolling past every post.
3. **Back to top** on a collection's page, as in a feed.
4. **A collection is read in the lightbox, every post of it:** a card's
   picture, title or words open it, and so does a new button on the
   collection's card, at the first post. Notes and articles are no longer
   passed over. In the lightbox, a post with words alone shows its link's
   card, the post it quotes and, for long writing, the larger type and
   citations of its own page, beside its replies, Locations and Cited by
   as a photo is; on a mobile it is a card to read, swiped to the next
   post. The lightbox's bar names a post by its words, not its Markdown.
5. **A long address in a post is drawn short:** its site and the start
   of its path, then "…"; the link still goes to the whole address, shown
   when pointed at.
6. **+ Follow back in a notification is smaller,** in the popup and on
   the Notifications page.

### Fixed

- **The lightbox no longer shifts sideways** stepping from a long post
  to a short one, where scrollbars take room (a Mac with a mouse).
- **The lightbox's left edge is no longer cut off** on a narrow screen:
  its bar's Home button stood 4 pixels past the edge.

## v1.4.1 Birth, 2026-12-08

Works with Anahita Services v1.13.0 or later; v1.13.2 for Download in
search, a hashtag's and a location's lists.

### Changed

1. **Download is in a post's menu, wherever it is**: in a feed, a
   profile's lists, search, a hashtag's or a location's list, the
   lightbox and the post's own page, for a photo, a video or a sound its
   author lets people download. A post of several photos lists each. It
   was a button on the post's own page alone; a visitor, who has no
   menu, still has the button there.
2. **A collection's posts are on the left**, side by side, and its
   replies, Locations and Cited by on the right, as a post's own page
   has them.

## v1.4.0 Birth, 2026-12-08

Works with Anahita Services v1.13.0 or later.

### Added

1. **A picture full screen, on a desktop**: a button at the top right of
   the lightbox puts the picture alone over the whole screen; the arrows
   still step through, and Esc comes back.
2. **A photo post embedded in an article opens in the lightbox** when its
   picture is pressed, larger and zoomed into, as a reply's pictures do.
3. **A cover photo can be seen larger**, as the profile photo can: pressed,
   or from View in its menu for whoever may change it.
4. **Profiles offered while writing**: `@` and a few letters offer the
   people and groups whose handle or name has them, here and on other
   servers, whom one follows first among those alike; one tap or Enter
   puts the whole handle in. A whole handle with its server, not known
   here yet, is looked up on its server.
5. **A channel, a group or an event mentioned tells its admins**, or an
   event's hosts: "Naomi mentioned Rocinante in a post".
6. **A picture alone in the window, on a desktop**: ⓘ over a picture in
   the lightbox, or `I`, hides the post beside it, and the picture has the
   browser's window; what is over it fades while the mouse is still. It
   stays so while stepping through, and ⓘ or `I` shows the post again. `F`
   is full screen, and Esc steps back one level at a time.
7. **A picture's focal point**: tap where the subject of a photo, a cover
   or a profile photo is, and every crop of it keeps that in view, in
   feeds, cards and link previews. A photo's is set with the button at
   its corner while writing or in its post's Edit, and a profile photo's from
   Focal point in its menu. Mastodon's and Pixelfed's points are kept
   both ways.
8. **A cover is dragged into place**: up or down over the band, at once
   after it is uploaded, or any time from Reposition in its menu; Save
   keeps it, Cancel leaves it as it was.
9. **Collections** (roadmap row 66): posts gathered and put in order, a
   post of their own with a title, a description and a cover. A profile
   has a Collections tab, and a collection's page says how many posts it
   holds and shows them, in its order, as their cards, beside its locations, what cites it and its
   replies, or alone in three columns; a post in one lists it under Cited
   by. "Add to collection" in a post's menu puts it in one, or in a new
   one made there. **Arrange** in a collection's menu drags its posts
   into order, by a handle, with a finger, a mouse or the keyboard; Save
   keeps the order. **Pin to Collections** in a collection's menu puts it
   first in its profile's Collections tab, marked Pinned, up to six in the
   order pinned; apart from Pin to profile. **"Worf added your post to
   Mornings aboard"** tells somebody their post was put in a collection,
   under Reposts, quotes and collections in what one is told about. On a
   collection's page a picture opens the light box, which steps through
   its pictures and videos in its order.
10. **Remove from collection** in a post's ⋮ on a collection's page, for
    whoever looks after it and the post's author. **Add to collection** on
    a group's post offers the group's own, first, to whoever may add
    there, and one's own in a select.
11. **An article or a collection with no cover** shows the same place to
    put one as a profile has, a band the size of a cover with its icon,
    in place of a thin line.
12. **More room for a collection's replies**: beside its posts, its
    details and replies take half the page, its posts the other half;
    alone, a collection's posts are in three columns. A Locations map is
    wider than tall, by the golden ratio, in place of square. The two
    layouts are called **Side by side** and **Masonry** there.
13. **A post of several photos, seen in more ways**: on its own page, the
    carousel, Masonry or Grid, chosen at the foot of the post and kept
    for every photo post, and a Slide show of them over the whole
    screen. A photo pressed opens the lightbox at that photo.
14. **Draft collections**: a new collection, made in Add to collection
    with who can see it, or from the + of Drafts in a Collections tab, is
    a draft that only its maker sees, until **Publish** on its page.
    Add to collection marks the drafts, and lists first the collections
    that suit the post, marked **Suggested**.
15. **Take a post of yours out of a collection from Cited by**: a
    collection's row there has a ⋮ with Remove from collection.
16. **Several posts put in one collection, told once**: "Worf added 3 of
    your posts to Mornings aboard".

### Changed

1. **Unsaving from Saved is the bookmark,** filled since the post is
   saved, in the card's row with the others; pressed, it unsaves. A post's
   menu says **Unsave**, not "Remove from saved".
2. **Cited by is shown only when something cites the post,** on its page
   and as a tab in the lightbox, and not as an empty card.
3. **Add location is in a profile's and a post's menu,** and the
   Locations card shows only when there is a location, here and as a tab
   in the lightbox, rather than an empty card with its button.
4. **Every location's row is as tall as the next,** its address on one
   line, cut short, and **×** takes it away, as it does an admin.
5. **The cards beside a profile or a post have an icon before their
   title,** small and grey, the one the app shows for that thing
   elsewhere: About, Admins, Photos, Locations and Cited by.
6. **Remove from collection asks first,** saying that the post is not
   deleted.
7. **Cited by says what kind of post each is,** before who wrote it:
   "Photo · Rastin Mehr".
8. **A photo too heavy to send is made lighter in the browser** in the
   composer; one that cannot be, as a HEIC the browser cannot read, is
   said to be too large and not sent.
9. **A photo post's pictures are final once posted.** Edit shows them
   with the words, where what each shows and where its subject is can be
   changed, but none added, taken out or moved, and they are shown there
   alone, not over the form as well; for other pictures, the post is
   deleted and posted again.
10. **A post with nothing beside it is in the middle of its page,** on a
    wide screen, in place of two thirds at the left; the column at the
    right is there only for its Locations or Cited by.
11. **A post's title on a card stands apart from its text**: 18 pixels
    and semibold, over text of 16, Material UI's own, at one size on a
    desktop and a mobile.
12. **Roboto is the app's typeface,** Material UI's own, in place of
    Helvetica: with weights between regular and bold, and served from
    the server itself, not a font service.
13. **A post's title in the lightbox is semibold,** beside its picture as
    on its own page, not large and light, and over it on a mobile.
14. **Photos laid out in Masonry or Grid have round corners,** as cards
    do, with one even gutter between them and around them.

### Removed

1. **Edit photos,** in a photo post's menu: its descriptions and focal
   points are in the post's Edit now.

### Fixed

1. **Zoomed into a picture, its buttons stay in their corner** as it is
   panned, rather than scrolling away with it.
2. **A handle on another server stays a handle in a long post**: with
   its server after it, it became a link to write an email to, as it
   was typed or when a draft was opened again, and so no mention.
3. **A Bluesky handle names that profile**: a handle ending in
   `.bsky.social` linked to whoever here has the name before its dot.
   It is linked whole now, and Bluesky profiles are offered while
   writing, as the others are.
4. **A post found by search, or under a hashtag or a location, has its
   whole row under it**: Like, Reply, Repost or quote, Share and its
   Interactions, as in any other list of posts; there was only
   Interactions. A post liked or reposted already shows so, with
   Anahita Services v1.13.1.
5. **A post's row fits a narrow card**: in three columns, its last
   button, Interactions, was cut off at the card's edge.

## v1.3.15 Birth, 2026-12-05

Works with Anahita Services v1.10.0 or later.

### Fixed

1. **Somebody on another server, mentioned in a post, links to their
   profile**: a handle with its server opened an email to that
   address. It now opens their profile here, or, when this server does not know them
   yet, a search that offers to look them up.

## v1.3.14 Birth, 2026-12-05

Works with Anahita Services v1.10.0 or later.

### Added

1. **Reports sent to the server a post is from:** reporting a post or a
   profile from another server on the fediverse, a tick, "Also tell
   mastodon.social", sends the reason and the words there as well, never
   the reporter's name. A case says where a report was sent. Needs Anahita
   Services v1.10.0.
2. **Reports from other servers:** a case shows the server that reported
   it, and "Reported by another server" as its reason, one to filter the
   list by.
3. **Reports sent to Bluesky:** reporting a post or a profile from
   Bluesky, somebody whose own Bluesky account is connected may tick "Also
   tell Bluesky". It is sent from their account, as Bluesky has reports
   made, and the line beside the tick says Bluesky's moderators see it is
   theirs.
4. **Verified domains:** a person, a group or a channel can prove it holds
   a domain by a DNS record, from the Domain card in its settings, and is
   then shown with a tick after its name, the domain in its tooltip and in
   the About card. Gone a week, the tick comes off and its owner is told.
   On the fediverse the domain is a link on the profile, and the card gives
   the link to paste on the site so that Mastodon ticks it too. Needs
   Anahita Services v1.10.0.

### Changed

1. A channel's website is ticked in its About card only when its host is
   the channel's verified domain, as any profile's is.

## v1.3.13 Birth, 2026-12-05

Works with Anahita Services v1.9.10 or later.

### Added

1. **Home's tabs on a mobile stay at the top, and a swipe changes them:**
   the row of feeds is held under the top bar as the feed is scrolled, and
   a quick swipe across the feed, left or right, opens the next feed or the
   one before. Not from the screen's edges, where the phone's Back is, nor
   on photos that scroll sideways, players or fields.
2. **Camera details:** a photo's page can say how it was taken, the camera
   and lens, focal length and its 35 mm equivalent, aperture, shutter, ISO,
   flash and when, in one line under the picture that opens the rest, and
   "Taken on" beside "Posted on". Only for those who turn on Settings ›
   Privacy › "Show camera details", off until then; never where a photo was
   taken. Inspired by projects such as Flickr, whose photo pages say how
   each photo was taken. Needs Anahita Services v1.9.10 or later.
3. **Refusing servers from a file:** in Server settings › Federated ›
   Refused servers, the ⋮ holds Import, for a list shared as Mastodon's CSV
   or one name a line, and Download, the list as the same CSV. A file is
   looked at first: a dialog says how many it would refuse, how many are
   refused already and what is left out, and nothing changes until Refuse.
   Needs Anahita Services v1.9.10 or later.
4. **Sign-up rules:** a tab of the administration area for email domains
   and addresses to refuse sign-ups from, or to send to approval, each with
   a note, and an address for good or for a while. Throwaway email services
   and domains that cannot receive mail are refused without a rule. Needs
   Anahita Services v1.9.10 or later.
5. **The approval queue, when many come at once:** each request shows its
   email domain and its network, with how many came from that network that
   day, and why it waits; tapping either shows only the requests from it.
   Requests are ticked and approved or rejected together, from a bar at the
   foot of the screen, and the queue is read as it is scrolled. Needs
   Anahita Services v1.9.10 or later.

### Changed

1. **"Server", not "site" or "instance":** what people read calls one
   Anahita this server, and the others, on the fediverse and on Bluesky,
   other servers or federated servers, in all five languages: Server
   settings, Refuse on this server, Posted: On this server or On other
   servers, Profiles refused here, and Refuse profile on a report. "Site"
   stays for websites, as a channel's, and where the browser is meant.
2. **Server settings › Federated has clearer tabs:** Refused servers,
   Refused profiles and Remote profiles, in place of Servers, Accounts and
   Profiles; on a mobile they scroll rather than wrap.
3. **Adding to a long list is a + at its top:** Sign-up rules, Refused
   servers, Refused profiles and OAuth clients, as Invites has it, so it is
   there without scrolling to the end of the list.
4. **Import says what a file may hold first:** in Refused servers, Import
   opens a dialog with the columns read and an example, for somebody
   making their own list, before a file is chosen.

## v1.3.12 Birth, 2026-12-01

Works with Anahita Services v1.9.7 or later.

### Added

1. **Explore's Posts tab, first among its tabs:** what people who chose to
   be discovered wrote, on the server and on others, in one list, once
   others answered it, newest first and never ranked; somebody signed in
   is not shown their own posts nor what they follow. Laid out as their
   feeds are on Home, in columns or one column, as chosen there. Needs
   Anahita Services with `GET /feeds/explore/items` (v1.9.6 or later),
   and posts from other servers v1.9.7; without it the tab is not shown.

### Changed

1. **Explore shows only profiles and events filled in:** people, groups
   and channels with a profile photo, and a bio or a cover photo, and from
   this server at least 3 followers (`EXPLORE_PROFILES_MIN_FOLLOWERS` in
   the services); events with a picture and a description. A tab with
   none is not shown. The People page still lists everybody who chose to
   be discovered. Needs Anahita Services with `explore=1` on its lists
   (v1.9.6 or later).

## v1.3.11 Birth, 2026-11-30

Works with Anahita Services v1.9.5 or later.

### Added

1. **Search engines, in Settings › Privacy:** a switch for whether search
   engines may index a profile and its posts, for people, groups, events
   and channels. Off for people who sign up from now on; nothing is hidden,
   only search engines are asked not to index. Needs Anahita Services with
   `PATCH /:id/search-engines` (v1.8.1 or later).
2. **Your media in your own Photos and Videos tabs:** what you put up from
   the article editor is listed there for you alone, marked "In your media
   only", to edit its alt text or delete it. Needs Anahita Services with
   `library_only` in its lists (v1.8.1 or later).
3. **A site's own timeline:** a feed of Everyone with Posted: On this site
   needs nothing else, and shows everything written on the site, newest
   first; shared, it is the site's public timeline. Needs Anahita Services
   v1.8.1 or later.
4. **Feeds at readable addresses:** `/feeds/12-arts-design`, its name after
   its number, and `/?feed=12-arts-design` for one open as a tab of Home.
   `/feeds/12` and an address with an old name still open it, and are put
   right. Needs Anahita Services v1.8.1 or later.
5. **Following and answering from another server's page,** both ways. A
   page on Mastodon or Pixelfed sends somebody from here to
   `/authorize_interaction`, which opens what they were on, signing in first
   if need be. A visitor from another server sees + Follow on a profile on
   the fediverse, and an icon under a post of one: they give their handle,
   kept in their browser, and are sent to their own server's page for it.
   Needs Anahita Services v1.8.1 or later.
6. **Find by name, in a profile's followers and following:** a search box
   under the tabs narrows the open list, with Latest or Oldest beside it.
7. **An audio post's own player:** the cover with a round play button,
   and the sound's waveform as the progress bar, tapped or dragged to go to
   a place, with the time played and the time left. One sound plays at a
   time, and a cog on the player sets the speed, 1×, 1.5× or 2×, for every
   sound. The waveform needs Anahita Services v1.9.0 or later; a sound
   posted before has even bars.
8. **A cover for an audio post:** Add cover in its ⋮ menu, and Change or
   Remove it there. Without one, the player shows the picture the file
   carried, or the author's profile photo.
9. **A cover for a sound in the composer:** Add cover beside the sound
   recorded or chosen; it goes with the upload, so Bluesky and the
   fediverse show it from the first moment.
10. **Explore:** what there is on a site, for somebody deciding whether to
   join, in the left menu: people, groups, events, channels, hashtags and
   locations, each tab shown only when it has something in it. People, on
   Explore and the People page, in two tabs, Local and Remote, only those
   who chose to be found. Each tab has its own address, Local and Remote
   too: `/explore/people/local`. Signed in, Explore leaves out you,
   whoever you follow or muted, and servers you blocked, in People, Groups
   and Channels; the People page and
   search keep everybody. Needs Anahita Services v1.9.5 or later.

### Changed

1. **An article's cover is the shape of a link card,** 1.91 to 1, on its
   page, in lists, in feeds, where it is embedded and where it is chosen,
   in place of a profile's wide band: its author sees it as it is shown on
   Bluesky, Mastodon and wherever its link is pasted. Nothing is stretched:
   a picture of another shape is cropped to its middle, as cards do.
2. **Inviting people to follow a group or an event lists only those who
   could follow it:** your followers who follow it already are left out,
   and anybody with an invitation waiting, or who declined lately, is
   greyed, with why. Cancel and Invite share the foot of the dialog, and it
   keeps its height as you search. Needs Anahita Services v1.9.0 or later
   (`/socialgraph/:id/invites/candidates/`).
3. **A note going to Bluesky holds 300 characters,** Bluesky's own, in
   place of 500 with a warning at 300: it goes there whole, never cut with
   a link back to the rest here. Longer words are split into a thread, as
   past 500 before.
4. **An article's words are a little smaller on its page:** 17 px on a wide
   screen and 16 px on a mobile, as every post is there, where they were
   18 px; the room between their lines stays.
5. **A sound is listened to before posting in the same player:** recorded
   or chosen in the composer, with its waveform, measured in the browser,
   in place of the browser's own player.
6. **Recording shows its waveform as you speak:** in the composer, the
   player it will be, with a red stop button and the waveform growing in
   red, in place of a red dot and the time.
7. **Recording asks the microphone for more:** stereo, its gain control
   and noise suppression on and echo cancellation off, at 128 kbit/s; and
   its waveform is drawn on a decibel scale, so that an ordinary voice
   fills it.
8. **An audio player's speed is behind a cog on the player,** not in the
   post's ⋮ menu.
9. **The left menu is in groups, a line between them:** Home, Feeds and
   Saved; Explore, Recommendations, People, Groups, Events, Channels,
   Hashtags and Locations; Administration and Settings; About, Support and
   Legal; then Customize and Sign out, last.
10. **The home page leads to Explore:** under "Have a look around", Explore
    and About this server, then Support, Terms and Privacy, in place of
    nine tiles; and the card of the networks says "On the fediverse and
    Bluesky", following people on federated servers without leaving this
    one.

### Fixed

1. **The logo has no white ring round it** in a mobile's top bar: the
   circle it sits in was filled white, and showed through the clear margin
   of its image.
2. **A picture put in an article stays when the text is pasted or a
   hashtag typed:** it was left selected, and whatever came next took its
   place, out of sight above on a mobile. The caret now goes on a new line
   under it, and nothing typed or pasted ever writes over a picture.
3. **An article goes to Bluesky and the fediverse with its cover:** it was
   sent the moment it was made, before its cover was added. One with a
   cover is now saved as a draft, given its cover, then published.
4. **A feed turns to "Any of these" when a second kind is added:** a feed
   of chosen profiles given keywords later kept "All of these", and showed
   only the posts from those profiles that also held a keyword.
5. **The ✕ of the long composer, the media library and the lists' dialogs
   sits 16 px from the edge,** in line with what is under it, as the short
   composer's does; on a mobile it was 4 px from it.
6. **A message at the foot of the screen on a mobile** ("All marked as
   read") is the screen's width, 8 pixels in from each side and 8 above the
   bar, no longer a short box over the bar's icons.
7. **A post's audience sits in line with its time:** on a mobile, where
   it takes a line of its own under the time, the globe begins where the
   time and the name do.
8. **A photo just taken as a sound's cover:** it is made ready as any photo
   is before it is sent, a camera's HEIC made a JPEG and its longest side
   2048 pixels, where it could be refused for its size and dropped without
   a word. A cover refused is now said, and the sound goes without it.

## v1.3.10 Birth, 2026-11-23

Works with Anahita Services v1.7.0 or later.

### Changed

1. **Reply on a notification leads to the post,** to be read before it is
   answered, and no longer opens a reply form under the notification.
2. **The Fediverse tab is called Federated,** in a person's settings, a
   channel's and the site's: it holds Bluesky as well as the fediverse,
   and "fediverse" is ActivityPub's alone. Its address stays
   `/settings/fediverse`, so that links to it keep working.

### Fixed

1. **The Feeds page's lists load their next page** as one scrolls: the
   page after the first was never asked for.
2. **The Following feed pages by what the server says,** `has_more` from
   Anahita Services v1.7.0, which no longer counts it.

## v1.3.9 Birth, 2026-11-22

Works with Anahita Services v1.4.0 or later.

### Changed

1. **Share on a mobile opens the phone's own share sheet,** with no
   dialog in front of it: the sheet has copying, email, messages and the
   Mastodon and Bluesky apps already. On a desktop, and for something that
   is not public, the dialog stays as it was.
2. **A reply's pictures open in the lightbox,** as a photo post's do: larger,
   zoomed into, and stepped or swiped through, with the reply's words and
   heart beside them. The arrows beside a picture are gone where there is
   nothing to step to.
3. **The lightbox on a mobile is the picture alone,** full screen, with a
   bar at the top and the writer, words and buttons at the bottom; a tap
   hides them. Swipe through the pictures, pull down or go back to close,
   double-tap or pinch to zoom. Reply opens the replies in a sheet over the
   picture, to read and answer there. Locations and Cited by are on the
   post's page; on a wider screen the lightbox is as it was.

## v1.3.8 Birth, 2026-11-21

Works with Anahita Services v1.4.0 or later.

### Added

1. **A bar at the foot of the screen on a mobile:** Home, Search, a new
   post, Notifications and your profile photo. The top bar keeps the menu
   and the site's logo. + posts to the profile on the screen when you may
   post there, and else to your own.
2. **Rounder or squarer corners.** The site's corners are set when the app
   is built, `REACT_APP_CORNER_RADIUS` and `REACT_APP_CORNER_RADIUS_MOBILE`,
   and under Customize somebody signed in may choose their own on a slider,
   by Material UI's names: none, sm, md, lg or xl (0, 4, 8, 16 or 24
   pixels). Reset goes back to the site's.

### Changed

1. **Flatter on a mobile.** Cards lie flat and square, edge to edge, with
   only a line between them. The bar at the foot is icons alone, lets what
   scrolls under it show through, and marks the open page; Home, tapped at
   home, goes back to the top. Colours in the menu is Customize now. The logo
   at the top is smaller, and a profile's buttons are smaller too. A post
   made on somebody else's profile or in a group says so in its author's
   line, "Rastin Mehr ▸ Sarah Noble", in place of a row of its own.
2. **Search's choices are in one dialog.** Above the results, one button
   says how the search is set and opens the order, the choices for "Most
   relevant" and the distance, full screen on a mobile, where they took a
   third of the screen.
3. **The layout buttons are plainer.** One column or several are two icons,
   the chosen one darker, with no outline beside the tabs' line.
4. **Smaller things on a mobile.** The bar at the foot leaves room for the
   phone's home bar when Anahita is opened from the home screen. A post
   inside a repost keeps its rounded box. A profile's Locations card adds
   with a plain + Add, and its rows have no line under the last. A
   profile's tabs sit right under its header. Notifications run edge to
   edge. The dots of a post's photos are on the photo, not under it.
5. **Rounder corners on a mobile.** Below 600 pixels the site's corners are
   `md`, 8 pixels, while a wider screen keeps `sm`;
   `REACT_APP_CORNER_RADIUS_MOBILE` changes them. One's own choice is for every
   screen. In Customize, Reset is at the top beside Close, once
   something is chosen, and the sheet stays clear of the phone's home bar. Lists of people,
   groups, events, hashtags, locations, feeds and saved posts have no gap
   under their heading or between their cards, only the cards' lines; so do
   search's results, a hashtag's and a location's posts, recommendations,
   and every tab of a profile, and the cards run to both edges of the
   screen. The filters of Events keep the cards' 16 pixels from its sides. A
   card's buttons have more room under them, so that they read as its own
   and not the next card's.

### Fixed

1. **A post on the screen twice shows one like.** Liking a post in a repost
   left the same post below it unliked, and liking that one then failed. A
   like or an unlike now changes every copy of the post, and one the server
   already has is shown as liked.

## v1.3.7 Birth, 2026-11-18

Works with Anahita Services v1.4.0 or later.

### Added

1. **A reply opens its own page,** with what it answers above it and its
   replies under it: from its time, a link that can be opened in a new tab
   or copied, and from a click on its words, as a post's card opens.
   Selecting its words to copy them opens nothing, nor does a click on a
   link, a name or a button in it.
2. **Admins' usernames:** under each name in a profile's admins card and
   in Settings › Admins.
3. **Likes, on your own profile:** a tab after Tagged with the posts you
   liked, the latest liked first, seen by you alone, as on Bluesky. Needs
   Anahita Services v1.4.0.
4. **A site's own layout of feeds and profiles:** `REACT_APP_FEED_VIEW=columns`
   starts them in columns on a wide screen, until a visitor chooses.
5. **Your own theme, step by step,** in `docs/customising.md`: your logo,
   colours, home page and join and contact pages, then build.

## v1.3.6 Birth, 2026-11-16

Works with Anahita Services v1.3.4 or later.

### Fixed

1. **A mention of a channel, a group or an event leads to it:** a
   mention in a post links to the profile's own address, which finds
   whichever kind of profile it is. It led to `/people/name/`, a person's page that is not there.

## v1.3.4 Birth, 2026-11-16

Works with Anahita Services v1.3.4 or later.

### Added

1. **What you see of content warnings is yours to choose** (roadmap row
   122, phase 2): Settings › Content has Show, Warn or Hide for each kind.
   Hidden, a post is one line in a list, "Hidden: Graphic media", which
   opens it. Every kind starts at Warn.
2. **The administrators can give a post a content warning** (roadmap row
   122, phase 4): "Should have a content warning" among the reasons to
   report a post, and Content warning in its case's menu and in the menu
   of any post or reply, for a site administrator. Its author is told, and
   cannot take it off.
3. **Made with AI** (roadmap row 122, phase 5): a sixth kind, shown as a
   quiet line under the post, for everybody at first. A photo or a video
   that says it was made with AI makes the post Made with AI as it is
   chosen, with a line saying why; its author may take it off.
4. **Custom feeds of any, or all** (roadmap row 149): "Show posts that
   match: Any of these, All of these", once a feed asks for two kinds of
   thing: posts from Naomi, or anything tagged #ceres. A new feed starts at
   Any; the feeds already made keep All. Its sentence says "or" between them.
5. **Events hosted by a channel** (roadmap row 147, phase 5): a channel
   has an Events tab, as a group has, where its admins add one; "Hosted by
   a group or channel you follow" among the reasons an event is suggested.
6. **A channel's website feed in its settings** (roadmap row 147, phase
   4): On your site › Your website's feed, with Connect, which proves the
   site is yours in a dialog, and Disconnect, which keeps the posts it
   brought.
7. **Posting as a channel** (roadmap row 147, phase 3): a channel's admins
   post notes, photos, videos and sounds on it with the + button, as the
   channel; they alone see "Written by" and the admin's name under its
   posts and replies. Its Posts tab turns articles and topics on, and
   holds the downloads choice.
8. **Create channel** (roadmap row 147, phase 2): from + on the Channels
   page, as a group is made, with or without a website's feed (connecting
   one is a link on the form, for now). A channel's Privacy tab has a
   group's: who can see it, follow requests, who sees its followers, and
   whom it blocked; and it can be archived.
9. **Whose notifications** (roadmap row 146): Following on a profile you
   follow opens a menu to turn its notifications off or on, or unfollow;
   a new post's notification offers Turn off, with Undo. What you reply to
   or repost tells you of what the people you follow do there, and what is
   yours tells you of everyone.
10. **Blocking a server yourself** (roadmap row 152): Block server in the
   menu of somebody on the fediverse, with a confirmation that says what it
   does, and Blocked servers in Settings › Access, beside who is blocked
   and muted, to list, add and unblock them. Nothing from the server is
   shown to you, nor its notifications, and your follows with people there
   end.
11. **Who sees your followers and who you follow** (roadmap row 151), in
   Settings › Privacy, without making the profile more private: whoever can
   see it, or fewer, down to nobody else. The counts stay; a list kept from
   somebody says so calmly. For groups and events too.
12. **A passkey offered after signing in** (roadmap row 153): once, on a
   device that can hold one, to somebody who has none, "Sign in faster
   next time?", with Skip and Add passkey. Skip is remembered on that
   device; Settings › Security still offers one.
13. **Removing a follower** (roadmap row 150): Remove beside each follower
   in one's own list of followers, after a confirmation saying they are
   not told and may follow again. The server of a follower elsewhere is
   told to stop delivering.

### Changed

1. **One dialog for every access level** (roadmap row 155): who can see a
   post, a profile, its followers and following, and each permission are
   chosen in the same dialog, with each level's icon, name and whom it
   admits, in the same words everywhere ("Signed-in people", "Only me").
   A level not offered is shown greyed, with why.
2. **A channel's words say what a channel is** (roadmap row 147, phase 6):
   the Channels page, its Disable and Delete cards, and why a channel that
   is not public is not on the fediverse.
3. **Connect your website is now a step in a channel's settings**
   (roadmap row 147, phase 4): a channel is created first; the old
   /channels/connect address leads to Create channel.
4. **Websites are channels** (roadmap row 147, phase 1): the same profiles
   under a new name, at `/channels`, in the menu, recommendations, custom
   feeds, onboarding and the administrators' lists, in every language base.
   The old `/websites…` addresses lead to the new ones. Nothing else changes
   yet: a channel is still made by connecting a website.

### Fixed

1. **A new sound posted** is told in words, not as "other".
2. **Saving who may quote you, your reposts or your download default** no
   longer says it failed: the card read the person again by number, which
   people are not found by, and showed an error after every save.
3. **Remove never worked,** for a group's administrators either: the
   button sent nothing to the server. It removes now, the follower leaves
   the list, and the counts follow.
4. **A profile row with two buttons on a mobile** no longer squeezes the
   name to a letter or two: the buttons move to a line of their own.
5. **Authentications, in Settings › Security, on a mobile:** Sign out no
   longer sits over the words. Each sign-in shows the app and its status,
   then the browser, system and place, then when, with Sign out under them;
   this device is marked This device and comes first.

## v1.2.4 Birth, 2026-11-15

Works with Anahita Services v1.2.6 or later.

### Added

1. **Content warnings** (roadmap row 122, phase 1): a post or a reply can
   say what it holds, Adult content, Sexually suggestive, Graphic media,
   Non-sexual nudity, or Other in its author's words, from Content warning
   among its choices, or later from its menu. Wherever it is drawn, it
   shows the warning and View over its photo, GIF, video or sound, blurred
   behind it, and its words as they are, until the reader chooses to see
   it; a post of words alone, an article or a topic, has the warning over
   all of it.

2. **A GIF, a video or a sound in any note of a thread** (roadmap row 143),
   in the composer and in a reply: each note has GIF, Video and Audio
   beside Photo. The notes after a file are posted once it is ready, in
   order; the + button shows the files' progress together, and a file that
   cannot be posted stops the thread there, saying why.

3. **WebP, HEIC and AVIF photos** (roadmap row 135), in posts, replies and
   an article's cover: asked for by the pickers, and shown before they are
   posted, an iPhone's HEIC too where the browser cannot draw it.

4. **A site that offers less** (roadmap row 139): where the services' new
   `instance.json` leaves groups, events or websites out, they go from the
   menu, a group's Events tab, the recommendations and the buttons that
   make them; the kinds of post a site leaves out go from composers and
   profile tabs, as video did. Needs Anahita Services v1.2.6 or later.

### Changed

1. **One column or several, chosen apart for feeds and for profiles:**
   columns on Home no longer lay profiles out in columns too. Profiles
   start in one column; the feeds keep what was chosen before.

2. **Colors in the menu** shows the colours in use, the site's or those
   chosen, in one circle, as the picker shows each palette, in place of a
   palette's icon.

### Fixed

1. **A GIF or a video sent as a reply kept its words:** they were dropped
   on the way.
2. **A thread with a photo in a note after the first** is shown in a list
   as a thread, with all its notes counted.
3. **No pictures in a reply where the site offers no photo posts:** the
   whole reply form offered Add pictures on every site, and a reply with
   pictures, a photo post, was refused where photos are off.

## v1.2.3 Birth, 2026-11-09

With Anahita Services v1.2.3: the two are released together, with the same
version, from here on.

### Added

1. **A sound recorded in the composer,** where the site turns it on
   (`AUDIO_RECORDING`, off unless said). A microphone icon beside Audio
   records with the device's microphone, once the browser is allowed to:
   a red dot and the time while it records, Cancel and Done; then it is
   posted as any sound is. Any sound can be listened to before posting.

### Changed

1. **The boilerplate Terms of Service, version 1.1.0:** music, recordings,
   video, pictures or writing that belong to somebody else are not to be
   posted without a right to; nobody is to be recorded without their
   consent where the law requires it; and a Copyright section says how a
   rights holder tells the site, and what it does. Everybody is asked to
   accept the terms again. A site with its own terms adds the same.

## v1.2.2 Birth, 2026-11-08

A maintenance release of the web app alone, for Anahita Services v1.2.0.

### Fixed

1. **The composer no longer zooms on an iPhone.** Its words are 16 px on
   a touch screen, where Safari zooms into any smaller field as it is
   focused and the composer opened wider than the screen; 15 px on a
   desktop.
2. **A link in a thread's later note shows its card,** as in the first,
   and the card goes with the note.

## v1.2.1 Birth, 2026-11-08

A maintenance release of the web app alone, for Anahita Services v1.2.0.

### Fixed

1. **A thread's counts line up.** Each note's ✕ is on its name's line, as
   on Threads, so every note has the composer's width and its count ends
   where the first note's does.

## v1.2.0 Birth, 2026-11-08

### Added

1. **Videos from Bluesky and the fediverse play here.** Pressing play on
   one has it copied to this site, "Getting the video…" for a few seconds
   the first time, then it plays in the post, never from the other server.
2. **Audio posts.** An Audio button beside Video in the composer posts a
   sound: MP3, M4A, AAC, Ogg, Opus, WAV or FLAC, up to an hour. It plays in
   the post, with its cover beside it when the file has one, and a
   profile's audio posts are in its Audio tab.

### Changed

1. **A thread is written as it is read.** On a desktop, the composer joins
   its notes with one line, from the writer's profile photo down through
   each note's small one to Add to thread, and the composer's edges are an
   even 16 px all round.
2. **Add to thread is there wherever a post goes:** once a note has words,
   in the composer and in a reply. It waited for a full note, which on a
   post that stays on the site meant 8,000 letters.
3. **Photos in a thread's notes** (roadmap row 143): each note has its own
   Photo button under its words, and the first may keep its photos when
   the thread grows. The Photo, GIF, Video and Audio buttons are under the
   words, in line with them, not at the foot of the composer, and each
   note says who writes it, with its place in the thread ("2/3"). The
   words are a step smaller, at 15 px.
4. **Short posts of 500 characters** (roadmap row 144): a note, a reply and
   a photo's, video's or sound's words hold 500, as on Mastodon and
   Threads, a link counted as 23 however long; longer is a thread, an
   article or a topic, which keep 8,000. The count goes down as Bluesky's
   does, a number and a ring, which turns amber past 300 when the post goes
   to Bluesky and red past 500. An edit is held to 500 too.

## v1.1.0 Birth, 2026-11-08

### Fixed

1. **Inviting from People works:** the + led an administrator to a page
   that broke the app. It now opens the invitation form on the Invites
   page, whose own + is in its header, in place of a button at its foot.
2. **A profile's page shows that profile.** Moving from one profile to
   another, as from a notification, could lead back to the profile one was
   on, or show the first one's name and profile photo under the new address.
3. **A map's marker shows.** Its picture was broken: leaflet doubled its
   address.
4. **The cookie notice on a mobile** sits at the foot, above the + button,
   no longer over the logo.
5. **Dates are written in the language shown.** moment's locales had been
   given to a second copy of it, so dates were in English.
6. **A profile's posts, replies and reposts no longer skip a page.** A
   scroll could ask for the next page twice, and the list then fetched the
   one after it, leaving out twenty.
7. **Follow is offered only to somebody one has not blocked:** a post's
   menu asked of a field nothing sends, and offered Follow to somebody
   blocked, which the server refused.
8. **A quoted post's links are links,** not Markdown written out, and
   "&amp;" from another server reads "&", in the quote under a note and in
   every short excerpt of a post.

### Changed

1. **Somebody on Mastodon who approves their followers is asked** (roadmap
   row 130): the button says "Request to follow", then "Requested" until
   they answer there, as for a profile here seen only by its followers.
   It used to say Follow, and Following at once, before they had said yes.
   Opening such a profile reads it again from Mastodon when it is more than
   an hour old, so that a change there shows here.
2. **A reply reads as a Threads reply:** name, handle and when on one line,
   the words right under, then a heart and a reply icon, each with its
   number, in place of the word "Reply"; "Author" beside the post's
   writer's name; a thin rule between conversations; and the box under the
   post saying whom it answers.
3. **Search on a mobile is a magnifying glass** beside the bell; it opens
   the search box across the bar, with Back to close it. Recent searches
   stay on one line, a long handle cut short, its whole on hover.
4. **Lighter marks:** the line leading to a video kept on Bluesky has a
   light play icon, not a heavy triangle; the notifications bell is plain,
   not a second round picture beside the viewer's own; a profile photo seen
   larger is round, with a ring, as it is everywhere else.
5. **A conversation reads as one** (roadmap row 129): under each reply, the
   replies to it at the same width, joined by a line in the pictures'
   column, as Threads draws it; three in sight, then "Show the
   conversation"; a reply with more than one answer says how many more,
   under it. A reply's own page says, above it, the post and the
   reply it answers. Each reply still answers what it answered.
6. **A repost says it is one:** "Reposted" before when, in its header.
7. **A post's numbers show without opening it:** the reply button has its
   count beside likes and reposts, and somebody not signed in sees all
   three. In Interactions they are asked to sign in to see who, and a list
   whose people keep their profiles private says so, where both had read
   as an error.
8. **A reply sends on Enter,** on a mobile too, from the one-line box,
   which has no send button now, only the way to the whole form; Shift and
   Enter make a new line. Above a reply on its own page, the whole "Replying
   to" box opens what it answers.
9. **A thread reads as one** (roadmap row 126): in a list, a post its
   writer went on under shows the next note and "Show the thread" with how
   many notes it has; on the post's page their notes come first, flat and
   joined by a line, and everybody else's replies after them. Writing one,
   each note counts its letters against where the post goes (300 for
   Bluesky, 500 for the fediverse), "Add to thread" is offered when a note
   is full, and long words can be split into a thread in one tap.
10. **The Feeds page lists every feed one may see** (roadmap row 125), newest
   first: Everyone's, People you follow, Yours, or On your home, in its
   order; a page at a time as one scrolls, with a line to Search › Feeds.
   Edit, Delete and Share are in a menu on each row.
11. **The first page loads faster:** each page's code is fetched when it is
   first opened, maps only where one is shown, and only the language shown;
   what the first page loads went from 3,097 kB to 1,895 kB (935 kB to
   646 kB gzipped).
12. **A card's buttons are in its action row,** at its foot: the feed's
   page, the feed form, the group and event forms, an event's panel.
13. **Adding a feed is at `/feeds/add`.** `/feeds/new` leads there.
14. **Follow post** and **Unfollow post,** in a post's menu, in place of
   Get notifications and Stop notifications: following a post is hearing
   of its replies, as following a profile is hearing of its posts.
15. **A card's buttons are full width,** one or two of them, on every card
   (AGENTS.md, rule 2, 2026-11-08): easy to reach with a thumb,
   and in the same place on every card. A third action is in a menu: a
   feed's page keeps Add to home and Edit (or Copy), with Copy and Delete
   in its ⋮; a report's case keeps Open, with Remove as spam and Refuse in
   its ⋮. Dialogs and lists keep their own.
16. **The Feeds page's filter** is in its header card, and its line says
   it in nine words: "Feeds you build: your sources, your topics, newest
   first." A feed on one's home says "On your home", short enough not to
   wrap on a mobile.

### Added

1. **The app's icons** at fixed addresses (`icon-32.png`, `icon-180.png`,
   `icon-192.png`, `icon-512.png`), and a manifest that names it, for a site
   to replace with its own ([Customising](docs/customising.md)).
2. **Mute** (roadmap row 133), in a person's menu and in the menu of a post
   or a reply by somebody else: their posts, reposts and replies leave one's
   feeds and lists, and, ticked to begin with, their notifications; until
   unmuted, or for a day, a week or a month. Nobody is told. Settings ›
   Privacy › Muted lists them, with when each mute ends, and Unmute.
3. **Your data,** a tab of a person's settings (roadmap row 124): Download
   your data, moved there from Account, and **Bring your lists in**: who
   you follow, block and mute, and what you saved, from another Anahita's
   download or a file from Mastodon or Misskey. What is in the file is
   shown first, a tick for each kind; while it runs a bar says how far it
   has got; at the end, the list of what could not be brought in, and why.
4. **Somebody who moved** (roadmap row 124, part 2): the profile of
   somebody on another server who moved their account says "Moved to",
   with the new handle, and View new profile in place of + Follow. Whoever
   followed them is told they follow the new profile now, or asked to.
5. **Moving one's account** (roadmap row 124, part 3), under Settings ›
   Fediverse. Moving here: name the old accounts this one also is, then
   move from there, and the followers follow you here. Moving away: to an
   account that names this one, after proving who you are again; the
   followers follow you there, the posts stay, and this account shows
   where you went and no longer posts, follows or likes. Come back takes
   it back.
6. **A video from Bluesky shows as its poster,** with a play button that
   opens it on Bluesky, in place of a bare "▶ bsky.app" link.

### Removed

1. **The blogs page** (`/blogs`): not in the menu for a long time, and
   asking the server for something it no longer has.
