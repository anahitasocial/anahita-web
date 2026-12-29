# Architecture

[Documentation](README.md) › Architecture

How the app is put together, and how it talks to anahita-services.

## Contents

1. [Directory layout](#directory-layout)
2. [Talking to the API](#talking-to-the-api)
3. [Signing in](#signing-in)
4. [State](#state)
5. [Routes](#routes)
6. [What a viewer may do](#what-a-viewer-may-do)
7. [Translations](#translations)
8. [Styling](#styling)

## Directory layout

Everything is under `src/`:

| Directory | What it holds |
| --- | --- |
| `api/` | One module per API resource. Each returns axios promises; `index.js` sets up axios and exports them all |
| `actions/` | Redux thunks that call the API and dispatch the result |
| `reducers/` | Redux reducers, most of them made by shared factories |
| `store/` | The Redux store, with a development and a production version |
| `containers/` | Pages and components connected to the store, grouped by feature (`actors`, `media`, `replies`, `settings`, `auth`…) |
| `components/` | Presentational components with no store access |
| `routes/` | The route table and the four route guards |
| `permissions/` | What the viewer may do, mostly read from the server's answers |
| `languages/` | Translations, one directory per language |
| `assets/` | Themes: logo, home page (what somebody not signed in sees at `/`), left menu, styles and static pages |
| `statics/` | Files shipped with the app, including the Terms of Service and Privacy Policy |
| `proptypes/` | PropTypes shapes and matching default objects for the API's entities |
| `styles/` | Builds the Material UI theme from the active theme's `styles` |
| `constants/`, `utils/`, `middleware/` | Shared helpers |

## Talking to the API

All requests go through axios, configured in `src/api/index.js`:

1. **Base URL.** Every request is relative to `REACT_APP_API_BASE_URL`.
2. **Cookies.** Requests are sent with credentials, because the session is a
   cookie set by the API's domain.
3. **Key casing.** The API speaks `snake_case` and the app `camelCase`. A request
   interceptor converts outgoing keys, including form-data field names, to
   `snake_case`. A response interceptor converts incoming keys to `camelCase`.
   Code in the app never sees a `snake_case` key.
4. **Redirects** are not followed (`maxRedirects: 0`).

What each route takes and sends is in the services' API reference
(anahita-services `docs/api.md` and `docs/api/`, made from the code); to read
it, open anahita-services `docs/api/index.html` in a browser. It describes the
wire, in `snake_case`, not the `camelCase` the app sees.

A few documents come from elsewhere and skip the interceptors. For example, the
OpenID configuration goes through `api/publicClient.js`, which repeats the key
conversion itself.

## Signing in

The app never handles a password. Signing in is OAuth 2.0 authorization code
with PKCE, as the first-party client `anahita-web` (`src/api/session.js`):

1. **Sign in.** The app generates a random state and PKCE verifier, keeps them
   in `sessionStorage`, and sends the browser to the server's
   `/oauth/authorize`.
2. **Callback.** auth-service shows its own sign-in page, then redirects back
   to `/oauth/callback` with a code (`containers/OAuthCallback.jsx`).
3. **Session.** The app posts the code and verifier to the server's
   `/oauth/session`. The server exchanges them for tokens, keeps the tokens
   itself, and sets a session cookie. From then on, requests carry the cookie
   and the gateway attaches the access token on the way in.
4. **Viewer.** The app reads the signed-in person from `/oauth/userinfo`.

Signing up, accepting an invitation and confirming an email address are pages
on auth-service too. The app only links to them.

Four components guard routes (`src/routes/`):

1. **`AuthenticatedRoute`** sends signed-out visitors to `/auth`. It waits for
   the session check to finish first, so a signed-in person is not bounced on
   every reload.
2. **`CookieNotice`** (`components/CookieNotice.jsx`, drawn by `App`) says once,
   at the foot of the screen, that the site's cookies are only for signing in,
   and that without them nobody can; OK is its one button, since there is
   nothing to decline (2026-10-28). Its reading is kept in the
   browser (`localStorage`, `anahita-cookie-notice`), and it links to the
   Privacy Policy, whose Cookies section says the same.
3. **`AgreementsGate`** wraps the whole route table. It sends a signed-in person
   to `/agreements` when the Terms of Service or Privacy Policy has a newer
   version than the one they accepted; after that, to `/rules` when the
   server's rules have (roadmap row 102). The rules are the server's, read once
   from `GET /site` (`containers/site/useSite.js`, `useRules`, with its own
   client: no credentials, and language names left as they are). On their
   page (`containers/rules`) each is ticked in turn: the next zooms forward
   a moment after the one before is ticked, the keyboard following; for
   anybody not behind on them it is a numbered list to read. With
   `metadata.siteRules` false, nobody is sent: whoever installs Anahita makes
   its creator's pledge on auth-service's set-password page instead. `OnboardingGate` waits for both. The About page shows the
   server's promises first, from the same `GET /site`, with the way to
   `/rules` (`containers/about/Promises.jsx`). An administrator removes a
   person or a group as spam, at once, from its menu or from a report's case
   (`containers/moderation/useRemoveAsSpam.jsx`, asked once more), and
   refuses a profile from another server for the whole server, from the
   same places (`containers/moderation/useRefuseAccount.jsx`, with a reason;
   roadmap row 116): removing as spam is for profiles made here, and is not
   offered on one from elsewhere. A group's
   and an event's rules are written in a Rules tab of its settings
   (`actors/Settings/Rules.jsx`: at most ten, in order, picked from the server's
   suggestions or written; the server's own open in a dialog from there,
   `rules/SiteRulesDialog.jsx`) and listed in its About card
   (`actors/Read/useRules.js`). Every list of rules, here, on `/rules`, in
   the checklists and on the server's sign-up pages, is numbered when it has
   more than three (`utils/lists.js`). Following one, asking to, answering an event
   or accepting an invitation first asks for its rules, ticked one at a time
   in a dialog (`containers/rules/useRulesFirst.jsx`, `components/RulesChecklist.jsx`,
   which `/rules` uses too), unless the viewer agreed to the version they are
   at; the server refuses otherwise (409 `rules_not_agreed`). A new post on
   one asks the same when its rules changed since (both composers, with
   `useRulesFirst(actor, 'post')`). See
   [Terms of Service and Privacy Policy](customising.md#terms-of-service-and-privacy-policy).
4. **`OnboardingGate`**, inside it, sends a signed-in person with an
   incomplete profile to `/onboarding`, once, and waits while the agreements
   are outstanding so the two never send somebody back and forth.
5. **`MembersOnlyGate`**, on a members-only server, shows somebody who is not
   signed in a way in instead of the page they asked for. See
   [A members-only server](#a-members-only-server).

All four are gates on the interface. What may be read is decided by the
server.

**A passkey offered after signing in** (roadmap row 153). The callback
marks the tab as just signed in (`passkeyOffer.due` in `sessionStorage`),
and `containers/auth/WebAuthn/PasskeyOffer.jsx`, beside the cookie notice
in `App.jsx`, asks once "Sign in faster next time?" with Skip and Add
passkey, when the person is past onboarding, the device has an
authenticator of its own (`hasPlatformAuthenticator`), they have no
passkey, and they have not skipped it on this device
(`passkeyOffer.skipped.<id>` in `localStorage`). Add runs the ceremony
Settings › Security runs. What decides is `utils/passkeyOffer.js`
(`decide`), tested on its own.

## State

State is kept in Redux, with `redux-thunk` for asynchronous actions.

Most resources behave the same way, so their actions and reducers are made by
factories instead of being written out each time:

- `actions/create.js` makes `browse`, `read`, `edit`, `add` and `deleteItem`
  actions for a namespace, such as `people`, `groups`, `notes` or `photos`.
- `reducers/create.js` makes the matching reducer. It keeps each namespace's
  items by id, their order, the `current` item being viewed, and loading and
  error state.

`actions/index.js` and `reducers/index.js` list the namespaces and wire them
up. Anything that does not fit the pattern, such as the session or the
socialgraph, has its own module.

In development the store also logs every action, and connects to the Redux
DevTools browser extension when it is installed.

### Lists

A list read from the server a page at a time, as a feed or a profile's
photos, is two things: a hook that holds it, and components that draw it
(roadmap row 140, [the plan](plans/done/logic-and-presentation.md)).

`containers/browse/useBrowse.js` holds a list: given its `browse`, `reset`
and `prepend` actions and its place in the store, it asks for the first page,
the next when the reader scrolls, and nothing while a page is on its way or
when there is no more. It empties the list when it is opened, when the page
is left and when what the list is of (`queryKey`) changes, before anything
is drawn, since the store keeps what was in it since (a post read on its own
page joins its kind's list). It shows an error in an alert,
unless the list says why itself (`failed`). `skip` asks for nothing, as a
search with no words; `again()` asks once more for the page it is on; and
`answered` says whether the server has answered, so that a list is called
empty only then. A list counted by its `total`, with no `hasMore`, has more
to come until that first answer, so that its progress shows meanwhile. Its test is `containers/browse/__tests__/useBrowse.test.jsx`.

| List | Holds it | Draws it |
| --- | --- | --- |
| Home | `feed/Leaders` | `feed/components/Items.jsx` |
| A custom feed | `feed/Custom` | `feed/components/Items.jsx` |
| A profile's posts, replies, reposts, tagged | `feed/Actor` | `feed/components/ActorItems.jsx` |
| A profile's notes, photos, articles, topics, collections | `media/Browse` | `media/Browse/List.jsx` |
| A collection's posts, in its order, on its page | `collections/Items.jsx` | each post's card, in a masonry or in one column beside the replies, narrowed by the Narrow dialog (`collections/Narrow.jsx`) |
| A collection's playlist | `utils/playlist.js`; `collections/useCollectionPosts.js` (`playable`, `play`, `shuffle`); `media/Stepper/playlistContext.js`; `media/Stepper/Lightbox/usePlaylistAudio.js`, `UpNext.jsx` | Play all, a play button after the light box's at the foot of a collection's card (not a timeline's), on a mobile too, opens the light box on its first audio or video post and steps through those alone, in its order; a video starts by itself and the next follows its end (`VideoPlayer`'s `onEnded`), and an audio post plays in the app's one player until it has played to its end (`whenPostEnds`); none starts by itself under a content warning; closing the light box ends it. On a wide screen Up next (`media/Stepper/Lightbox/UpNext.jsx`) is at the top of the light box's side panel: the collection's title, Shuffle, the list folded to one line or not, ✕, and the posts numbered with their pictures, names and lengths. On a mobile the list is open when the playlist starts: under the video in the full-screen light box (`Immersive.jsx`), at most 40% of the screen tall, the post's words and actions out of the way, its header saying which plays, of how many ("12 / 50"), which that light box's bar does not; at the top of the stacked one. Its ✕ folds it to one line, "Up next" and what comes next, which opens it again; folded or not, it stays so while the playlist goes on (roadmap row 245) |
| A hashtag's or a location's posts | `inbounds/Browse` | its cards, in a masonry |
| People, groups and events | `actors/Browse` | its cards, in a masonry |
| Search | `search/Browse/SearchList.jsx` | its cards, in a masonry |

A component that draws takes what to draw and never fetches, so that a list
can be drawn another way, a grid or a column, without touching how it is
read.

### Explore

`/explore` and `/explore/:tab` (`containers/explore`, roadmap row 185,
[the plan](plans/done/explore.md)): what there is on the server, for somebody
deciding whether to join, a page of its own with no search box, "Explore"
in the left menu, first of what there is to find, then Recommendations,
People and the rest. Its tabs, Posts, People, Groups, Events, Channels,
Hashtags and Locations, are each shown only when their list has something
in it: each list is asked for its first one when the page opens, all at
once (`utils/explore.js`), and People is always there. Each draws what its
own page draws: `actors/Browse` for people, groups and channels, the
events' Discover list, and the trending hashtags and locations
(`TrendingHashtags`, `TrendingLocations`). On a wide screen the page has
two views, as Home has (`useFeedView`'s `EXPLORE`, kept in the browser and
in the address, `?view=one-column`): in columns, the tabs are the full
width, in a bar that scrolls with the page, 16 pixels above what they open;
in one column, the list is 600 pixels at most, its cards one under
another, the page's header above it and as wide, and the tabs beside
both on the right (`BesideTabs` in `components/SideTabs.jsx`): one
column, not a T (2026-12-13). Recommendations is laid out the
same. It starts in columns, and is chosen apart from
Home (2026-12-12).

Posts, the first tab, is a feed built into the services,
`GET /feeds/explore/items` (anahita-services `docs/feeds.md`, Explore):
what people who chose to be discovered wrote, here and on other servers,
in one list as every feed holds them, once others answered it, newest
first. It is drawn by `feed/Custom` as any custom feed is
(`api.customFeeds.EXPLORE`), in columns or one column as the page is.

People and groups, on Explore and on their own pages alike, are one list
each, those here first and then those from other servers, each of which
says so in its whole handle (`@ana@social.example`), as the rest of the
fediverse shows them (2026-12-12): people that chose to be
discovered, and from Bluesky those that did not ask to be hidden from
visitors (`GET /people/?from=all`), and groups here with the groups on
other servers that somebody here follows (`GET /groups/?from=all`). The
Groups page's Following tab lists the ones the viewer follows, here and
elsewhere. Events are in time order, wherever they are held. The old
addresses of People's Local and Remote tabs, `/explore/people/local` and
`/explore/people/remote`, still open Explore's People.

Explore lists only profiles and events filled in, enough to show somebody
deciding whether to join (2026-11-30): its People, Groups and
Channels ask for `explore=1`, a profile photo, and a bio or a cover photo,
and for a profile here at least `EXPLORE_PROFILES_MIN_FOLLOWERS` followers
(3 unless set; a profile from another server is asked for no count), and
its Events `explore=true`, a picture and a description. The People page
keeps everybody who chose to be discovered.

For somebody signed in, Explore is what they have not found yet: its
Posts leave out their own and those by or on profiles they follow, and its
People, Groups and Channels ask for `unfollowed=1`, which leaves out the
viewer, whoever they follow, asked to follow or muted, and every profile
on a server they blocked for themselves, and a tab with only
those in it is not shown (2026-11-30). The People page and
search keep everybody.

### Hooks and drawing

The rest of the large parts are built the same way (roadmap row 140): a
hook, `useSomething.js`, holds what the part reads, keeps and sends, and the
rules for what may be done, tested on its own in `__tests__` beside it; the
components beside it only draw what they are given. A long way of sending,
with several kinds of post to choose between, is a plain function
(`sendShort.js`, `sendReply.js`).

| Part | Holds it | Draws it |
| --- | --- | --- |
| The short composer | `media/Composer/useComposer.js` (what both composers share), `useShortComposer.js`, `useShortFiles.js`, `sendShort.js` | `Short.jsx`, `ShortWords.jsx`, `ShortDetails.jsx` |
| The long composer and its editor | `useComposer.js`, `useLongComposer.js`, `useLongEditor.js` | `Long.jsx`, `LongEditor.jsx`, `EditorToolbar.jsx` |
| A thread being written | `media/Composer/useThreadNote.js` | `ThreadParts.jsx`, `ThreadNote.jsx`, `NoteParts.jsx` |
| A post's page | `media/Read/useMediumRead.js` | `media/Read/Default.jsx`, `Pictures.jsx` |
| The lightbox | `media/Stepper/Lightbox/usePortrait.js`, `useSwipe.js`, `useFullScreen.js`, `useAlone.js`, `useStepGlide.js` | `Default.jsx`, `MediaPane.jsx`, `Details.jsx`; over any page, `media/Theatre.jsx` |
| A row of photos, and editing them | `components/useSlideRow.js`, `usePhotoUploads.js` | `PhotoSlides.jsx`, `SlideRow.jsx`, `PhotoFilesEditor.jsx`, `PhotoFileSlide.jsx` |
| A message's photos | `utils/messagePhotos.js`, `components/usePhotoUploads.js` (given `upload`) | `messages/PhotoPicks.jsx`, `MessagePhotos.jsx`; `components/PhotoSlideshow.jsx`, `still` |
| A message's voice note | `components/useVoiceRecorder.js`, `utils/microphoneLevels.js`, `utils/audioPlayer.js` | `messages/Composer.jsx` (recording), `VoiceNote.jsx`; `components/AudioPlayer.jsx` (`Waveform`) |
| A post or a profile shown in another | `components/useEmbedded.js` | `PostEmbed.jsx`, `EmbedParts.jsx`, `Citations.jsx` |
| Replies | `replies/useThread.js`, `useReplyItem.js`, `useReplyForm.js`, `sendReply.js` | `Thread.jsx`, `Conversation.jsx`, `ReplyItem.jsx`, `ReplyContent.jsx`, `ReplyMenu.jsx`, `ReplyForm.jsx`, `ReplyAttachments.jsx` |
| A profile's settings | `actors/Settings/useActorSettings.js`, `useSaveSetting.js` (a choice saved as it is made); what each kind of profile has, `sections.js`, `items.js`, `groupTabs.js` | `index.jsx`, `panels.jsx` |
| Accounts, in the administration | `admin/Accounts/useAccounts.js` | `index.jsx`, `Filters.jsx`, `AccountItem.jsx` |
| A report's case | `admin/Reports/useCase.js` | `Case.jsx`, `CaseTarget.jsx`, `CaseRecord.jsx`, `ReportedMessages.jsx` |
| Custom feeds, and the form | `feeds/useFeedsBrowse.js`, `useFeedForm.js` | `ProfileFeeds.jsx`, `FeedRow.jsx`, `FeedDialog.jsx`, `Form.jsx`, `FormFilters.jsx`, `ArrangeHomeDialog.jsx` |
| An app, in settings | `settings/OAuthClients/useOAuthClientForm.js` | `OAuthClientForm.jsx` |

**The kinds of post** are one table, `utils/postKinds.js`: for each (note,
photo, video, audio, article, topic, collection), which composer writes it
(none for a collection, curated from Add to collection), its
namespace, whether the server may have it off, its placeholders, and what
its page and editor do (a title, a card for a link, a cover, pictures among
its words). The composers, the compose button and a post's page read it
rather than naming kinds themselves, so that a new kind is one row, and a
server that offers only some kinds (`utils/offers.js`, the server's to say)
changes nothing in them.

## Routes

The route table is `src/routes/index.jsx`, using React Router 7 with browser
history. The main paths:

| Path | Page |
| --- | --- |
| `/` | The landing page when signed out. Signed in, home: `containers/feeds`, with the feed and the + button to post. `/dashboard` leads here |
| `/auth`, `/oauth/callback` | Signing in |
| `/@:alias`, `/@:alias/:tab` | A profile of any kind at its alias, as it is known on the fediverse: a person (`/@rastin`), somebody on another server by their whole handle (`/@alice@social.example`, `/@alice.bsky.social`), a group (`/@anahita-atrium`) or an event. `containers/actors/ByHandle.jsx` asks the API which profile the alias is (`api.handles`, `GET /actors/:alias`) and draws its page, its tabs under `/@:alias`. Somebody on another server whom this server does not know yet goes to a search for their handle, which offers to look them up; a mention in a post links to them this way (`utils/contentfilter/mention.js`). `utils/node.getURL` gives every profile this address; `getKindURL` gives the one by kind, under which settings are |
| `/people`, `/people/:id` | People. A person's old address, `/people/:id` and its tabs, sends to `/@:id` |
| `/people/:id/:tab`, `/groups/:id/:tab` | A group's page opened on one of its tabs at its address by kind, which still works; for a person, sent to `/@:id/:tab` |
| `/saved` | The posts the viewer saved. Signed in only; in the left menu |
| `/recommendations` | People, groups, events and channels the viewer might follow, here and, but for channels, on other servers (anahita-services `docs/recommendations.md`), and feeds people have shared, a tab each (`?kind=`). Signed in only; reached from Who to follow on Home, and from the left menu where the installation has the recommendation service. `/suggestions`, its first address, leads to it |
| `/authorize_interaction` | Where a page of another server sends somebody from here to follow or answer something (`?uri=`, an address or a handle; anahita-services roadmap row 134): looked up, kept and opened; signed out, they sign in first and are brought back (`utils/afterSignIn.js`). An address of this site is opened as it is (`containers/federation/AuthorizeInteraction.jsx`) |
| `/feeds`, `/feeds/add`, `/feeds/:id/edit` | Where the Feeds page and its pages were (`containers/feeds/FeedsMoved.jsx`): `/feeds` leads to the viewer's Feeds tab, `/feeds/add` there with the form open, `/feeds/:id/edit` to the feed with its form open (roadmap row 207) |
| `/feeds/:id` | A custom feed's own page, at `/feeds/12-arts-design`: its id, then its name as the server makes it readable (`slug`; `customFeeds.urlOf`). Only the id is read (`customFeeds.idOf`), so `/feeds/12` and an old name still open it, and the page puts its own address in their place (roadmap row 176). Read without signing in when the feed is public |
| `/events`, `/events/add`, `/events/:id`, `/events/:id/settings` | The viewer's own events, making one, an event's page, and its settings, for its hosts. `/events/:id/edit` sends to the event's settings. See *Events* |
| `/people/add`, `/groups/add` | Making a person (administrators) or a group |
| `/people/:id/settings/password` | The old address of the password form, linked from older emails. Sends to Security |
| `/people/:id/settings/:section` | A person's settings, grouped into sections |
| `/groups`, `/groups/:id` | Groups, and a group. `:id` is `<id>-<slug>`. A group's page has an Events tab where the server offers events; a group from another server has none: an event from elsewhere is hosted by its organiser (roadmap row 200) |
| `/groups/:id/settings` | A group's settings, for its admins: Info, Admins, Privacy, Permissions, Rules, Reports, Decisions (only when the administrators decided something about it), Federated (whether it is on the fediverse), Danger zone. An event's have no Federated tab |
| `/channels`, `/channels/:id`, `/channels/:id/settings` | Channels, a channel (a profile its admins post on as it, roadmap row 147), and its settings: Info (with its Domain card), Admins, Privacy (as a group's), Posts (articles and topics turned on, `ChannelPostKinds.jsx`; downloads), On your site (its website's feed, `channels/FeedCard.jsx` and `ConnectFeedDialog.jsx`, and the lines for its site), Federated, Decisions (as a group's), Danger zone. A channel's page has an Events tab as a group's has; under its posts and replies, its admins see Written by (`components/WrittenBy.jsx`). Its page is at `/@alias` like any profile. The old `/websites…` addresses lead here |
| `/channels/add` | Create channel, the group's form shared (`actors/Add`), for those the installation's `channelsFrom` allows; a website's feed is connected afterwards, in its settings. `/channels/connect`, where a channel was once made of a feed, leads here. See [Channels](https://github.com/anahitasocial/anahita-services/blob/main/docs/channels.md) in anahita-services |
| `/notes/:id`, `/articles/:id`, `/topics/:id`, `/photos/:id`, `/videos/:id`, `/audio/:id`, `/collections/:id`, `/timelines/:id` | One post. There is no page listing every post of a type; the bare paths send an old bookmark home. A collection's page is laid out as a profile is: the collection across the page, its cover a band, how many of its posts the viewer may see beside its date (`item_count`), then by the viewer's choice (Side by side and Masonry, icons at the foot of its card on the right, `useFeedView`'s `COLLECTIONS`, kept in the browser) one of two views, each about one thing: Side by side is the collection itself, its posts in one column on the left and on the right its replies first, then its Locations and Cited by; Masonry is its posts alone, in three columns, a column fewer below 1200 pixels. On a mobile, tabs under the collection: Posts first, then Replies, Locations and Cited by, the last two only when they have something, so the reply box is a tap away; a swipe left or right opens the next tab or the one before, as on Home. Narrow, on the collection's card, narrows its posts in both views. Back to top, as in a feed. Its Locations map is wider than tall by the golden ratio, as everywhere (`collections/Layout.jsx`; roadmap row 66) |
| `/hashtags`, `/hashtags/:alias`, `/locations`, `/locations/:id` | Hashtags and places, the lists and each one. The Hashtags page has Trending and All; the hashtags one follows are the ones in one's custom feeds, read there, not listed here (`containers/hashtags`). A hashtag's page asks for the hashtag and its posts at once, its posts by its name (`by=alias`, `api/inbounds.js`). The old `/tags/:alias` sends to `/hashtags/:alias` |
| `/explore`, `/explore/:tab`, `/explore/:tab/:sub` | What there is on the server, for somebody deciding whether to join. See *Explore* |
| `/rules` | The server's rules, where somebody behind on them is sent to read them (`AgreementsGate`) |
| `/notifications` | The viewer's notifications |
| `/messages`, `/messages/requests`, `/messages/:id` | The viewer's chats, the requests waiting for them, and one chat. Signed in only, and only where the server offers messages. See *Messages* |
| `/messages/new` | A chat not begun yet, with the people in the router's state; reloaded, it leads back to `/messages` |
| `/messages/invites/:code` | A chat's invite link: its name, how many followers, and Ask to join |
| `/messages/:id/group` | Making a group of a chat, for its admins once the notice is over. See *Messages* |
| `/admin/:tab` | The administration area. The tab is in the address so an email can link to it. See below |
| `/invites` | Invitations, for a member who may invite. An administrator is sent to `/admin/invites`. The People page's + leads here with the form already open (`{ invite: true }` in the router's state, kept through the redirect); the list's own + is in its header |
| `/settings` | Server settings, for super administrators, and for administrators the Federated tab's refused profiles alone (`permissions/settings.js`). A page and a menu entry of its own: OAuth clients, signing keys, Privacy, which shows what the installation lets visitors read and can make everything public members-only, and Federated, what the server refuses or limits, the servers it may federate with, and who from other servers is kept, in four tabs: Servers, Allowed servers, Refused profiles and Remote profiles |
| `/signup-requests` | Where the signup queue used to be. Redirects to `/admin/signup-requests` |
| `/legal/tos`, `/legal/privacy`, `/agreements` | The legal documents, and accepting new versions |
| `/onboarding` | Where somebody signed in with an incomplete profile is sent, once (`routes/OnboardingGate.jsx`): a name and a few words; a picture, in a circle that shows the initials of that name until there is one; hashtags they are interested in, up to ten, which make one "My interests" feed on their home page; profiles the site features; then people and groups recommended for them, with the reason for each. Nothing is followed without a tick. A step with nothing to show is left out (`onboarding/featured.js#stepsFor`), every step can be skipped, and without the recommendation service there are no interests and no recommendations (`containers/onboarding`) |
| `/pages/:alias` | A page of the installation's own, from the theme's `pages/` folder (`src/assets/<theme>/pages`). `/pages/tos` and `/pages/privacy` redirect to `/legal` |
| `/404`, and any address not above | The not-found page |
| `/search`, `/support`, `/about` | Everything else |

**What loads when** (roadmap row 128). The first script holds what nearly
every visit begins with: the app's frame, the home feed, the landing page
and a post. Every other page's code is fetched the first time it is opened
(`lazy` in `routes/index.jsx`, `lazyMade` for a page a function makes, as
`Actors('groups')`), with the progress bar where it will be. The routes'
one `Suspense` boundary is above the gates, and the first drawing
(`src/index.jsx`) and `MembersOnlyGate` let the page in as a transition,
the gate always after drawing its progress once, so that React keeps what
is on the screen until the page's code has come and then draws it at once: a fallback once shown makes React hold back what
follows it for 0.3 s. The code of the page the address leads to is
fetched at start-up, with the session and NodeInfo (`preloadPage` in
`routes/index.jsx`, which matches the address against the same routes;
`lazyPage` gives each page its `preload`). The search page's code is
fetched too once the first page is drawn and the browser is idle: a move to
another page is a transition as well, so until a page's code has come the
page before stays, with no sign of waiting, which on the first search was a
moment of nothing. Two more things wait until they
are needed:

- **Maps,** with leaflet: `components/Maps.jsx` (`AnahitaMap`,
  `AnahitaPointPicker`) in place of `components/Map.jsx` and
  `PointPicker.jsx`, keeping the map's room while it comes. A marker is given
  `MARKER_ICON`, leaflet's own picture at the address the bundler gives it.
- **lodash:** only the functions the app uses, from `utils/lodash.js`,
  imported as `_` as before. One not there is added there.

- **Languages:** only the base, `en-CA`, which every language falls back
  to, is in the first script. The language shown, and what it falls back
  to, is fetched before the app is first drawn (`languages/index.js`,
  `ready`, awaited in `src/index.jsx`), so nothing shows in English first.
  The session and NodeInfo are asked for meanwhile, as soon as the store
  is made: neither needs the language, and every page waits for both.
  The tests load them all (`loadAll`).

moment's locales are taken from `moment/dist/locale/`, the copy of moment
the app imports: from `moment/locale/` they were given to a second copy, in
the first script too, and dates were written in English whatever the
language.

Going from one page of the app to another never loads the app again, so
what plays in the bar at the bottom, a draft and the place in a list go on
(2026-12-19). Every MUI `Link`, and every button or list row with
an `href`, goes through `components/LinkBehavior.jsx`, set in the theme
(`MuiLink`'s `component`, `MuiButtonBase`'s `LinkComponent`): an address of
the app goes by the router, anything else as the browser goes there.
`utils/inAppPath.js` tells them apart: a path, or a whole address of this
site, is the app's, except what the server answers itself (an `.rss` feed,
`/_shell/`, `/.well-known/`, a file with an extension). Another site, an
email or a phone number, a link that opens a tab of its own or downloads,
are the browser's. A dialog that holds links closes when the page under it
changes (`utils/useCloseOnLeave.js`). Signing in, out and up, and the code
after a password, still load the page: they go to the sign-in server and
back.

### A members-only server

Everything about who can see what, on the server and here, is in one place:
[Privacy](https://github.com/anahitasocial/anahita-services/blob/main/docs/privacy.md)
in anahita-services. What follows is the app's part of it.

An installation can serve nothing to people who are not signed in
(`SITE_READ_ACCESS=registered` on the server). The server enforces it: every
content route answers 401 to them. NodeInfo still answers and says so in
`metadata.readAccess`, and `routes/MembersOnlyGate.jsx`, which wraps the whole
route table, reads that. Somebody who is not signed in then sees a notice with
a Sign in button and the home page, in place of whatever page they asked for
and at the same address, so a link to a post leads to the post once they are
in. Every page carries `robots: noindex`.

The pages that stay open, the ways in and the pages about the server, are listed
in `routes/membersOnly.js`.

The setting has a middle value, `preview`: visitors are sent only the start of
what is public, cut on the server. The pages work, so the same gate leaves
them in place under a notice that this is a preview. A post that was cut
arrives with `truncated` set, and `components/SignInPrompt.jsx` shows the way
to the rest under it. Lists stop at their first page by themselves: the server
lowers their total to what it sent.

**The app does not ask for what a visitor will be refused.** `utils/visitor.js`
answers, from the session and NodeInfo, whether the viewer is a visitor and on
which kind of server:

- On a preview server the replies under a post and the lists of who follows
  whom are not requested. A sign-in prompt stands where they would be.
- On a members-only server the search box and the People, Groups, Hashtags and
  Places menu entries are not shown.

**A page that could be refused waits to be drawn** until the session has been
read and NodeInfo has answered. Drawn sooner, it asks for its content at once,
is refused, and shows the refusal before the gate has caught up. The wait is a
moment, and an open server does not pay it: what the server said last time is kept
in the browser (`site.readAccess` in `localStorage`), and a server that said
`public` is drawn straight away.

A request that is refused anyway, because some page did not expect it, is
caught in `src/index.jsx`: an unhandled "sign in first" answer from the server
is dropped instead of reaching the screen as an error. Every other unhandled
failure is left to be seen.

### The administration area

`/admin` is one page with a tab per thing administrators look after
(`src/containers/admin`). Each tab names who may see it in
`containers/admin/tabs.js`, reusing the rule the page behind it enforces:

| Tab | Address | Who sees it |
| --- | --- | --- |
| Reports | `/admin/reports`, and `/admin/reports/:id` for one case | Administrators and super administrators |
| Signup requests | `/admin/signup-requests` | Administrators and super administrators |
| Sign-up rules | `/admin/signup-rules` | Administrators and super administrators |
| Invites | `/admin/invites` | Administrators and super administrators |
| Scheduled for deletion | `/admin/scheduled` | Super administrators only |
| Accounts | `/admin/accounts` | Super administrators only |
| Log | `/admin/log` | Administrators and super administrators |

**Signup requests** (`containers/auth/SignupRequests`) is the approval
queue, read fifty at a time as it is scrolled. Each request shows its email
domain and its network, with how many came from that network that day, and
why an open server sent it there; tapping the domain or the network narrows
the queue to it. Requests are ticked, one or many, and a bar at the foot of
the screen, there while any are ticked, rejects or approves them together
(`api/signupRequests.js`, `approveMany`, `rejectMany`, 200 a call). See
anahita-services' `docs/registration.md`, "The approval queue".

**Sign-up rules** (`containers/admin/SignupRules`) holds two lists, email
domains and addresses, each rule refusing sign-ups or sending them to
approval, with a note, and for an address an end. It asks
`/signup-rules/domains` and `/signup-rules/addresses`; what the rules do is
in anahita-services' `docs/registration.md`, "Who may sign up".

**Scheduled for deletion** (`containers/admin/Scheduled`) lists every profile
on its way out, people, groups, events and channels together, soonest first,
each with its days left and a Settings button to restore it or remove it for
good. It asks `GET /accounts` for the deleted of each kind.

**Log** (`containers/admin/Log`) is the moderation log: what every
administrator has done, newest first, read as it is scrolled, with two
selects, who did it and the kind of action. Each entry is one sentence
(`utils/moderationLog.js`, `moderationLog:actions`), what it was done to a
link while it is there and its name alone once it is gone, with when and
what else was kept under it. It asks `GET /moderation-log` and `GET
/moderation-log/actors`; what is recorded is in anahita-services'
`docs/moderation-log.md`.

**Why** (roadmap row 158). An administrator acting on what is not theirs
(`permissions/moderation.js`, `isModerating`) is asked why: the server's
rule it breaks and a few words, both optional
(`containers/moderation/ModerationWhy.jsx`), sent as `reason` and `rule`
and kept in the log for whoever it is about. It is asked in a post's and
a reply's Delete, in a moderator's content warning once a kind is chosen
(from a report's case, the reports' rule and reason are offered,
`admin/Reports/target.js`, `whyOf`), in a dialog from Disable, and in
Archive's and Delete's cards once the handle is typed. Whoever it is about
is told under the bell, by a `moderated` notification that carries the
decision (`decision`): a sentence for each action
(`notifications:moderatedPostDeleted`, and `...Profile` for a group's, an
event's or a channel's, told to its admins), and the rule and the reason on
the line under it (`Browse/NotificationMessage.jsx`, `decisionWhy`).

The decisions themselves are a tab of their own, **Decisions**, in a
person's settings and in a group's, an event's or a channel's for its admins
(`actors/Settings/Decisions.jsx`, `GET /abuse-reports/decisions`). It is
there only when there is one: `useHasDecisions.js` asks for one first, and
an address that names the tab keeps it while that is asked. One flat list:
a sentence for each (a profile named by its name while it is there, the log
keeping its handle), the reason, the date, and the appeal and its answer
under them, with a status chip (Appealed, Accepted, Rejected). Appeal, while
it can be, opens a dialog of one field, up to 1,000 letters, with the date
it can be until (`POST /abuse-reports/appeals`). The answer comes under the
bell as `appeal_answered`, a sentence naming the post where there is one
(`notifications:appealRejectedPostDeleted`), with the administrator's note
under it. A decision's notification and an answer's have View, which leads
to the tab (`Browse/Actions.jsx`, `decisionsLink`). What can be appealed,
and how an appeal is answered, is in anahita-services' `docs/appeals.md`.

Server settings are not a tab. They configure the server, where this area
looks after the people on it, so they keep their own page (`/settings`) and
menu entry.

**Accounts** (`containers/admin/Accounts`) lists every person, group, event or
channel, least recently active first, with filters for finding the ones nobody
uses: an activity tier (empty, dormant, active), a state (active, disabled,
archived, deleted), dates, never verified, never onboarded, nothing written,
and for groups, events and channels, no administrator. A deleted group, event
or channel's Deleted chip leads to its settings, to restore it or remove it
for good. Accounts are ticked, or all
that match are selected at once, up to 500 (people and groups; events and
channels are removed one at a time, from their settings), and "Delete permanently" opens a
dialog that says what will go, asks for the count to be typed (`PURGE 37`) and
for a proof of identity, then shows the progress. The server answers a purge
before the work is done, so `usePurgeProgress` asks how the batch is doing
until nothing is queued. Administrators and the viewer cannot be ticked. A
group with no administrator links to its settings, where one is appointed.

A profile scheduled for deletion, of any kind, carries a **Scheduled for
deletion · N days left** label (`components/ScheduledDeletion.jsx`,
`utils/deletion.js`) on its page and in the lists of who somebody follows,
which keep it for its followers and administrators only (graph-grpc-service,
`setLiveNeighboursQuery`). Its Danger zone offers only Restore, for a group,
an event or a channel, and Delete permanently. Deleted by the server's
administrators, it offers Appeal in place of Restore, which opens the
Decisions tab: the newest decision, made as it was deleted, says so
(`actors/Settings/Delete.jsx`), and a restore its admins try answers 403
`deleted_by_administrators` (row 158). An administrator still sees
Restore.

The same purge for one account is the last card in a profile's Danger zone,
"Delete permanently" (`containers/actors/Settings/Purge.jsx`), offered to
super administrators on anybody's profile but their own. What a purge removes
is in the services' `docs/account-lifecycle.md`.

A person's **account type** (registered, administrator or super
administrator) is changed on the **Account type** card, the first in the
Administration section of their settings (`people/Settings/AccountType.jsx`),
offered to administrators on anybody's settings but their own. Its dialog
(`AccountTypeDialog.jsx`) offers only what the viewer may make
(`permissions.account.personTypesFor`, mirroring `MayChangePersonType` in
anahita-libs): an administrator makes administrators of registered people,
and making a super administrator or taking an account type away is a super
administrator's. It is saved with `PATCH /accounts/:id/person-type` after a
proof of identity (`useStepUp`). Nobody is offered their own, which the server
refuses too: that is what keeps the last super administrator. The change takes
effect within fifteen minutes, when the person's sign-in is next renewed.

A tab the viewer may not see is not drawn, and its address lands on the first
tab they may. Somebody with no tabs sees a "restricted" message, and has no
Administration entry in the left menu.

The menu entry carries the number of things waiting: open reports and open
appeals, which the Reports tab counts together, plus pending signup
requests. The app reads it when an administrator's session is known, every
five minutes, when the window regains focus, after a request is approved or
rejected, and after an appeal is answered (`actions.admin.readCounts`,
`state.admin.counts`).

### Reporting

Every menu that sits on a node has a **Report** item: profiles, posts, feed
items, replies, hashtags and places. It is offered to anybody signed in,
except on themselves and on what they wrote (`permissions/report.js`). A menu
that somebody could do nothing else in is now drawn for them, holding Report.

The item comes from the `useReport(viewer, node)` hook in
`containers/reports`, which also returns the dialog. The dialog is rendered
beside the menu, not inside it, because choosing the item closes the menu.
The reasons it lists come from the server, for the kind of thing being
reported and in the app's language, and are fetched once per kind.

First among them is **Breaks a rule**, when there are rules to break:
choosing it lists the server's rules (`GET /site`, unless `SITE_RULES` is
off) and those of the group or event the thing is in, or is. The rule's
title and whose it is go with the report (`rule`, `rule_profile_id`, 0 for
the server's). A case names the rule and whose it is, and "Breaks a rule" is
one of the reasons to filter by.

Under the words, for a post or a profile from another server on the
fediverse, the dialog has a tick, "Also tell social.example", with the
line "Its moderators get your reason and words, not your name." It is off
until ticked, and shown or not from the moment the dialog opens, so
nothing moves as somebody types. Ticked, the report is sent with `forward`,
and the thank-you says whether it reached the other server (`forwarded_to`
in the answer). The server's name comes from the thing's own
(`utils/federation.js`, `domainOf`). A case says "Sent to …" beside the
date of a report that went (`admin/Reports/CaseRecord.jsx`). A report of
messages shows them under its details, oldest first: those the reporter
picked, and before them, quieter, the few that came first
(`ReportedMessages.jsx`). The photos of the messages picked were copied
into the report at their medium size; four fit in a row on a mobile, and
each opens larger in the slide show. The others' photos are only counted.

For a post or a profile from Bluesky, the tick is "Also tell Bluesky", and
only for somebody whose own Bluesky account is connected and working
(`GET /atproto/settings`): Bluesky has reports made by people, so it is
sent from that account, and the line beside it says so, with its handle.
The form waits for that answer as well as for the reasons, so the tick
never arrives after the rest and pushes the buttons down.

A report another server sent has no person behind it here: the case shows
the server's name where the reporter's would be (`reporterServer`), and
its reason, `from_server`, as "Reported by another server", which the
reasons filter offers too (`admin/Reports/target.js`, `List.jsx`).

A group's or an event's administrators find the reports against its rules
in the **Reports** tab of its settings (`actors/Settings/Reports.jsx`,
`GET /abuse-reports/profiles/:id/cases`): what was reported, the rule and
the reporter's words, never who reported, and never a report on the group
itself or on what the viewer wrote. **View** goes to the post, where
deleting it closes its report.

The Reports tab lists cases, filtered by status and by reason with two select
lists, and adds more as it is scrolled. It opens one case at a time. It records an
administrator's decision, and does three things itself: Remove as spam,
Refuse and Content warning. "View" goes to the reported thing, where the
other controls live. See
anahita-services' `docs/abuse-reports.md`.

A first select, Show, lists the appeals instead (`admin/Reports/Appeals.jsx`,
`GET /abuse-reports/appeals`, `?list=appeals` in the address), open,
accepted or rejected. Each is what was decided ("The deletion of the post
…"), who appealed and who decided, the reason, the person's words, and the
answer once there is one. An open appeal has Reject and Accept under it,
each opening a dialog with a note the person is told; an administrator's
own decision is answered by another, unless there is none. Accept undoes
the decision; when what it was about is gone, the dialog says so and the
appeal stays open.

## What a viewer may do

**The server decides, and the app follows.** Every person, group, post and
reply the API returns carries an `authorized` object answering what the
viewer may do with it. The server works each answer out with the same checks it
enforces:

| Field | On | Answers |
| --- | --- | --- |
| `edit`, `delete`, `administration` | Everything | Whether the viewer may edit, delete or administer it |
| `composers` | People and groups | Which kinds of post the viewer may create on the profile |
| `audiences` | People and groups | Who a post the viewer writes there may be shown to |
| `addFollower` | Groups | Whether the viewer may add somebody else as a follower |
| `comment` | Posts and replies | Whether the viewer may reply. The name is from when replies were comments |
| `like` | Posts and replies | Whether the viewer may like it |

The helpers in `src/permissions/` read these answers. Where a response does not
carry an answer, the helpers fall back to a simple rule, and the server still
refuses anything it must. The app never works out a permission rule itself:
the rules depend on the profile's access, the viewer's relationship to it and
the profile's own settings, and a second copy of them in the browser has
drifted before.

The rules themselves, and how to change their defaults, are documented in
anahita-services under Permissions.

### Choosing who can see a post

One button, `components/AudienceButton.jsx`, in the two places the question
comes up: beside Post in the composer
(`containers/media/Composer/Audience.jsx`), and on a post that exists, for
somebody who may change who sees it (`containers/controls/medium/Access.jsx`).
A post carries its own `authorized.audiences` for that.

In the composer, it names the current choice and
opens the access dialog; the choice is sent with the post as `access`, so a
post is never public first and narrowed afterwards.

**The access dialog** (`components/AccessDialog.jsx`, roadmap row 155) is the
one way to choose an access level, wherever one is chosen: a post's audience,
a profile's Privacy, its Followers and following, and each of Settings ›
Permissions. Every level has its icon (`components/accessIcons.js`), its
name and a line saying whom it admits, in the same words everywhere
(`audience.nameOf` and `audience.describe`): "Signed-in people", "Only me",
"People who follow you" on one's own profile, "People who follow Naomi" on
another's. A level that cannot be chosen there is shown disabled with the
reason in place of that line, never hidden. In settings, a row
(`components/AccessRow.jsx`) asks the question, shows the level chosen and
opens the dialog.

What it offers comes from the server: every person and group carries
`authorized.audiences`, the audiences a new post there may have (the services'
`docs/permissions.md`, *Choosing who can see a post*). `src/utils/audience.js`
reads that and adds what the server has no opinion on:

- The options depend on where the post is going: your own profile, somebody
  else's, or a group.
- An audience wider than the profile itself is shown disabled, with the
  reason: a post is never seen more widely than its profile.
- It starts on the last audience used for that kind of place, remembered per
  person in the browser's `localStorage`, or else on the widest the profile
  allows. It works the same with storage unavailable, only without a memory.

### The language of a post

Beside the audience button the composer has a language button
(`components/LanguageButton.jsx`), showing a code such as `EN`. The choice is
sent with the post as `language`. `src/utils/postLanguage.js` decides where it
starts: the posting language on their profile, which the session's viewer
carries; then the browser's language, which is the computer's; then
English. A different language chosen for one post applies to that post only.
It once remembered the language somebody last posted in, which made one post
sent in the wrong language the start of every post after it; it no longer
does, and clears what it kept. Language names come from the browser
(`Intl.DisplayNames`), in the language the app is being read in.

Where a post's text is drawn, `components/NodeBody.jsx` puts the post's
language on it as the `lang` attribute, so a screen reader reads each post in
the right one. The line a post from elsewhere ends with to lead to its video
(`▶ bsky.app`, from anahita-libs' `WithVideoLink`) is drawn with a light play
icon before the link, not the heavy triangle. A post that carries a video
from elsewhere (`media_elsewhere`, roadmap row 120) is drawn as the video
(`components/VideoElsewhere.jsx`, `utils/videoElsewhere.js`): its poster,
or a dark frame when it has none, with a play button and the site's name in
its corner, which leads there; the words without the line. Pressing play,
somebody signed in has it copied here (`POST /videos/elsewhere/:id`),
"Getting the video…" while it comes, asked after every two seconds, and it
then plays in place, from this server, with the post's picture as its poster;
signed out, or when it cannot be had here, play leads to its page there.
One copied already plays at once.

A video's captions or subtitles (`captions` on the video, roadmap row 231)
are tracks in `components/VideoPlayer.jsx`, chosen in the browser's own
player. `components/useCaptionTracks.js` fetches each `.vtt` with the
session's cookie (`api/videos.js`, `captions`) and gives the track a
`blob:` address, so the video needs no `crossOrigin` and storage no CORS.
A track is labelled with its title, else its language's name, else
"Captions"; one that cannot be had is left out.

Caption files made elsewhere, `.vtt` or `.srt`, are added in the short
composer with the CC button beside the chosen video
(`Composer/CaptionFiles.jsx`, `utils/captionFiles.js`): each a row with
its name, its language (`LanguageButton`; the one its name says,
`holden.fr.srt`, else the post's) and a remove button. One larger than
the post may have says so under it: 20,000 bytes, Bluesky's, when the post
goes there (`goesToBluesky`), else 1 MB. They are sent with the upload,
before it is complete (`api/videos.js`, `addCaptions`, from
`useVideoUpload`'s `start`); one the server refuses is said, and the video
posted without it. None for a sound or a GIF.

After posting, whoever may edit the post changes them from its menu,
Captions (`media/VideoCaptionsDialog.jsx`): its tracks, each with a remove
button, and files added with the + in the title, as in the composer. Save
sends it all at once (`api/videos.js`, `editCaptions`) and puts the post
it answers in the store, so every player of it reads the new tracks; a
track's address names its file, so a changed one is read again. Held to
1 MB: the copy on Bluesky keeps the captions it was posted with.

**Right-to-left writing.** The interface is left to right and has no
right-to-left layout. What people write is another matter: a post's title and
text, and the fields they are typed into, carry `dir="auto"`, so Persian,
Arabic or Hebrew runs right to left and aligns to the right. The direction
comes from the text, not from the language tag, so it holds for untagged and
older posts, and each paragraph of a post is judged on its own. **While a
post is written** the box follows the language chosen for it
(`postLanguage.directionOf`): right to left for Persian, Arabic, Hebrew,
Urdu and the others, so an empty box starts at the right, and changing the
language changes the direction at once; otherwise from the first letter
typed. Replies and quotes have no language button and follow the
writer's own language. A placeholder takes its direction from its own words
(`unicode-bidi: plaintext`, in `styles/index.js`), so an English one reads
rightly in a box set right to left. Mirroring the
whole interface (MUI's `direction: 'rtl'` theme with the stylis RTL plugin)
would come with a Persian or Arabic translation of it, and there is none yet.

"Language you post in" is in the profile form. It is the language somebody
writes in, not the language of the interface.

What the server stores and accepts is in the services'
`docs/post-language.md`.

### Translating a post, a profile or a message

A post in another language than the one the app is read in has a quiet
Translate under its words (`components/TranslateLine.jsx`, roadmap row
62): on a feed's card (`feed/components/Default.jsx`), a card in a list
(`MediumCard.jsx`), a post's page, the light box and a reply. Pressed, the
translation takes the post's place, its title and its words, with
"Translated from French" under it, "by DeepL" when DeepL made it, and Show
original, which puts the post back at once. While it comes the line says
"Translating…"; one that fails says so beside Translate, which may be
pressed again.

`components/useTranslation.js` holds it, for `usePostTranslation.js` and
`useProfileTranslation.js`. It asks the server once a page load, signed in
only, which languages it can translate (`GET /translations/languages`,
`api/translations.js`), and offers Translate only where the post's language
and the reader's are both among them and differ (`utils/translations.js`,
by the base language, so `en-CA` and `en-US` are one). A server that does not translate answers 404 or 502,
and nothing is shown. The translation is asked for in the app's language
(`POST /translations`) and kept with the card while it is on the screen;
the server keeps it for everybody. An article or a topic in a list is
translated on its own page, not on its card; a video from elsewhere is not
translated. Descriptions of pictures, which the answer carries, are not
shown translated yet.

A profile's About text has the same line under it, on its page's About
card (`actors/Read/About.jsx`) and on its card in a list
(`components/ActorCard.jsx`, roadmap row 255), and is translated by
`POST /translations/profiles`. A profile says no language, nor do some
posts from other servers: the server detects one, and the app asks for it
only where the reader's language is one the server translates into.
`components/detectedLanguages.js` gathers what the cards drawn at once ask
into one `GET /translations/detections`, at most 50 a request, and keeps the
answers for the page. A profile or a post whose language cannot be told for
sure has no Translate.

Somebody else's message has the line under its bubble too
(`messages/Message.jsx`, `components/useMessageTranslation.js`, roadmap row
254). Its language comes with it from message-service, detected there, so
the app asks for none; Translate is offered by `private` of
`GET /translations/languages`, what a translator the server runs itself has,
for a message goes to no other, and the translation comes from
`POST /messages/chats/{id}/messages/{message_id}/translation`. The quote
above a reply stays as it is. A chat encrypted end to end, which the server
cannot read, would be translated on the device instead.

Which provider translates, which posts and profiles may go to DeepL, and
how a language is detected, is the server's: the services'
`docs/translation.md`.

### The photos of a post

A photo post holds up to twenty images, or fewer where the installation says
so (`PHOTO_MAX_FILES`). The number comes from the server
(`metadata.photoMaxFiles` in NodeInfo); the app does not carry it, but for
four when the server has not said (`utils/photoFiles.js`).

**Making one.** Photo, in the short composer and the reply box, opens the
system's picker at once, for several (`Composer/AttachButtons.jsx`,
`replies/ReplyForm.jsx`); what is picked goes to
`components/PhotoFilesEditor.jsx`, which shows each at once, from the device
itself. There they are put in order with the arrows under each, removed, and
described with Add alt text; taking out the last one closes it, and more can
be added or dropped. Each image is made ready in the browser first
(`utils/preparePhoto.js`): no more than 2,048 pixels on its longest side,
turned upright, and an iPhone's HEIC made a JPEG where the browser can read
one (Safari). photo-service takes JPEG, PNG, WebP, HEIC and AVIF (roadmap
row 135), and keeps each as a JPEG or a PNG: a WebP or an AVIF no larger than
is kept is sent as it is, and a HEIC this browser cannot draw is sent as it
is and shown by the size the server made of it (the upload's `urls`). One
still heavier than the 10 MB photo-service takes (`MAX_PHOTO_BYTES`), as a
busy PNG, is drawn again as a JPEG, smaller each time (`LIGHTER`), until it
is light enough; one this browser cannot read and too heavy as it is is
refused there, said as too large, and not sent (`fitPhoto`; 2026-12-07). The gateway's own 413 carries no CORS headers, so a browser
would see only a failure. It is
then uploaded at once, in a request of its own
(`api.photos.upload`), with its progress on it, and "Try again" if it fails.
The Post button waits until all of them are stored, and the post itself is
then a small JSON request naming the uploads.

**Showing one.** A post with more than one image is drawn by
`components/PhotoSlides.jsx` on the post card, in the feed and on the photo's
page. Material UI has no carousel, so this is one made for this one job from
its small parts (`ButtonBase`, `IconButton`, `MobileStepper` for the dots,
on the photo at its foot, on a soft dark pill) with no other library. The photos sit side by side in a row that the browser
scrolls sideways and brings to rest on one photo (CSS scroll snap), so on a
mobile a photo follows the finger and carries on with the flick. Where there
is a mouse there are arrows, and the left and right keys work on the focused
post. Photos after the first load when they are about to come into view. The
frame takes the first photo's shape, kept between 4 by 5 and about 2 by 1,
and every photo fills it, full bleed, cut a little at the edges where its
shape is not the frame's; the whole photo is in the lightbox it opens. In an
article, where the frame is the first photo's own shape, a photo of another
shape is shown whole inside it.

**Other views, on its own page.** A post of several photos on its own page
can be seen in the carousel or laid out (roadmap row 66): Masonry, two
across on a mobile and three on a wider screen, each whole, dealt in turn
so they read across each row; or Grid, squares three or four across, each
cut around its focal point. In both, each photo has the theme's corners,
and the gutter between them is 16 pixels, as far as they are from the
card's edges, in line with its header and text. One under another, the
whole width, was tried and left out: a photo was too large to be seen whole on the screen.
`containers/media/Read/PhotoViews.jsx` draws the two, and the switch at
the foot of the card (`components/PhotoViewToggle.jsx`) chooses, one choice
for every photo post, kept in the browser as `photo.view`
(`usePhotoView.js`); the carousel until one is made. Feeds and the theatre
over a list keep the carousel. Any photo pressed, in any view, opens the
lightbox at that photo (`Stepper`'s `startFile`). After the switch, apart,
**Slide show** (`components/PhotoSlideshow.jsx`) shows the photos alone over
the whole screen, each sliding in from the side as on the carousel (the
same scroll-snapped row, `SlideRow.jsx`), with the post's title, what the
photo shows and when it was taken over its foot; it plays round again
after the last, a copy of the first following it, and the arrows, Space
and a swipe step it by hand. It is in the address, `?slideshow=3` at the
post's third photo (`containers/media/useSlideshowParam.js`), as the
lightbox is. Each photo is the first of its sizes that loads, from
`large` down (`components/useFirstLoaded.js`, which the lightbox's
`usePortrait.js` uses too): a size the API lists is not always one it
stored, and a photo from before this platform may have no `large` (the
user, 2026-12-13). Nothing shows until one has loaded, so a missing size
is never a broken image.
A message's photos open in it too, given as `slides` and `still`: they
neither play nor go round, it takes the whole screen only when asked, and
`actions` puts Download before Close (roadmap row 250).

**A view in the address.** Every page with a switch of views whose address
can be shared says the view in its address, so that an address sent to
somebody opens the page as its sender saw it (2026-12-11). Home is
the viewer's own, and nobody else sees it: its view is kept in the browser
alone, as before, and an address says nothing of it. Opened with one, a page is in that
view first, and the reader's own choice is kept as it was; choosing a view
puts it in the address, in place of the one there, without a step in the
history (`containers/feeds/useViewParam.js`). A dialog over a page reads
none, the address being the page's. The words are what the switch says:

| Page | `?view=` |
| --- | --- |
| A profile | `one-column`, `columns` |
| A collection | `side-by-side`, `masonry` |
| A timeline | `side-by-side`, `timeline` |
| A post of several photos | `carousel`, `masonry`, `grid` |

**The lightbox in the address.** The post open in the lightbox is in the
address too, `?lightbox=<post id>`, with `&photo=<n>` where it shows a
photo after the post's first, counted from 1: opened with one, a post's
page, a list of posts (a feed, a profile's tab, search, a hashtag's,
Saved; [A list's posts in the light box](#a-lists-posts-in-the-light-box)),
a collection or a timeline opens the lightbox there, once that post is among those read; opening it, stepping
and closing it change the address the same way, without a step in the
history (`containers/media/useLightboxParam.js`, `Stepper`'s `onStep`).
A collection in a dialog keeps it to itself. The pictures of a post shown
in a reply or an embed open over the page as before, with nothing in the
address.

The lightbox shows a post's images as the same kind of row, swiped the same
way. It goes through a post's images before it goes on to the next post: the
arrows and the arrow keys step through them, and a swipe leaves the post only
from its first or last image. `Stepper/index.jsx` holds which image is on
show; the row tells it when a swipe has moved. Zooming takes the image on
show out of the row and shows it at full size, as for any photo. A post with
one image is drawn as it always was, with no arrows where there is nothing
to step to.

**The picture alone in the window, on a desktop** (row 202): between the
picture beside its post and the whole screen, a step where the picture has
the browser's window and nothing else, as most photo sites have it
(`Lightbox/useAlone.js`). The ⓘ at the picture's top right, Hide details,
or `I`, takes the post's panel and the lightbox's bar away; Close is then at
the top left, beside "2 of 4", and what is over the picture fades with the
cursor while the mouse is still, coming back as it moves or a key is
pressed. It stays so while stepping through, to the next post too, until
Show details, or `I`, brings the post back.

**Going from post to post moves as going from photo to photo does** (the
user, 2026-12-09): the post on show slides a little and fades toward the
side it is left by, then the next comes in from the other side, about
the pace of the browser's smooth scroll that moves a post's photos
(`Lightbox/useStepGlide.js`: the stepper's `useStepLeaving` lets each part
leave, then steps; on a mobile the picture glides and its words fade). By
the browser's own animation, and not at all for whoever asks their system
for less motion. Esc steps back one level at a
time: the picture alone to the post, then out. The panel is kept while it
is hidden, so the replies and what was typed are there again. A post with
no picture, one being edited, and a mobile, whose lightbox is the
picture's already, show the post. Both lightboxes have it, a gallery's and
the theatre over a page.

**Full screen, on a desktop** (row 197): a button at the picture's top
right, or `F`, puts the picture alone over the whole screen, by the browser's own
full-screen mode (`Lightbox/useFullScreen.js`). What goes full screen is the
pane, so its arrows, "2 of 4" and zoom go with it, and the arrow keys still
step; `F`, the same button, or Esc, comes back, and closing the lightbox gives
the screen back too. Its tooltips are drawn inside the pane while it has
the screen (`tooltipInFullScreen`). There is no button where the browser
has no full-screen mode for a page's element, as on an iPhone, nor on a
mobile, where the lightbox has the screen already. Zoomed, the picture at
full size scrolls in a layer of its own over the pane, so that the buttons
in its corners stay there as it is panned.

**On a mobile** (below `md`, where the two panels used to stack), the
lightbox is the picture alone, full screen on black
(`Lightbox/Immersive.jsx`; 2026-11-22): a bar at the top with
the way out, "2 of 4" and the post's menu, and one at the bottom with the
writer, the words in two lines (all of them a tap away) and the post's
buttons. Reply and its count open the post's replies in a sheet over the
picture, three quarters of the screen, to be read and answered there; it
closes pulled down, tapped above or gone back from. A tap hides the
bars and brings them back. It is swiped through as a phone's photos are:
left and right through the pictures and on to the next post, pulled down
to close, a double tap or a pinch to zoom; and it takes a step in the
browser's history, so that the back gesture closes it, and the replies
take another, so that it closes them first. Its locations and what cites
it are on the post's page. Being edited, it is the post with its form, as on
a wider screen; a post with no picture or video, words alone, is a card to
read, with the bar above to close it, swiped left and right to the next
post and the one before (`Lightbox/hasPicture.js`). On a wider screen such
a post is in the left column and its replies, Locations and Cited by in
the right, as a photo's are (`Details`' `part`; 2026-12-08). The
bar's title is a post's title, or the start of its words as plain text
(`utils/plainText.js`), never its Markdown. Under the bar the lightbox is
on the page's neutral ground (`background.default`), as a post's page is,
so that its cards stand on it, not white on white. The bars are dark whatever the reader's mode, in the
reader's own colours: the theme keeps the palette and corners it was made
from (`theme.anahita`), and the lightbox makes them again in dark.

Every image carries its description as `alt`. One without a description falls
back to the post's title.

**Once it is posted, its pictures are final** (2026-12-07): the
same ones, in the same order, as other servers were sent them; for others,
it is deleted and posted again. Edit shows them in its form
(`containers/media/EditForm.jsx`), the same editor as the composer's with
`fixed`: nothing is added, taken out or moved, and only what each shows and
where its subject is change. Changed, they go with the post's words as
`pictures`, which `api/create.js` sends as `files` in JSON
(`PATCH /photos/:id`); unchanged, the words go as a form, as for any post.

The rules that can be tested without a browser are in
`src/utils/photoFiles.js`: what can be sent, how a list is reordered, what a
step lands on. `asSingle(medium, index)` gives the post as if one of its
images were its only one, which is how everything that already draws a
photo from `portraitUrls` draws any of them.

In preview mode a visitor is sent one small image of a post however many it
has, so it is drawn as a single photo.

What the server stores and accepts is in the services' `docs/photos.md`.

### Replies

A post of any kind is answered with replies, each of which can be answered
in turn. A reply is a post of any kind too: words alone make a note, pictures
a photo post, a GIF or a video a video post. `containers/replies/Thread.jsx` shows them, as the Replies
tab on a post's page and in the lightbox. What used to be comments are
replies, made directly to the post.

**A reply's pictures** open in the same lightbox as a photo post's, at the
one pressed (`containers/replies/ReplyTheatre.jsx`): larger, zoomed into,
and stepped or swiped through, its writer, words and heart beside them. It
steps through that reply's pictures only, and has no tabs: the thread it is
in is the post's, behind it. The lightbox over the page is
`containers/media/Theatre.jsx`, which a photo post embedded in an article
opens too, at the picture pressed (row 197). An embed is drawn inside the
lightbox's own words, so it opens the theatre through
`components/TheatreContext.js`, given at the root by
`media/TheatreProvider.jsx`, rather than importing it.

**A conversation** (roadmap row 129) is drawn flat, though each reply still
answers what it answered. The replies to the post, or to the reply a page
is about, stand at the first level; under each, its conversation, at the
same width, each reply joined to the next by a line in the pictures' column,
as Threads draws it, whoever answers whom (`utils/thread.js#conversationOf`,
`ReplyItem`'s `joined`):
the earliest reply at each step, three in sight, then "Show the conversation
(n)" to the reply's own page. Where a reply has more than one answer, the
earliest is followed and the rest are a link under it, "1 more reply to
Worf", to its page. On a reply's own page the box above it says what the
whole chain answers: the post, then "Then replying to…" with the reply just
above (`containers/replies/ReplyParent.jsx`).

**Each reply is compact,** as Threads draws one (`ReplyItem.jsx`): the name,
the handle and when on one line, the handle cut short before anything wraps;
"Author" beside the post's writer's name where they reply; the words right
under; then a heart and a reply icon, each with its number, small and close
together at the left. A number the viewer may not add to is shown in grey,
not offered. A thin rule parts one conversation from the next, and the box
under the post says whom it answers ("Reply to Worf Mogh ...").

**A thread** (roadmap row 126) is a post's writer going on under it: their
earliest reply to the post, their earliest to that one, and so on
(`utils/thread.js#chainOf`). On the post's page it comes first, flat and
joined by a line, before the reply box and anybody's reply; everybody
else's replies follow, and one that answers a note of the thread says which
("Replying to note 2 of the thread"). In a list the post's card shows the
next note under it and "Show the thread" with how many notes it has
(`containers/feed/components/ThreadNext.jsx`), from the `thread` and
`thread_next` the feed sends with it.

1. **The thread is read whole** (`api.replies.thread`) and kept in the
   component, not in the store. Nothing else on the page shows it.
2. **`src/utils/thread.js`** arranges the flat list the server sends into
   replies and the replies under them, and holds the rule for each change: a
   reply added, edited, removed, hidden. After a change is made on the server
   the same change is made to the copy on the page, so the thread is not read
   again after every reply. It is plain functions with tests.
3. **What a viewer may do comes with each reply,** in `authorized`: `comment`
   (reply to it), `edit`, `delete`, `hide`, `like`. A control is drawn only
   when its answer is yes. Whether somebody may reply to the post at all comes
   with the thread, as `canReply`.
4. **A removed reply that had been answered** arrives as `deleted`, with no
   text and no author, and is drawn as a line saying so with its replies still
   under it.
5. **Hidden replies** are sent only to whoever may show them again, marked
   `hidden`. They are drawn apart, under the thread, closed until opened.
   The server also leaves out, for every reader, the replies of somebody the
   post's owner or writer has blocked. A reply from Bluesky is hidden there
   too, when the post went there; one from the fediverse is hidden here
   only, and asking to hide it says so, naming its server
   (`utils/federation.js#fromFediverse`).
6. Replies made to the post are newest first, or oldest, by a switch that shows
   with three or more and is remembered in the browser (`utils/replyOrder.js`).
   What answers a reply stays oldest first, so a conversation reads in order. The
   server sends the oldest 500 of a thread.
7. Reply under a post in a list opens the post over the list, at its own address
   (`routes/PostDialog.jsx`, the full screen on a mobile): the routes go on showing
   the list, from `location.state.background`, so it keeps its place. Going back
   closes it, and a link to it opens the page. It holds the post and its replies
   in one column, and nothing else: its Locations and Cited by are on its page
   (`routes/postDialogContext.js` tells the post it is in the dialog).
8. Replies are set in a level for each step down, up to four, with a line down
   the side. Past that they line up, so a long exchange fits a mobile.
9. **The reply box** (`ReplyBox`: one line that sends on Enter, on a touch
   screen too, where the keyboard's return key says Send, with Shift and
   Enter for a new line and no send button, only the way to the whole form,
   `ReplyForm` with `attachments` in a dialog, where Enter is a new line) has a
   button for pictures and, where videos may be posted, one for a GIF or a
   video: one or the other, with words or without. Pictures use the photo
   composer's editor (`PhotoFilesEditor`, uploaded for the person replying)
   and go to `api.replies.addWithPictures`. A GIF or a video is sent as a
   video is, with a `parentId` (`VideoReplyOnTheWay`, through
   `useVideoUpload`), shown as being sent and then prepared under the box,
   and the thread is read again once the reply is made. Nothing about who
   sees a reply, who may answer it or its language is asked: the thread's.
10. **A reply shows its pictures** (`PhotoSlides`) **or its video**
    (`VideoPlayer`, the looping clip for a GIF) under its words. Its words are
    changed at `/notes/:id` whatever its kind; it is removed under its own
    kind's address (`api.replies.remove`), which takes its files with it.

11. **Who can reply** is the post's own setting, chosen by its author:
    anyone, nobody, or any of the people who follow them, the people they
    follow and the people the post mentions. `components/ReplyAccessDialog.jsx`
    asks it as two questions, anyone or nobody and then who is let in anyway,
    and `utils/replyAccess.js` turns that into the one value the server keeps.
    The dialog opens from `ReplyAccessButton` in the composer, beside the
    audience and the language, and from "Who can reply" in a post's menu
    (`controls/medium/ReplyAccess.jsx`). The thread reads the setting with the
    replies and says it when it is limited.

12. **A content warning** (anahita-services row 122) says what a post holds,
    so that a reader sees it first and chooses to view the post.
    `components/ContentWarningDialog.jsx` offers None and the six kinds, each
    with its line, and asks for the words of Other right under it;
    `utils/warnings.js` reads a post's `warning` and makes the request's
    `warning` and `warning_text`. The dialog opens from
    `ContentWarningButton` among a post's choices (`usePostChoices`: a row on
    the short composer's Details page, an icon in the long composer and the
    reply form), from "Content warning" in a post's menu on its own page
    (`controls/medium/ContentWarning.jsx`, `PATCH /…/:id/warning` through
    `api.warnings.edit`), and from a reply's menu for its writer. A draft
    keeps its warning when it is saved again. `components/WarningCover.jsx`
    draws the warning and View over a post's photo, GIF, video or sound,
    blurred so that it keeps its height, its words shown, and over all of a
    post of words alone, an article or a topic (`warnings.hasMedia`; the
    `off` switch of `WarningCover` and `Blurred` says which part is
    covered): `MediumCard`, the feed's card, a post's page, replies, quotes
    and posts in an article; `WarningVeil` lies over the photo theatre's
    picture. A profile's
    Photos card leaves such photos out. **Each reader's choice** (row 122,
    phase 2) of Show, Warn or Hide for each kind is in Settings › Content
    (`actors/Settings/ContentChoices.jsx`), saved as it is chosen.
    `utils/contentChoices.js` reads it once the viewer is signed in
    (`Root.jsx`), keeps it in the browser so a page is drawn as chosen
    before the server answers, and forgets it on signing out: everybody else
    has Warn. `useWarning` follows it: Show draws the post as any other, and
    Hide, in a list, is one line, `HiddenLine`, "Hidden: Graphic media",
    that opens it (`MediumCard`, the feed's card, replies, quotes); on a
    post's own page and in the photo theatre, opened on purpose, Hide is as
    Warn. **An administrator** (phase 4) gives a warning as a moderator
    on any post or reply they did not write
    (`permissions/medium.js`, `isWarningModerator`, `canSetWarning`): from
    its menu, and from a reported post's case, whose ⋮ menu has Content
    warning and closes the case as `warned` (`admin/Reports/useCase.js`). The
    dialog then says its author is told and cannot take it off
    (`ContentWarningDialog`'s `moderator`), and the author's notification
    is `moderated`, with the reason (`medium_warned` when the
    administrator is an admin of the group the post is in). **Made with AI** (phase 5), the sixth kind, starts
    at Show and is said in a quiet line under the post (`WarningCover`).
    The short composer reads each photo or video chosen for IPTC's
    `trainedAlgorithmicMedia` in its XMP or C2PA manifest
    (`utils/madeWithAI.js`, both ends of a large file), and when it is
    there chooses Made with AI, unless a warning is chosen already, and
    says why (`usePostChoices`'s `noticeFiles`). **Word filters**
    (anahita-services row 211) fold posts the same way: the server sends
    each post a filter of the viewer's matched with `filtered`, and
    leaves out one a Hide filter matched. `useWarning` reads it through
    `utils/wordFilters.js`: Warn is one line, "Filtered: Spoilers"
    (`HiddenLine`), Blur blurs the photos and videos (`WarningCover`), and
    a notification names the post that way (`NotificationMessage`). The
    filters are in Settings › Content, after the content choices
    (`actors/Settings/WordFilters.jsx`, its dialog
    `wordFilters/FilterDialog.jsx`, `api.wordFilters`); **Filter**, in
    the menu of a post or a reply (`wordFilters/useFilterPost.jsx`), puts
    a post in one of them or a new one, and `POST_FILTERED` folds or takes
    it out of the lists already open (`utils/reducer.js`,
    `filteredChanged`). A page that Hide filters left less than half full,
    with more after it, is read past at once, the posts left out counted
    as read (`useBrowse`, `skipped` and `shortPage` in each list's store).

13. **A post's menu in a feed** has Edit and Delete where the server says the
    viewer may (`authorized.edit`, `authorized.delete`, sent with each feed
    item). Edit opens the post's page with its form up (`?edit=1`, which is
    then taken out of the address). A deleted post leaves every feed on the
    page, with any repost of it (`reducers/createFeed.js`).
14. **In a feed**, the reply button under a post is a link to the post's page,
    where its thread is (`containers/feed/components/ReplyButton.jsx`). How
    many replies it has is in its interactions.

15. **A reply has a page of its own**, at `/notes/:id` like any note. It is
    drawn as the post, with what it answers above it
    (`containers/replies/ReplyContext.jsx`) and below it the part of the thread
    that is under it: the thread is read whole for the post at the top, and
    `utils/thread.js` picks out the branch. Replying there answers that reply.
    A reply's time is a link to it, and a click on its words opens it, as on
    a post's card (`utils/openOnClick.js`): not a click that ends a
    selection, nor one on a link, a name or a button in it.
16. **Where a reply was said** is shown above it wherever it is away from its
    thread: the profile the thread is on, a person, a group or any other actor,
    from `root.owner`. A reply is owned by whoever wrote it, so its own owner
    does not say. A post shows the profile it is on the same way when that is
    not its author's own.
17. **A person's profile has four lists**, and a fifth on one's own: Posts,
    Reposts, Replies and Tagged, and Likes. Tagged is the photos and videos
    they are in, their tag approved, whoever posted them (roadmap row 103).
    Likes is the posts they liked, the latest liked first, shown on their own
    profile to them alone, as on Bluesky; the server sends it to nobody else.
    Only people reply, repost, like and are tagged, so a group has Posts
    alone. A person from another server has Posts and Reposts, and not the
    rest: their replies are kept only in threads read here, and nobody
    elsewhere is tagged here (roadmap row 218; `personTabs.js`). In the tabs of
    `containers/actors/Read/Body.jsx`, Posts and Reposts come first, what the
    person chose to put out; then Notes, Articles, Photos, Videos, Audio and the rest; then
    Replies, Tagged and Likes. All five are the profile's feed asked
    for with a different `filter` (`containers/feed/Actor`); they share one
    place in the store, so each is keyed and read when its tab is opened.
    Posts are one column beside the profile's details: About, then the
    profile's latest photos where it has any (`containers/actors/Read/Photos.jsx`:
    up to nine; each opens its post, and See all opens the Photos tab). In
    its header, as on a post of several photos (`components/PhotoViewToggle.jsx`),
    **Carousel**, slides swiped through as a post's photos are
    (`components/PhotoSlides.jsx`, a stack icon at the top left of a post
    of several), or **Grid**, three rows of three squares, never a row half
    full (`components/PictureGrid.jsx`, as Related posts has); no masonry,
    which looks odd in a narrow card. The choice is the card's own, kept in
    the browser (`profilePhotos.view`), Carousel until one is made. Then
    **Slide show**, the nine one after another, full screen
    (`components/PhotoSlideshow.jsx`; 2026-12-13). Then
    administrators and Locations. The others fill the
    page in the same masonry as the lists of notes, articles and
    photos (`components/BreakpointMasonry.jsx`). In Reposts the reposted post
    is drawn as itself, not inside a card for whoever reposted it.
    The tab is in the address. Reposts are not among the posts unless the
    profile's owner asks for that, under Settings › Privacy
    (`containers/actors/Settings/RepostsOnProfile.jsx`), and the server applies
    it.

### Home

Home for somebody signed in is `containers/feeds/index.jsx` (it was
`Dashboard.jsx`; the menu says "Home" either way): the feed of the people and
groups the viewer follows, with the custom feeds the viewer keeps there as
tabs after it.

**Posting is the + button** at the bottom right
(`containers/media/Composer/ComposeButton.jsx`; roadmap row 99,
[plans/done/compose-button.md](plans/done/compose-button.md)), on the home page and on
a profile the viewer may post to, and nowhere else. The page says where it
posts while it is open (`reducers/composeTarget.js`): from home to the
viewer's own profile, from a profile to that one. On a mobile it is the +
in the middle of the bar at the foot of the screen, on every page: to the
profile on the screen when the viewer may post to it, and else to their
own. It opens the short
composer, "New post" (`Composer/Short.jsx`), whose Long post opens the
long one (`Composer/Long.jsx`). The short composer is two steps in one
dialog, walked through in turn (roadmap row 114): the post itself, its
words and its photos, GIF, video or sound, then **Next**; and every choice that
goes with it, laid out rather than hidden behind a link so that they are
used, each a row (`components/DetailRow.jsx`, the `row` form of the
audience, language, reply and download buttons): who can see it, the
language, who can reply, whether photos may be downloaded, the location
and who is tagged, what is chosen in chips under its row, then **Post**.
The words step is written as Threads writes a post (2026-11-08): the writer's name above the words, in bold, and, in a thread,
where each note is in it ("2/3", `NoteHead` in `Composer/NoteParts.jsx`).
The writer is the viewer, or on a channel the channel, whose post it is
(`writer` in `Composer/useComposer.js`): its name, its picture beside the
words on a desktop, and its photo in the sound's player;
the words at 15 px, 16 on a touch screen, where Safari zooms into a smaller field (`WORDS`); and under them one line, with the Photo,
GIF, Video and Audio icons, their glyphs in line with the words, and the
count, in place of a row at the dialog's foot.
Back returns to the words with everything kept, the words step staying
mounted so that photos go on being sent; the dialog keeps its height from
one step to the other. On a mobile both composers are pinned to the top of
what the keyboard leaves, and follow Safari when it slides the page
(`Composer/useKeyboardRoom.js`). A profile that takes only long writing opens
that at once. A video posted from it is the app's to send, not the
composer's (`Composer/Video/SharedVideoUpload.jsx`, round the whole app in
`containers/Root.jsx`), in the background, as on other networks (roadmap
row 115): Post closes the composer at once, empty, so that nothing of one
post is left in it to be taken for part of the next. At the head of the
home feed, the post on its way (`Composer/VideoOnItsWayCard.jsx`): its
words, how far it has got and the minutes left, then how far it is made
(roadmap row 226): waiting its turn, a percent from the worker's own
report, an audio album's recordings ready of how many, or taking longer
than usual when nothing has moved for three minutes (`preparingOf` and
`preparingWords` in `Composer/Video/useVideoUpload.js`), on a bar that
fills, never one that moves the same whether work goes on or not; Cancel
while it is sent; why it failed, with Try again where trying again can
help; and under it the videos handed over earlier, still being prepared or
failed in the last day, an album one row (`Composer/VideoUploads.jsx`). A
ring round the + fills as it is sent, then as it is made, and
where there is no button a small line in its place says the same
(`Composer/VideoOnItsWay.jsx`). One video at a time: while one is on its
way the composer's Video and GIF buttons are off, and it says why; words
and photos can still be posted. Leaving the page while it is sent is asked
about first. What the viewer posts is at the head of an open feed it
belongs in at once (`reducers/lastPosted.js`, `feed/usePosted.js`): the
home feed, and the profile it was posted to; the feed is not read again.
The notice that it is posted has **View**, to the post wherever the feed is
scrolled (an alert's `link`, `actions/app.js`).

**Hashtags and profiles while writing** (roadmap rows 78 and 198), in the
short box, a reply, the edit form and a long post alike
(`Composer/useHashtagSuggestions.js`, drawn by
`components/HashtagSuggestions.jsx`): `#` and a few letters offer hashtags
in use (the services' `docs/hashtags.md`); `@` and a few letters offer
profiles whose handle or name has them, each with its picture, name and
handle, as a list under the caret on a desktop and chips above the
keyboard on a mobile. They come from search's Most relevant
(`sort=relevant`, `scope=actors`): where the letters are first, then whom
the writer follows; people here, on the fediverse and on Bluesky. A whole
`@name@server`, or a whole Bluesky handle (`@ana.bsky.social`, row 199),
that search does not know is looked up on its server after a longer pause,
once for each handle (a lookup keeps whom it finds, thirty in ten minutes).
The one picked is put in whole, `@worf`, `@stux@mstdn.social` or
`@ana.bsky.social`. A Bluesky handle is read whole, dots and all, never as
somebody here with its first part as their handle: `@worf.bsky.social` is
not `@worf` (`utils/contentfilter/mention.js`, `utils/hashtagTyping.js`;
the services' `entities.ParseMentions`), while "thanks @worf." is. A long post keeps
such a handle as words: neither the editor's autolink nor its Markdown
reader (marked) makes it a link to write an email to (`useLongEditor.js`).

### Suggestions

Suggestions of who to follow come from the installation's recommendation
service (`/recommendations/`; the services' `docs/recommendations.md`). The
service is optional, and everything here draws nothing where there is none:
a request that fails as it does without the service
(`utils/recommendations.js#isAbsent`) is taken as there being no suggestions.

1. **Who to follow** on the home page, above the feed
   (`containers/recommendations/WhoToFollow.jsx`): three people, each with the
   reason, **+ Follow** and a ✕ for not interested, and a button on to the
   rest. As wide as the feeds: when they are read in columns, the three are
   side by side, each outlined like a card with its ✕ a small circle on the
   top left corner; otherwise a list. Not drawn while it is read or when there is nobody. The ✕ in
   its header puts the whole card away for seven days, remembered in the
   browser (`utils/recommendations.js#hide`); Reset on the Recommendations
   page brings it back.
2. **The page** at `/recommendations` (`containers/recommendations/index.jsx`):
   People, Groups, Events and Channels (roadmap rows 111 and 147), the open tab in
   the address (`?kind=group`), as cards with the reason inside each, under
   the name; on a mobile the tabs slide, never wrap. On a wide screen the
   cards are in columns with the tabs above, or in one column with the
   tabs beside them, as on Home (`useFeedView`'s `SUGGESTIONS`); the view's
   buttons, then the weights and the preferences, are at the end of the
   tabs' row, or above the tabs beside the cards. The onboarding's
   Recommended step offers people, groups and channels. An event is drawn with the event's
   own card and is not followed from here. It is in the left menu as
   **Recommendations**, where the installation has the service
   (`useHasSuggestions.js` asks once).
3. **Feeds,** the last tab (`?kind=feed`, `containers/recommendations/SharedFeeds.jsx`),
   is not chosen by the recommendation service: it is the feeds people have
   shared that the viewer may open, newest first (feed-service,
   `GET /feeds/discover`), without the viewer's own, each with the button
   that adds it to the home page. The weights and preferences beside the
   tabs do not change it.
4. **What counts** is the viewer's to weigh. The button beside the tabs, and
   one in settings, opens a dialog of sliders
   (`containers/recommendations/WeightsDialog.jsx`), one for each of the five
   reasons that change most what is suggested (`ADJUSTABLE` in
   `utils/recommendations.js`: people the viewer follows follow or cite
   them, they post about the same things, the viewer liked their posts,
   they follow the viewer; 2026-12-12), from nothing, which
   leaves the reason out, to the most there is; the rest count at the
   installation's own weights. Reset puts them back to the installation's
   own. Saved, the list is read again. The server
   names a reason in snake case and the keys of what it sends are put in
   camel case on the way in: `utils/recommendations.js#weightKey` is the one
   place that knows.
   The last slider is not a reason: how lately a person must have been here
   to be suggested at all, over the steps the server gives, from the last
   month to any time. A year unless the viewer says.
5. **The reason is always shown.** `utils/recommendations.js#reasonText`
   puts the first reason into words from what the service sent with it
   ("Followed by Ana and 2 others"), and counts where it may name nobody.
6. **Not interested** takes a suggestion out at once and tells the service,
   which does not make it again.
7. **What the viewer is recommended** is chosen on the Recommendations page
   itself, from the cog beside the weights
   (`containers/recommendations/PreferencesDialog.jsx`): whether people, groups
   and events are suggested, whether what they like and post is used, and
   the suggestions they removed, each to be taken back.
8. **Whether they are suggested to others** is a privacy choice, and is the
   one switch in Settings › Privacy
   (`containers/actors/Settings/Suggestions.jsx`).
9. **Related posts and similar profiles** (roadmap row 215,
   `containers/recommendations/Related.jsx`): what the same edges lead to,
   from the same service, each with why
   (`utils/recommendations.js#similarReasonText`: "Also in Reading list",
   "Also about #lichens", "The same admins"). **Related posts**, of any
   kind, are a card beside a post, under Cited by, on its own page, and not
   on a collection's, whose posts are its own; a post's page has its side
   column when there are some. Whatever kind of post it is beside, its
   related photos (`kind=photo`) are a grid of pictures, three a row, nine
   at most, and with fewer the full rows there are, never one half full
   (`picturesShown`; 2026-12-13), each opening its post, and up
   to three of other kinds (`kind=other`) are rows under it, their text
   with no picture (`avatar={false}`) and a small icon before it of what
   kind of post each is, the icon of its tab on a profile
   (`actors/Read/tabIcons.jsx`), its name for a screen reader; the word
   for the kind is then left out of the line under it (2026-12-16). A photo behind a content
   warning is not in the grid; when none of them is a picture, the photos
   are rows too. See all, when there are more, opens every
   one of them, a hundred at most, by how related they are, whatever their
   kind, in the light box a collection's posts open in (`media/Stepper`,
   given the posts), from the most related, its bar saying "Related to"
   the post; no new kind of view (2026-12-13). While they are
   read, See all is MUI's loading button, a spinner in place of its words
   (2026-12-13). For somebody
   signed in, a Tune button in its header opens the dialog of item 4
   (`WeightsDialog.jsx`, `set="related"`) with the related posts' own five
   reasons and no "last here" slider; Save is off while every reason is
   Off, which would leave no card to open it from. Saved, it is said on
   the window (`RELATED_WEIGHTS_CHANGED`) and the card reads again,
   keeping what it shows until the new answer comes (roadmap row 216). Both cards are
   marked by two circles that overlap, what two things share. **Similar people**, **groups**, **events** or
   **channels**, of the profile's own kind, are its last card, the best
   three, above its posts on a mobile. Related posts are rows as Cited by
   has them (`components/Citations.jsx`, `PostRow`). Their rows, a
   similar profile's, Cited by's and an article's citations have a line
   between them and none after the last (`dividedRowsSx`): white space
   alone left them apart from the rest of the page (2026-12-13). A similar profile's
   row is its photo, small, its name and its handle, with no reason: who to
   follow needs no case made for them; and never one the viewer follows
   already (2026-12-13). For somebody
   signed in, at the row's end is its Follow button (`controls/Follow.jsx`,
   small, as text), + Follow, + Follow back or Following, from the
   viewer's follow state the answer carries, none for an event, as on
   Recommendations; and after it a small ✕, Remove, that
   turns it down for good, here and on Recommendations
   (`POST /recommendations/dismissals`): the card reads its three again,
   and the next takes its place. The name and the handle are cut short
   before the two, so the row stays one row in the narrow column beside a
   profile's posts (2026-12-13). See all, when there are more,
   opens every one, a hundred at most, in a dialog
   (`recommendations/SimilarProfilesDialog.jsx`, full screen on a mobile,
   twelve read at a time as it scrolls), in the same rows as the card
   (`SimilarRow`, 2026-12-13). Not the light
   box related posts open in: these are profiles to follow, not posts to
   read one by one (2026-12-13). Turning one down there reads
   the card again too (`SIMILAR_DISMISSED`, said on the window). For visitors
   too, and nothing at all, not even while it is asked, when there is
   nothing.

### Videos

A video post plays in `components/VideoPlayer.jsx`, the browser's own
player with a cog in its top corner that opens the sizes in a menu, the one playing ticked. Posting one is a composer of its
own, because a video is too big to be sent with the post (the services'
`docs/videos.md`).

1. **Whether there is video at all** is the installation's choice. Where it
   is off, the server leaves the video feature off every profile, so there
   is no Video composer and no Videos tab, and nothing here has to hide
   them. NodeInfo's `videoUploads`, `videoMaxBytes`, `videoMaxSeconds`,
   `animationMaxBytes` and `animationMaxSeconds` say what is allowed
   (`utils/videos.js`). The same holds for every kind a server may leave
   out in its `instance.json` (anahita-services' `docs/instance-features.md`):
   profile tabs and composers follow the features the server sends, and
   NodeInfo's `offers` (`utils/offers.js`) takes Groups, Events and
   Channels out of the menu, a group's and a channel's Events tab, the recommendations'
   tabs and the buttons that make them (`permissions/actor.js`).
2. **Posting** (`containers/media/Composer/Video`): the file is refused at
   once if it is not a video or is too large. `useVideoUpload.js` then
   begins the upload, cuts the file into parts and sends them to storage
   three at a time, each tried again when it fails, asking for addresses a
   few at a time. The page has to stay open for that, and says so, with how
   far it has got and about how many minutes are left
   (`utils/videos.js#minutesLeft`). While it is sent the screen is kept on
   where the browser can (Screen Wake Lock), asked for again when the page
   is back in front, since a mobile that sleeps holds the page. When
   everything is sent the server prepares the video, and the page can be
   left: the app asks after it and says when it is posted, on whatever page
   is open, and puts the post at the head of an open feed it belongs in. A
   video posted from the + button goes on being sent from page to page (see
   Posting, above); one sent from a reply or the media library stops when
   its page is left.
3. **Videos on the way** are listed at the head of the home feed: ones still being
   prepared, and ones that failed in the last day, each with why.
4. **The parts go to storage, not to the API**, through an axios instance
   of their own (`api/videos.js#sendPart`) that sends no cookies and none
   of the API's handling.
5. **Playing:** a video is kept at a few sizes. It starts at 720p, at the
   smallest where the browser says the connection is slow, or at the size
   chosen last time, which is kept in the browser (`utils/videos.js#pick`).
   1080p and above are played only when chosen. Changing size carries on
   from the same moment. Nothing changes size while playing.
6. **A video's files are paths under the API** (`video.files[].url`,
   `video.poster`), which ask each time whether the viewer may see the post
   and send the browser on to storage. The player is a plain `<video>`, so
   the browser sends the session cookie itself.
7. **A GIF or an animated PNG** is posted from the Video composer too,
   which lists them with the video formats and holds them to their own,
   smaller limits (`utils/videos.js#problem`). The server makes it a
   silent clip and marks the post `video.loop`. Where video is off there
   is no Video composer, so none can be posted; the Photo composer takes
   JPEG and PNG pictures as before, and keeps an animated PNG still. A
   picture that does not move is refused by the server as `still`, and the
   composer says to post it as a photo.
8. **A looping post plays in `components/LoopingClip.jsx`**, which
   `VideoPlayer` hands it to: muted, on a loop, with no controls or sizes.
   It plays only while at least half of it is in view and stops when
   scrolled away, so only the few on the screen move, not every one on a
   long page. Where the reader asked for less motion
   (`prefers-reduced-motion`) it waits to be pressed. The whole picture is
   one button that stops and starts it, and a small "GIF" sits in its
   corner.
9. A video is a kind of post like the others: `/videos/:id`, the `videos`
   namespace in the store, and the kind `video` in custom feeds.
10. **An audio post** (`node.medium.video-service.audio.v1`, roadmap row
    137) is a sound, posted with the Audio button beside Video in the short
    composer where the profile's `composers` has `audio`. Its file picker
    takes the sounds the server takes (`utils/audio.js`: MP3, M4A, AAC, Ogg,
    Opus, WAV, FLAC, WebM sound), and it is sent through the same upload as
    a video (`useVideoUpload.js`, which keeps its `kind` so that what is said
    of it says audio); the server makes it one M4A file. A sound can be
    recorded in the composer too, where the server allows it (NodeInfo's
    `audioRecording`, `AUDIO_RECORDING` in the services, off unless said;
    `audioUploads` says whether sound may be posted at all), with the
    microphone icon beside Audio
    (`Composer/useVoiceRecorder.js`, the browser's own `MediaRecorder`; the
    user, 2026-11-08): while recording, the player it will be
    (`Composer/RecordingPlayer.jsx`, roadmap row 184): the writer's photo
    with a round stop button, which is Done, and the waveform growing
    from the left as they speak, in a pill of the theme's secondary
    colour with its bars and stop button in that colour's text colour, as
    the message line records (red until 2026-12-27, when we chose a calm
    colour that makes nobody nervous; `BAR_STEP` and `barsFor` from
    `VoiceNote.jsx` give it a bubble's bars), from
    how loud the microphone is ten times a second on a decibel scale, as
    ears hear it (the Web Audio
    API's analyser, on the device, nothing sent; `utils/microphoneLevels.js`,
    which a message's voice note shares), with the time and Cancel
    under it. The microphone is asked for stereo, gain control and noise
    suppression on, echo cancellation off, and the recorder for 128 kbit/s
    (2026-11-29); a browser that cannot do one records with its
    own. Then it is taken as a sound chosen is, M4A
    or WebM as the browser records, stopping by itself at the longest a
    sound may be. Any sound, recorded or chosen, can be listened to before
    it is posted, in the same player as a posted one, its waveform and its
    length measured in the browser from the file itself
    (`Composer/useSoundPeaks.js`, the Web Audio API's `decodeAudioData`;
    nothing is fetched), and the writer's profile photo for its picture.
    A posted one plays in
    `components/AudioPlayer.jsx` (roadmap row 184, phase 1), our own
    player in place of the browser's: the cover, square, with a round play
    button in the theme's colour over it, and beside it the waveform, which
    is the progress bar (played in the theme's colour, the rest grey),
    drawn from the 100 peaks the server sends as `audio.peaks`, two to a
    bar, or even bars for a sound from before they were measured; the time
    played and the time left under it. MUI's `Slider` lies over the
    waveform, unseen, for taps, drags, the arrow keys and screen readers.
    One sound plays at a time (`utils/audioPlayer.js`), and the speed, 1×,
    1.5× or 2×, is chosen behind a cog at the end of its times, the
    player's own settings (2026-11-29), and kept in the browser
    for every sound. Its picture (phase 2) is the cover its author gave it:
    chosen in the composer beside the sound, Add cover (a picture icon
    beside ✕), made ready as a photo is (`utils/preparePhoto`: a
    camera's HEIC made a JPEG, its longest side 2048 pixels), sent with the
    upload before it is complete (`api.videos.cover`,
    `POST /videos/uploads/:id/cover`), so that it is there when the post
    first goes out, and a refusal said, the sound going without it; or later (Add cover, Change cover
    and Remove cover in its ⋮ menu,
    `controls/medium/AudioCover.jsx`, kept by identity-image-service at
    `/covers/:id/` as any post's cover is, and shown square, centred), then
    the picture the file carried, then the author's profile photo, so that
    no sound is blank; never as a banner across the top, as an article's
    is. It is drawn wherever a video's player is. It is at `/audio/:id` here, read, edited and deleted at
    video-service's addresses, and kept in the `videos` namespace of the
    store (`utils/node.js#getNamespace`); a profile's Audio tab lists them
    with `GET /videos/:owner_id/?type=audio`. The kind word is `audio`
    (`utils/node.js#pluralOf`, never "audios"), in tabs, addresses and
    custom feeds. It is downloaded as a video is. Uploads the server lists
    (`Composer/VideoUploads.jsx`) do not say their kind, so they are worded
    as videos.
    **An audio album** (roadmap row 205) is an audio post of up to 20
    recordings (`audioMaxFiles` in NodeInfo, `utils/audio.js#maxFiles`):
    sounds picked together with the Audio button, several at once
    (`AttachButtons`' `onSounds`, `useShortFiles`' `takeSounds`), listed
    under the file's line, each with a name field whose placeholder is its
    file's name, and ✕ to take one out (`Composer/AlbumRecordings.jsx`);
    with one left it is a sound alone. Not in a thread: Add to thread is
    off while it is there. Sent one after another with one progress
    (`useVideoUpload`'s `startAlbum`): the first carries the post and
    `album_size`, each after `album` and `position`; the post is made by
    the server once the last is ready, and is followed until any upload is
    `ready` (`albumStateOf`), the ones that failed named in the notice
    that it is posted. It plays in the same player, with its recordings
    listed under it, each with its name and length, the one playing
    marked: tapped, one plays; one ended, the next, in order or, with
    shuffle on (beside the cog), one not yet played
    (`utils/audioPlayer.js#nextOf`). Its cover image (roadmap row 226) is
    wide (1.91 : 1, as an article's cover) and full width above the
    player, a square picture cut to its middle, the one chosen for it, else
    its first recording's own picture, never its author's profile photo,
    and with neither there is none; how many recordings and how long are
    said once under the player; each recording has the picture its own
    file carried beside its name (`recordings[].cover`), else the album's
    cover image, and the one playing has it behind the play button. A sound alone keeps its small
    square cover. **One player for the whole app** (roadmap row 226,
    `components/player/SharedPlayer.jsx`, round the routes in
    `containers/Root.jsx`) holds the only `<audio>` for a posted sound,
    so that it goes on playing from page to page, while the site is open
    in the tab; a post's player shows it while its post is the one
    playing, and starts it when tapped. The composer's sound, not posted
    yet, plays on its own. What plays is in a bar at the bottom of the
    screen (`components/player/NowPlaying.jsx`), calm: the recording's
    picture (its own, else the post's, as its player shows it: never a
    blank square), its name leading to its post and whose it is, previous, play
    and next, where it is with its times, shuffle for an album, and ✕,
    which stops it and closes the bar; on a mobile, above the bottom
    navigation, its picture, name, play, next for an album and ✕, where
    it is a thin line along its top. While it shows, its height is
    `--now-playing-height` on the page, which the page's foot and the +
    button make room for. The device is told what plays (the Media
    Session API): a mobile's lock screen and a keyboard's media keys play,
    pause and skip. The site's logo leads home within the app, as every
    link does: a page loaded afresh would stop what plays. Edit renames its recordings, one
    field each, sent as `recordings`, none empty; the recordings
    themselves are final.

### Downloading

A photo, a video or an audio post has Download in its menu wherever it
is shown: a feed, a profile's lists, search, a hashtag's or a location's
list, the lightbox and its own page (`DownloadMenuItem`, in
`MediaMenu.jsx` and `feed/Menu.jsx`; 2026-12-08), where the
server said this viewer may download it (`authorized.download`, sent in
every list since Anahita Services v1.13.2; `utils/downloads.js`). A post
with several images opens a list beside it, one for each. A visitor, who
has no menu, has a Download button in the row under the post on its own
page. Whoever posted it decides, and it is off until they say otherwise.
It is not a button in a card's row, where one more did not fit on a
mobile.

1. **When posting**, the photo and video composers have a download button
   among the post's options (`components/DownloadOptionButton.jsx`), which
   starts on what the profile being posted on says.
2. **Afterwards**, "Allow download" and "Do not allow download" are in the
   post's menu on its own page, for whoever may edit it
   (`containers/controls/medium/Download.jsx`).
3. **The default** is a switch under Settings › Permissions, for a person
   and for a group, not for an event
   (`containers/actors/Settings/DownloadDefault.jsx`).
4. **The download** sends the browser to the API's address for the file,
   which answers with something to save, so the page stays where it is. A
   post with several images offers each in a short menu.

### Download your data

**Settings › Your data › Download your data**
(`containers/actors/Settings/DataExport.jsx`), on the viewer's own
settings: a copy of everything they put here, as one file, from the
installation's import-export service (`/exports`; the services'
`docs/data-export.md`). The tab is "Your data", our word
(2026-11-08), where Mastodon says "Import and export"; it holds this card
and the import's, below.

1. **Asking** opens the step-up dialog (`containers/auth/StepUp`) when the
   server says a fresh proof is needed, and asks again once it is given.
2. **While it is made**, the card asks after it every five seconds and can
   be left; it can be cancelled.
3. **When it is ready**, the card says how big it is and until when it is
   kept. Download asks the server for the file's address at the press: the
   address is good for a few minutes, so one read with the page may have
   run out.
4. **One at a time, and one a week** unless the installation says
   otherwise. The card says when the next can be asked for
   (`utils/exports.js#canAsk`).
5. **Where there is no export service**, the card says the download is not
   available here (`utils/exports.js#isAbsent`).

**Settings › Your data › Bring your lists in**
(`containers/actors/Settings/DataImport.jsx`, `api/imports.js`; roadmap
row 124): who the viewer follows, blocks and mutes, and what they saved,
from another Anahita's download or a CSV of Mastodon's or Misskey's
(`/imports`; the services' `docs/imports.md`).

1. **Upload** reads a file at once. A CSV whose kind the server cannot
   tell (`kind_unknown`) asks "What does this file list?" with a select,
   and Continue sends it again with the answer.
2. **What is in it** is a tick for each kind, all ticked, with how many
   ("272 people to follow"), and a line saying nothing is done until
   Import, and how. Cancel and Import, side by side.
3. **While it runs**, a bar and "Importing: 120 of 272"; the card asks
   after it every five seconds and can be left, or cancelled.
4. **When it is done**, a line says so, or how many could not be brought
   in, with Download list (`/imports/:id/failed`) beside Upload.
5. **Every button in the two cards is full width,** alone or in a pair:
   Download with its arrow down, Upload with its arrow up (2026-11-08), an exception to the rule that a lone button is its own
   size.

**Settings › Your data › Delete old posts**
(`containers/actors/Settings/OldPosts.jsx`, `api/oldPosts.js`,
`utils/oldPosts.js`; roadmap row 132): the viewer's posts and replies
older than an age they choose are deleted, here and on other servers, by
the services' sweeper (`/people/:id/old-posts`; the services'
`docs/account-lifecycle.md`, "Deleting old posts"). Off for everybody.

1. **Delete posts** is a select: Never, or older than a month, three
   months, six months, a year or two years.
2. **Keep** is four ticks, all ticked at first: pinned posts, posts they
   saved, articles, and posts with at least 10 likes and reposts. They
   stay when it is Never, only not to be changed, so that the card keeps
   its height.
3. **A line under them** says how many posts would be deleted by this
   time tomorrow, read again at each change without saving it.
4. **Save**, full width, the card's one action, and not saved at each
   change as other settings are: deleting cannot be undone. Saved, the
   alert says the day it starts, a day later.

### People in a photo or a video

Who is in a photo or a video (roadmap row 103) shows on its page, right
under the picture or the player, and in the theatre above its words:
"With Worf and Dax", each a link, joined as the reader's language joins a
list (`containers/media/PeopleInPost.jsx`, `api/peopleTags.js`). A tag
waiting for somebody shows only to them and the post's author, marked as
waiting; the person tagged accepts or declines it there, or takes
themselves out later with **Remove me**. Not on cards in a feed, which would
ask the server once for every card. Who may tag whom is anahita-services'
`docs/permissions.md`.

Its author tags people with **Tag people**: in the composer, among its small
buttons once there are photos, the people chosen shown as chips and tagged
as soon as the post is made; and from a photo's or a video's menu, which
adds and takes off (`containers/media/TagPeopleDialog.jsx`). Each person
decides: tagged at once, asked first, or not at all, and the author is told
who is asked and who cannot be. People are found by name or by handle.

### Camera details

How a photo was taken (roadmap row 192), as the services answer it on each
of a post's `files` (`camera`), only while its author shares it (Settings ›
Privacy, "Show camera details": `containers/actors/Settings/CameraDetails.jsx`,
`api/cameraDetails.js`) or as the server it came from sent it. On a photo's
own page alone, for the picture in view: one line under it, "Fujifilm X-T5 ·
23 mm · ƒ/2.8 · 1/250 s · ISO 200", which opens a small dialog naming each,
the 35 mm equivalent among them when it is not the focal length itself,
and "Taken on" beside "Posted on" (`components/CameraDetails.jsx`,
`utils/cameraDetails.js`). A photo the browser draws again before sending
it, smaller or as a JPEG, loses its EXIF, so its camera details are read
from the original first, with exifr, and sent beside it as `camera`
(`utils/photoCamera.js`); never where it was taken. What is kept, and the
rules, are anahita-services' `docs/photos.md`, "Camera details".

### Locations of a new post

**Location** on the short composer's second step, and the pin among the
extended composer's small buttons, **Add location**, tag a new post with up to five locations
(`containers/media/Composer/usePostLocations.jsx`, `LocationPicker.jsx`; roadmap
row 82, part 3). Not replies, which belong to their thread, and not a video,
whose post is made only once its upload is ready.

1. **Choosing:** a popover with a search as one types (on a mobile, from
   the short composer's second step, a page of its own with the whole
   screen, and back), the arrow keys and
   Enter, and a **Near me** chip that asks the browser for one position only
   when it is tapped, to put the nearest first; it is used for that search and
   kept nowhere.
2. **A new one:** the last line, **Add "…" as a new location**, for those who
   may add one (`LOCATIONS_FROM`), opens the Add locations form with the name
   filled in, and what it makes is chosen.
3. **Shown** as chips, under the Location row of the short composer and under the text
   in the extended composer, removed with their ✕.
4. **From a photo's position:** when a photo with a GPS position is picked
   for a post, the browser reads it (`utils/photoPosition.js`, with
   `exifr`, loaded only then, reading only the start of the file), and the
   popover offers **This photo has a location. Suggest locations near it?**
   Only when that is tapped is the position used, once, as the point of that
   search, and as the pin's start if a new location is added; it is never
   shown, sent elsewhere or kept, and the file uploaded is the one chosen,
   stripped on the server as always (roadmap row 82, part 5).
5. **Kept** with the draft in this browser, one list for each profile, shared
   by the short box and the extended composer, so they come along when one
   becomes the other.
6. **On posting** they are sent with the post (`location_ids`), and the
   server ties them as it makes it, before it goes to other servers, which it
   then goes with: the first as its `location`, all as `Place`s in its `tag`
   (2026-10-19: choosing them is the author's consent, for that
   post; part 3b). Where the post will go out, a line under the chips says
   so. A draft kept on the server is tied to them before it is published.
   A form sends a list as the same key once for each item
   (`utils/api.js#constructFormData`).

### Link previews

A note with a link in it can carry a card for the link: the page's picture,
site, title and a line about it (`components/LinkPreviewCard.jsx`). The
card comes from the installation's link preview service (`/link-previews`;
the services' `docs/link-previews.md`), which is optional: with none there
is simply no card.

1. **While a note is written**, `containers/media/Composer/useLinkPreview.js`
   finds the first link once the writer has paused for half a second, or
   at once when it was pasted, and asks for its card. The ✕ on the card posts the note without it. A link
   with nothing to show, or whose card was taken off, is not asked for
   again. Each note of a thread written in one go finds its own
   card the same way, and sends it with it, where it has no photos.
2. **While a note is edited** on its own page the same hook is used, given
   the card the note already has, which it shows without asking again. A
   different link gets its own card, and the ✕ saves the note without one
   (`link_preview_remove`).
3. **A reply is a note** and has the card the same way: the reply box
   (`containers/replies/ReplyForm.jsx`) uses the same hook, for a new reply
   and for one being changed, and a reply shows its card under its text.
4. **The note is sent with the link only** (`link_preview_url`). What the
   card says is what the server read off the page, never what the browser
   sends.
5. **On a post**, the card is `linkPreview` on the node, drawn under the
   text on the feed, on cards and on the post's own page. Its picture is the
   installation's own copy (`utils/linkPreviews.js#imageOf`), so reading a
   note asks nothing of the other site.
6. **A link to a video elsewhere** (YouTube, Vimeo and the like) is a
   card like any other, which leads to the source: nothing from another
   site plays within a post. A card is drawn when it has an address and a
   title (`utils/linkPreviews.js#isShown`).

### Titles and tags

`components/HeaderMeta.jsx` keeps the tab's title and the page's tags in
step as the viewer moves about. A site a link is pasted into never sees
them: it runs no JavaScript. What it reads is written into `index.html` by
the services' `web-shell`, when the app is hosted through it
([Deploying](deploying.md#through-the-web-shell)). The server's name and
description in the build's `index.html` are what the shell uses for pages
with nothing of their own to say.

The shell also serves RSS feeds, a profile's, a hashtag's, a location's and
a shared custom feed's, at their address and `.rss` (`/@ana.rss`), and
names each in its page's head (roadmap row 186; anahita-services
`docs/web-shell.md`, RSS feeds). The app itself shows no RSS button, as
Mastodon and Bluesky show none.

### Privacy and permissions in settings

A profile's settings keep two things apart:

- **Privacy** is who can see what: who can see the profile, whether
  reposts show on it, who is blocked, and whether the person is suggested
  to others. (Its key in the code and in the address is still `access`.)
- **Permissions** is who can do what: who can post and reply, who can
  quote, and whether new photos and videos start out downloadable.

A setting goes where its question does. What somebody is shown, such as
which recommendations, is neither, and is chosen where it is shown.

### A verified domain

A person, a group or a channel may prove it holds a domain by a TXT
record (anahita-services roadmap row 63; its `docs/profiles.md`, "Its
domain"):

1. **The Domain card** (`actors/Settings/Domain.jsx`), in a person's
   Account section after Info, and on a group's or a channel's Info tab
   under its info. Add domain asks for the domain, then the record to add,
   its name and value each copied when pressed; Check looks for it at
   once, and the line under the record says what was found. Adding,
   changing and removing ask for a step-up first (`useStepUp`). A
   channel's domain comes from its feed, and is changed only with the feed.
   Once verified, a person's or a channel's card gives the link to paste
   on the site's home page, `<a rel="me" href="…/@handle">`, for servers
   on the fediverse to tick the domain they are sent as a profile link.
2. **The mark** (`components/VerifiedMark.jsx`), a tick after the name
   wherever a profile's name is drawn: the top of its page, its card, a
   row in a list, a post's and a reply's header, an embed. Its tooltip
   names the domain. Only when `verified` and `verified_domain` are both
   sent; a post's `author` carries them too.
3. **When it lapses,** gone a week, the person, or the admins, are told
   (`notifications:domainLapsed`), and the card shows the record again.

### Sharing

Share is the paper plane. It opens one dialog for the whole app
(`containers/share/Dialog.jsx`, drawn once beside the routes) with the link
and the ways to send it: copy it, email it, post it on Mastodon or Bluesky,
and, where the browser has one, the device's own share sheet ("More
options"), which has every app the person uses. Mastodon asks for the
person's server the first time and keeps it in the browser.
Where the server offers messages, a post can be sent in a message too,
first in the list: **Send in a message** opens `containers/messages/Send.jsx`,
the latest chats to tick and a field for people, each sent to in the chat
of two there is or a new one, and a line to go with it.

On a mobile (below `sm`) with a share sheet of its own, Share opens that
sheet at once, with no dialog: the sheet has copying, email, messages and
the Mastodon and Bluesky apps already. The dialog stays for a desktop, where
the sheet has no Mastodon or Bluesky; for something not public, whose note
says who can open it; for a post somebody signed in can send in a message,
which the sheet cannot do; and when the sheet will not open.

1. **Anything on a page opens it** through `utils/share.js#open`:
   `ShareAction`, `ShareButton` and `ShareMenuItem` in
   `containers/controls/Share.jsx`. A menu can close behind its item, since
   the dialog is not the menu's.
2. **Where it is:** under a post, in the row with like, reply and repost, in
   a feed, in a list and on its page; a profile's menu; a shared custom
   feed.
3. **Only what a visitor could open is sent beyond the server.** Something that
   is not public, and anything on a members-only server, is offered to copy and
   nothing else, with a note saying who can open the link.
4. **Nothing is counted, and nothing is sent to the server** but a post
   sent in a message. The links to other networks are plain addresses, and
   no script of theirs is loaded.

### The width of a page

`App.jsx` wraps every page in one `Container`, which sets the most a page can
be and its gutters. Inside it a page chooses its own width.
`components/PageColumn.jsx` is the usual choice: the whole width on a mobile,
centred at 600px at most on anything wider, or all of it with `wide`. Home,
the pages of custom feeds and the event forms use it. A post's own page has
the post and its replies under it in two thirds of the page and, in the last
third, its Locations and Cited by, each a card, one under the other; each
only when it has something in it, here and as a tab in the light box
(`useIsCited` in `media/Read/CitedByTab.jsx`, `locations/useLocations.js`;
2026-12-06). With neither, the post and its replies are in the
middle, a sixth of the page empty on either side, 2:8:2, and 8:4 only once
something is known to go beside them (`media/Read/Default.jsx`; 2026-12-07). `MediaRead.jsx` reads the locations once, for the card and
for this. Each post in Cited by says what kind it is before
who wrote it, "Collection · Worf Mogh @worf" (`kindOf` in
`components/Citations.jsx`, `media:kinds`). A location is added from **Add location** in the
post's menu, or a profile's, for whoever may tie it to one
(`locations/useAddLocation.jsx`); it tells every list of the node's locations
on the page to read them again (`LOCATIONS_CHANGED`). The card's − takes one
away. Past five a post's, the server refuses another, and an alert says so. On a narrow
screen all four are one under another, at most 800px. Each stays in view beside the others. A post
on a profile other than its author's says whose above them, as in a list. An
article's or a topic's text there is larger, 18px (`size="reading"` in
`components/NodeBody.jsx`); its citations, replies and everything else are not.
A profile lays itself out.

Home and a profile have two views on a wide screen, chosen by the same pair
of buttons and kept in the browser (`containers/feeds/useFeedView.js`);
Explore and Recommendations have the same two, as Home has them, each kept
apart (see *Explore* and *Suggestions*):

| View | Home | A profile |
| --- | --- | --- |
| One post under another | Posts at 600px, centred, with vertical tabs beside them | Details, at least 240px, beside posts at most 600px and vertical tabs at 160px; every tab's list is one column (`FixedColumns` in `components/BreakpointMasonry.jsx`) |
| Columns | The width of the page, with the tabs above | The same, with the tabs above. Posts are two columns beside its details, and a profile's other lists have the width of the page |

The vertical tabs stay in view as the page scrolls. The pair of buttons is 160px
wide wherever it is (`components/SideTabs.jsx`): beside the tabs on Home, and in
the header on a profile.
Below the `md` breakpoint there is one column with the tabs above, and no
buttons.

### Describing photos

Each image of a photo post has its own description, for people who cannot
see it (`altText` on each of `medium.files`).

- **Writing it** is a field under each photo in the composer and in a
  photo post's Edit (`components/PhotoFilesEditor.jsx`). The photos are a row
  that is swiped through one at a time, like the slides a reader sees,
  each with its place in the order and the way to remove it; a photo just
  picked is the one shown. Under a photo with no description is a prompt,
  "Add an alt description", with why in a line beneath it; pressing it
  opens the field, which is called "Alt description" so that it is not
  taken for the post's own description just below. It is never required.
- **Hearing it:** it is the `alt` of the image wherever a photo is drawn
  (`utils/photoFiles.js#altOf`, which falls back to the post's title).
- **Reading it:** `components/AltBadge.jsx` puts "ALT" in the corner of a
  photo that has a description of its own (`descriptionOf`, which does not
  fall back), and shows it when pressed. It sits over photos that are
  links or open the lightbox, and pressing it does neither.

### Focal points

Whoever posts a picture may tap where its subject is, and every crop of
it keeps that in view. The point is Mastodon's: `[x, y]`, each from −1 to
1, the middle `[0, 0]`; the services send it as `focalPoint` on each size
of a picture, and leave it out for the middle (anahita-services:
`docs/photos.md`, "Focal points").

| Picture | Where it is set | Saved by |
| --- | --- | --- |
| A photo post's photo | the focus button at the bottom right of each photo in the composer and in a photo post's Edit (`PhotoFileSlide.jsx`) | the post's own Save (`utils/photoFiles.js#toRequest`) |
| A cover photo | dragged in place: at once after an upload, and from Reposition in the cover's menu (`components/CoverReposition.jsx`) | `api/cover.js#editFocalPoint` |
| A profile photo | Focal point in its menu (`containers/actors/Read/Avatar.jsx`, `Forms/Avatar.jsx`) | `api/avatar.js#editFocalPoint` |

For a photo and a profile photo, `components/FocalPointDialog.jsx` shows
the whole picture with a ring where the point is, and under it the shapes
the picture is cut to, as they will be: 4 to 5, square and 1.91 to 1 for
a photo, a circle for a profile photo. A tap or a click puts the point
there; the arrow keys move it a tenth at a time.

A cover is moved where it is, as most sites let one be placed: few
people crop a picture to a band before they upload it. Over the cover,
"Drag to reposition", with Cancel and Save at its bottom right; the
picture follows the pointer or the finger up and down, or across when it
is wider than the band, and the arrow keys move it the same way. What is
dragged is the cover's focal point, worked out from how far the picture
overflows its band, so that cards and link cards cut it as the band
shows it. Cancel after an upload leaves it in the middle.

Every crop turns the point into CSS with `utils/focal.js#position`,
Mastodon's own formula: `object-position` on an image, or
`background-position` on a `CardMedia`; `utils/node.js` has
`getAvatarPosition` and `getCoverPosition`. A subject near an edge stays
near that edge of the crop: in view, not centred. The lightbox shows the
whole picture, so it ignores the point (`focused` on `PhotoSlideImage`).

### Pictures that are no longer kept

The server removes the pictures of a post from another server once the
post has been left alone for a while, and copies them again when asked. A
post whose pictures are gone has no `files` and carries
`mediaRemoved: { count, alts, gone }`.

`components/RemovedPictures.jsx` is drawn where the pictures were: how
many there were, what each showed, and a button that asks for them
(`api/federation.js#restorePictures`, which goes to whichever service the
post came through). When they are back it reads the post again and draws
them itself. On the post's own page it asks at once. When the answer is
that they are no longer to be had, it says so in place of the button.

### New posts in an open feed

A feed that is open asks again, now and then, for its first page
(`containers/feed/useNewPosts.js`, for the home feed and every custom
feed).

- **It asks less and less often, and stops.** After 15 seconds, then 30,
  60, 120 and 240; when the last of those finds nothing, it asks no more
  (`utils/heartbeat.js`). Finding something begins it again at 15 seconds.
  So does the reader coming back to the tab or the window, which is asked
  at once. Nothing is asked while the tab is hidden.
- **At the top of the page, what is new is put in at once.** Further
  down, the page is left alone, since a page that grows above what is
  being read loses the reader's place: a button, "3 new posts", slides
  down into sight (`containers/feed/components/NewPosts.jsx`), under
  Home's tabs where they are held at the top (`--held-tabs-height`), and
  puts them in and goes to the top when pressed. After 5 seconds it slides
  back up, out of the way; it comes again when more posts arrive.
- **In the store** it is `<FEED>_BROWSE_PREPEND` (`reducers/createFeed.js`):
  the page goes before what is held, in the server's order, and what is
  held already is brought up to date. When none of the page is held, more
  was posted than a page holds, and the feed is begun again from it.

### Notifications

The bell in the top bar, on a mobile in the bar at its foot, says how many
notifications are unread, and leads to `/notifications`, the list of them. What the services tell, and to
whom, is in anahita-services' `docs/notifications.md`; none is ever
emailed.

1. **The bell asks; there are no sockets** (`containers/notifications/useUnreadCount.js`).
   It asks at once when the app opens, when the tab is looked at again,
   when the window comes into focus and when the connection comes back;
   then after 15 seconds, 30, 1 minute, 2, and every 5 minutes after that
   (`REACT_APP_NOTIFICATIONS_CHECK_INTERVAL`), for as long as the tab is
   looked at, and never from a tab that is not. Something new, or the
   viewer doing anything that tends to bring answers (a post, a reply, a
   follow: any request but a `GET`, theirs or for notifications), begins it
   again at 15 seconds. Each wait is a fifth longer or shorter at random,
   and a failure keeps the last count. All of it is `utils/heartbeat.js`
   with `holdLast` and `spread`.
2. **One tab asks for all of them.** The tab being looked at takes a Web
   Lock (`anahita-notifications-check`) and tells the others the count over
   a `BroadcastChannel` (`anahita-notifications`); when it is hidden or
   closed, the next one looked at takes over. Where a browser has neither,
   each tab asks for itself.
3. **The count is in the store** (`reducers/notificationsUnread.js`), with
   when the newest was told (`newestAt`, from `GET /notifications/unread-count`).
   Marking one read or deleting an unread one lowers it at once. The list,
   when open, loads again from its start when something newer comes.
4. **The bell's menu** (`containers/notifications/Menu.jsx`), on a desktop:
   the latest eight as on the page, grouped and with their actions, Mark all
   read and See all. Following a link in it reads that one and closes it. On
   a mobile the bell goes to the page.
5. **What one is told about** is a person's own Notifications section in
   settings (`actors/Settings/NotificationChoices.jsx`): nine kinds of
   thing, as the server lists them, on or off, each saved as it is
   switched; the ninth, `removals`, is for posts removed from groups and
   events.
6. **The list** is `containers/notifications/Browse/`. Each kind has its
   words in `notifications` (`notifications:replyAdd` for `reply_add`), and
   `constants/notifications.js` lists the kinds the services send, which a
   test keeps in step with the words; a kind the app does not know says
   `notifications:other`. A decision of the administrators (`moderated`)
   is said from the decision it carries, with its reason under it, and an
   appeal's answer (`appeal_answered`) with the administrator's note. A
   post a group's admins or an event's hosts removed (`removed_by_group`)
   is named by the opening words its `removal` carries, not linked, the
   group first, with the reason a group on another server gave under it
   (anahita-services row 158, item 9). Its
   links stay in the app, unread is said in
   words to a screen reader, and the next page begins after what is on the
   page, so deleting one skips nothing.
7. **Read when opened:** following any of a notification's links marks it
   read, quietly (`Browse/ListItem.jsx`, `onClickCapture`); seeing it in the
   list does not. A profile with no name yet is named by its handle.
8. **Several as one:** likes of one post, reposts of one post and follows of
   one profile come as one line (`ids`, `others`, `others_count`), "dax and 1
   other liked your post" (`notifications:voteupOthers`, in each language's
   plurals), with their pictures overlapping. Reading, opening or deleting
   it does so to all of them, and the bell asks again how many are unread;
   the next page begins after every row on the page. Marking one read keeps
   its line whole (`reducers/notifications.js`).
9. **Actions** under a notification (`Browse/Actions.jsx`), as the server
   says they are still to be done (`actions`): Decline and Accept a request
   to follow, or a request to be tagged in a photo or a video (`answer_tag`,
   roadmap row 103), **+ Follow** whoever followed, and Reply, which leads
   to the post, to be read before it is answered: no reply form under the
   notification (2026-11-22). Using one reads the notification.
   A pair, Decline and Accept, is under the words; + Follow back and Reply,
   one small button, are at the row's end, before the unread dot and the
   ⋮, and the words are cut to two lines, so that every row is as high as
   the next (2026-12-13). On a mobile the button is after the
   time, on its line, where there is room, and the words keep the row's
   width; it goes under the time only where the two do not fit, as in a
   language of longer words. A row's photo is 48 pixels on the
   Notifications page, as elsewhere in the main column, and 40, MUI's own
   Avatar size, in the bell's popup (`compact`).
10. **Mark all read**, in the page's header (the icon alone on a mobile),
    marks every one read (`PATCH /notifications/read-all`), the list and the
    bell with them.
11. **Follow post** in a post's menu subscribes to its replies
    (`containers/controls/medium/NotificationSub.jsx`), and Unfollow post
    ends it. "Post" is in the label because the same menu has Follow for
    the profile the post is on; the code says subscription.

### Messages

Direct messages and chats of up to ten people, on this server, with
people on other ActivityPub servers, and on Bluesky for somebody who has
connected an account (roadmap row 123, phases 1, 2 and 5; the services'
side is their `docs/messages.md`). Text and links, and a post shared, which shows as a
card. The app offers them only where NodeInfo says so
(`metadata.offers.messages`, `utils/offers.js#messages`), and asks for the
scopes `messages:read` and `messages:write` (`constants/auth.js`): somebody
signed in before they were added has them at the next renewal of their
token, within 15 minutes, as auth-service gives Anahita's own apps their
scopes as they are now (anahita-services' `docs/signing-in.md`, Staying
signed in; roadmap row 249); with services before it, they sign in
again. The API
client is `api/messages`; what is worked out from a chat, its title, who
wrote what, how messages are run together, is `utils/messages.js`.

1. **The icon in the top bar** (`containers/messages/Button.jsx`), before
   the bell, and on a mobile second in the bar at the foot of the screen
   (see The bar on a mobile), says how many chats have something unread, with the requests
   and the people asking to join chats the viewer is an admin of
   (`GET /messages/unread`, `reducers/messagesUnread.js`). A new message
   changes the count and nothing else: it is not a notification. It asks
   as the bell does (`useUnreadCount` with its own name, so its own Web
   Lock and `BroadcastChannel`), after 30 seconds, 45, then every minute.
2. **The page** (`containers/messages/index.jsx`): from `md` up, the list
   of chats on the left and the chat open on the right, in one card the
   height of the window; below it, the list or the chat. On a mobile an
   open chat is full screen, over the bars, and keeps above the keyboard
   (`media/Composer/useKeyboardRoom.js`).
3. **The list** (`ChatList.jsx`), its bar as tall as a chat's beside it,
   with the same line under it (`utils/messages.js#HEADER_HEIGHT`): a
   chat's picture (the other person's
   photo, the chat's photo, or two photos overlapping); its title (its
   name; the other person's name; or first names, "Worf, Jadzia and 2
   more") with when beside it, and a dot at the end of the line when
   unread; in a chat of two, the other person's handle under it; then the
   latest message, in up to two lines. Requests
   are a row at its top, with how many; + in the header is New message,
   and ⚙ beside it opens a menu: Mark all as read (`POST
   /messages/chats/read`, requests left as they are; off when nothing is
   unread) and Settings, which opens the viewer's Privacy tab at its
   Messages card (`#messages`). Infinite scroll. Nothing is under the
   chats: somebody new is found in New message. With no chat yet, the
   list says so in a line and one beside it, over New message, full
   width.
   A session that lacks their scopes (403 `insufficient_scope`), which
   with services from row 249 on lasts at most until the token's next
   renewal: the list says to sign in again, with the button to.
4. **A chat** (`Chat.jsx`): bubbles, the viewer's on the right in the
   primary colour, others' on the left; messages from one person within
   five minutes run together, with the name over the first in a chat of
   several and the time under the last, a line for each day, and "New
   messages" above the first message from somebody else since the viewer
   last read the chat, as it opened (`read_message_id`; gone once they
   write) (`utils/messages.js#layOut`). A new message, sent or come in,
   opens its row as it fades in, rising 8 pixels, in 200 ms; one deleted
   or vanished fades as its row closes, so that nothing jumps; what was
   there as the chat opened, and older messages read on scrolling up,
   are simply there (`Arrive.jsx`, a `TransitionGroup` in `Chat.jsx`;
   instant for reduced motion, `styles/index.js`). One's own message, once
   the server has it, keeps the place of its copy being sent, and goes
   on moving as it was. A ⋮ beside a message opens its
   menu (item 6): with a mouse it shows while the pointer is on the
   message, on a touch screen it is always there, and the bubble's text
   can be selected. Links are links (`http` and `https` only). At the start of the chat a line says that messages are kept
   encrypted on the server but not end to end, so that the people who run
   it could read them, centred, with an (i) that says exactly who could
   (`EncryptedNote.jsx`, `components/InfoButton.jsx`, which
   `TitleWithInfo.jsx` uses too). While the chat is open it
   asks for new messages after 3 seconds, then less often, to every 30
   (`utils/heartbeat.js`); what the viewer sends shows at once and is put
   in its place when the server answers. One's own newest message, when it
   is the chat's newest, says Sent before its time; whether it was read is
   never shown (Nobody is tracked).
   **Sounds** (2026-12-27, `utils/messageSounds.js`): a soft tick, one
   880 Hz note, when the server has one's message, and a light rising
   chime, 1320 then 1760 Hz, when somebody else's shows in the open chat,
   and nowhere else, so that the chime and the message come together
   (2026-12-28). When the count on the messages button rises
   (`Button.jsx`), it tells the open chat (`messages.ARRIVED_EVENT`), which
   asks for its newest at once instead of waiting for its next turn.
   The browser makes them with the Web Audio API, a sine through a
   low-pass filter with a quick rise and a fade, so there is no recording
   and nothing of anybody else's to license; we tuned them by ear on a
   page of sliders. Never for one's own messages from another device, nor
   while somebody records or plays a sound (`microphoneLevels.isListening`,
   `audioPlayer.isPlaying`), nor in a hidden tab. On by default; the
   Messages menu (the gear) has Turn sounds off and Turn sounds on, kept
   in the browser, as a sound's speed is.
5. **Writing** (`Composer.jsx`) is one line that grows to six, and sends
   on Enter, Shift and Enter a new line, or with the send button inside
   the line at its end, quiet until there is something to send: unlike a
   reply (AGENTS.md, rule 10), as every app for messages has it (2026-12-26). How much is left shows near the 1,000 characters a message
   may have. In a chat of several, `@` offers the people in it, and only
   them (`people`, from `utils/messages.js` `mentionableOf`), with the
   posts' own list (`useHashtagSuggestions.js`, given `people`: no search,
   no hashtags). Whoever is mentioned sees their `@alias` in bold
   (`linkParts`, given their alias), and the bell says who and in which
   chat (`chat_mention`, its object a `chat`, linked to `/messages/{id}`
   by `utils/node.js` `getURL`).

   On a desktop, an emoji button beside send opens
   `components/EmojiPicker.jsx`: standard emojis from `unicode-emoji-json`
   (Unicode's own list, MIT), loaded the first time it opens, by group or
   by their English names, without those newer than Unicode 15.1 that many
   devices cannot draw yet; no emojis of a server's own (2026-12-26). A mobile has its keyboard's.

   **Photos** (roadmap row 250): a photo button at the start of the
   line opens the system's picker. Each photo picked is made ready as a
   post's is (`utils/preparePhoto.js`) and sent to the chat at once,
   `api.messages.addPhoto` (`usePhotoUploads.js`, given `upload`); it shows
   as a small square over the line (`PhotoPicks.jsx`), with a × to take it
   out and, pressed, a dialog to describe it, "ALT" once described. Up to
   four (`utils/messagePhotos.js` `MAX_PHOTOS`); the button rests at four.
   Send waits until all of them are sent, and a message may be photos
   alone. A chat on Bluesky has no photo button, and a line under the box
   says why (`photosNote`). A chat not begun yet has none either: its
   first message carries no photos (`Draft.jsx`).

   In a bubble (`MessagePhotos.jsx`) the photos come before the words,
   in a frame as round as a bubble: one alone at its own shape, kept
   between a tall 3 by 4 and a wide 2 by 1; two side by side; three with
   the first across the top; four two by two (`messagePhotos.layoutOf`).
   Each keeps its room from its width and height before it arrives, and
   one being sent shows the browser's own copy. Pressed, a photo opens the
   slide show, still (`PhotoSlideshow.jsx`, `still`): it does not play or
   go round, and has Download in its bar, which saves the largest size
   kept, and the photo's description over its foot. No Share: a message's
   photo is not a post. A photo opens only for the people in its chat,
   with their sign-in, so its address is made one at the app's own API
   base (`messagePhotos.local`): the server names its public address,
   which on a development stack is another site than the app's, where the
   browser would not send the sign-in cookie. A message of photos alone
   says how many in the list of chats and in a quote of it
   (`utils/messages.js` `photosSaid`).

   **Voice notes** (roadmap row 256): while the line is empty, a
   microphone stands where send is (`Composer.jsx`). Pressed, the browser
   asks for the microphone once, and the line becomes the recording: a ×
   to cancel at its start, send at its end, which has the focus, so that
   Enter sends too, and between them the voice note being made, in a
   pill of the theme's secondary colour, with its bars and stop button in
   that colour's text colour, the same as a post's composer records, never
   red (2026-12-27): a stop button, the waveform
   drawn as one speaks, filling from the left and then moving on, and the
   time.
   Its bars are as thin as a bubble's, as many as fit its width at a
   bubble's step (`VoiceNote.jsx` `BAR_STEP`, `barsFor`;
   `components/useWidth.js`). The levels are the post composer's
   (`RecordingPlayer.jsx`), ten readings of the microphone a second,
   measured on the device (`utils/microphoneLevels.js`). Stopped, by the
   button or by itself at five minutes, the line holds the bubble's own
   player in one's own colour (`VoiceNote` with `fill`), to hear it before
   it is sent; × throws it away, to record again. Every reading is kept as
   the recording's peaks, so its bubble shows its waveform while it is
   still being sent. `components/useVoiceRecorder.js` records with the
   browser's `MediaRecorder`, WebM with Opus where it can, MP4 with AAC in
   Safari, at 32 kbit/s, and stops by itself at five minutes
   (`MAX_SECONDS`); there is no way to pick a sound from a file.
   `api.messages.addVoiceNote` sends the recording, then the message names
   it; meanwhile the bubble plays the browser's own copy. In a bubble
   (`VoiceNote.jsx`) a voice note is play and pause, the waveform an audio
   post's player draws (`AudioPlayer.jsx` `Waveform`, `inverse` on one's
   own colour), where a tap or a drag goes to a place, and its length,
   then the time left as it plays. One sound plays at a time in the app
   (`utils/audioPlayer.js`). The file is asked for only when played, at
   the app's own API base, as a photo's (`messagePhotos.local`). A chat on
   Bluesky has no microphone. The list of chats and a quote say "Voice
   note" (`utils/messages.js` `voiceSaid`). A reported voice note plays
   the same way in the case (`admin/Reports/ReportedMessages.jsx`). 6.
   **The ⋮ beside a message** opens `MessageMenu.jsx`: when it was sent,
   six reactions a tap away (`QUICK`: ❤️ 👍 👎 😂 😮 😢), any other emoji
   behind +, then Reply, Copy text, and Remove and Report for somebody
   else's or Delete, last and in red, for one's own. Remove takes it out
   of one's own view, the others still seeing it. One reaction each, the
   same again taking it off, shown at once and kept by
   `api.messages.addReaction`. Under the bubble `Reactions.jsx` shows a
   few of them and how many; tapped, who reacted with what, one's own to
   take off. A reply quotes the message at the top of its bubble, two
   lines at most and cut with an ellipsis, or "Original message
   unavailable"; tapped, the chat goes to it. A reply with photos has the
   quote over them, in a small bubble of its own joined to them
   (2026-12-27). Answering shows a line over the Composer with a way to
   stop. 7. **A request**: somebody the viewer's setting does not let
   write to them at once sends a request. The chat shows what they wrote,
   with Decline and Accept under it; declining tells nobody. Back, on a
   mobile and below two panes, always goes to the list, however the chat
   was opened. Leaving a chat of two only takes it off the list: opened
   again from the person it has its history, and writing in it puts it
   back. 8. **Details** (`Details.jsx`), from the chat's header: the
   chat's photo and name, for its admins to change, at the left; the name
   is text with a pencil until an admin opens it, then a field with Cancel
   and Save, Enter saving and Escape cancelling; its followers, each
   opening their profile, with Make admin, Remove as admin and Remove for
   an admin; Add people, also on the chat's bar beside its ⋮, for a chat
   of two and for a chat's admins; the people asking to join, with Accept;
   and the invite link, made, copied, made anew or ended; and Vanishing
   messages, the chat's timer (row 132), Off, 1 day, 1 week or 4 weeks,
   chosen from a menu by either of two in a chat of two or by a chat's
   admins (`utils/vanish.js#mayTime`, `PUT
   /messages/chats/{id}/vanish`), shown to the others only while it is
   set, and never in a Bluesky chat. Setting it writes a notice in the
   chat ("You set vanishing messages to 1 week"), and the line at the
   chat's start says when new messages vanish (`EncryptedNote.jsx`,
   `vanishAfter`). A message whose time comes leaves the screen then,
   though the chat is open: the server stops sending it, and the chat
   ticks for the next to go (`Chat.jsx`, `utils/vanish.js#shown`). In a
   chat of two, who it is with: their photo, their name, their alias opening their
   profile, and what they say of themselves, read from it (`GET
   /people/{alias}`). A chat not begun yet opens the same from its header,
   with nothing to change. In a chat of two, View profile is first in the
   chat's ⋮. Leave is in the chat's ⋮, in red, last; in a chat of two it
   is Archive, not red and not asked, for the chat comes back when either
   writes. 9. **Opening a chat with people** is one way everywhere
   (`useOpenWith.js`): with one person, the chat of two there is between
   them (`GET /messages/chats?with=`); otherwise, or with several, a chat
   not begun yet at `/messages/new` (`Draft.jsx`), drawn as a chat is,
   which its first message makes and the chat replaces. Nothing is made by
   choosing somebody. **New message** (`NewChat.jsx`), as an app for
   messages has it: a line to search for people by name, then New chat
   with several, then **Suggested** (`useSuggested.js`,
   `utils/suggested.js`): the people of the viewer's recent chats of two,
   then those who follow the viewer and are followed back, then the rest
   of their followers, then the rest of those they follow, each once, with
   infinite scroll; groups, and those who can't be messaged from where
   they are, left out. A tap on somebody opens the chat with them. New
   chat with several ticks up to nine instead, shown as chips under the
   line, then Chat. What is typed replaces the list, in place: first the
   people of Suggested it matches, by name or handle, accents and case
   aside, then what the server finds, people here and people from
   elsewhere kept here (`utils/findNodes.js`, which `NodesField` uses
   too); a whole handle (`@name@server`, or a Bluesky one) is looked up on
   its server too (`api.federation.lookup`). Somebody found who can't be
   messaged is shown all the same, quieter, and says so after their handle
   (`PersonRow.jsx`): by where they are (`utils/messages.js#isWritable`),
   or by what the server answers for them (`GET /messages/people/{id}`).
   The dialog keeps its height as somebody types. **Message**, an icon
   beside + Follow on a person's profile (`ProfileMessage.jsx`), opens a
   chat with them the same way. It is shown only where the server answers
   that the viewer may write to them (`GET /messages/people/{id}`): in a
   chat or as a request; never on one's own profile, signed out, or for a
   block either way or somebody who takes no messages. Add people
   (`NewChat.jsx` given the chat) ticks people as New chat with several
   does, those in the chat left out: in a chat of two, Chat opens a new
   chat with the other person and those chosen, the first left as it is;
   in a chat of several, Add adds them, a line saying they will see only
   what is written from then on (the server keeps what came before from
   them). A chat is named afterwards, in Details. 10. **Reporting** a
   message opens the report dialog with the message; the server sends the
   administrators the messages around it (`ReportDialog.jsx`, `messages: {
   chatId, ids }`). 11. **Settings › Privacy › Messages**
   (`actors/Settings/Messages.jsx`), on a person's own settings: who can
   message them (People you follow, the default; People you follow and
   your followers; Anyone; Nobody) and whether their messages are in the
   data download of somebody in a chat with them, off by default. Each is
   saved as it is chosen. 12. **Send in a message**, in the share dialog,
   sends a post to recent chats or to people, with a line if one likes
   (`Send.jsx`). See *Sharing*. 13. **People from other servers** are in a
   chat as anybody is. Beside a chat's title, in the list and its header,
   `NetworkMarks.jsx` shows where it reaches beyond this server, by where
   its people are (`utils/messages.js#networksOf`): the fediverse's mark
   (the hub icon) with people on other ActivityPub servers, other Anahita
   servers among them, Bluesky's with people on Bluesky, both, or none for
   a chat that stays here (2026-12-26). Their bubbles are drawn in a line,
   not filled (`Message.jsx`, `fromElsewhere`), unless their server says
   in its NodeInfo that it keeps messages encrypted, as Anahita does; the
   server reads that and marks them `sealed`
   (`utils/messages.js#isQuieter`). The line at the chat's start says that
   their copy is kept on their server, where its administrators could read
   it (`EncryptedNote.jsx`, `elsewhere`). Such a chat never becomes a
   group: Make a group is not offered. Everybody here in it must have the
   fediverse on; the server refuses otherwise (`not_federating`), and the
   app says so. 14. **Chats on Bluesky** (`network` `atproto`,
   `utils/messages.js#isBlueskyChat`) are written in as the viewer's own
   Bluesky account. Somebody on Bluesky is written to alone: New message
   offers them for a chat of two, asking the server whether Bluesky lets
   the viewer's account write to them, and never ticks them for New chat
   with several (`isWritable` with `alone`, `isOnBluesky`). In such a chat
   a message is removed, one's own too, never deleted, and nobody is
   added. Reactions are Bluesky's own, both ways. When the viewer's own
   account cannot write there (`GET /atproto/settings`: not connected,
   broken, or without `messages`), a line and Settings, which opens the
   Federated tab, take the place of the reply box, and Reply is not
   offered. Before a chat begins, the same is said
   (`useBlueskyWriting.js`): in New message, a line over the people found,
   which opens the Federated tab, while people on Bluesky among them can't
   be messaged; and on the profile of somebody on Bluesky, Message is
   shown all the same and opens a dialog with the line, Cancel and
   Settings. The server's `bluesky_account`, `bluesky_alone` and
   `not_sent` are said in words.

#### Making a group from a chat

An admin of a chat of several may ask for it to become a group, from its
⋮ (`GroupAsk.jsx`), and chooses whether its messages are kept in the group
or deleted. Every follower then sees a card at the top of the chat
(`GroupCard.jsx`): for 24 hours any one of them may stop it, and each may
leave their own messages out. After that its admins have seven days to
make the group (Continue), or the asking lapses.

Continue opens `/messages/:id/group` (`GroupMake.jsx`), the steps of
*Making a group* with what does not apply taken away: the name, what it is
about and a link; then its profile photo, the chat's photo at first, and
its cover photo; then a review. Who can see it is not asked: a group made
from a chat is for its followers only, and stays so (`fromChat: true` on
`POST /groups/`). Create makes the group, then moves the chat into it
(`PUT /messages/chats/:id/group`): its followers follow the group, its
admins are the group's, and messages kept become one topic with replies
that only the group's followers see. The group made is kept in the tab
(`sessionStorage`) until the chat has moved, so trying again does not make
a second group. The new group's address is a random one until it is
renamed; a name another profile has already is refused.

### Custom feeds

A custom feed is one somebody builds: where its posts come from, what they
are about, what to leave out. The server's side is in the services'
`docs/feeds.md`. The words a person reads are always "custom feed", never
"algorithm".

1. **Home tabs.** The first tab is Following, the feed there always was
   (`containers/feed/Leaders`). After it, the feeds from `GET /feeds/pinned`,
   in the viewer's order. The open tab is in the address as
   `?feed=12-arts-design`, read as a feed's own page is: only its id
   counts, so `?feed=12` still opens it (`customFeeds.homeUrlOf`, roadmap
   row 176).
   The way to `/feeds` is "Feeds" in the left menu; the tabs have no button
   of their own for it, which looked like a setting (2026-10-19).
2. **Back to the top.** Once somebody has scrolled about a screen down Home
   or a profile, an arrow fades in at the bottom left, across from the +
   button, and takes them back up (`components/BackToTop.jsx`). On a mobile
   it is a step above the bar at the foot of the screen, and Home, tapped at
   home, goes back to the top too.
3. **One column or several.** On a wide screen a pair of buttons, beside the
   vertical tabs on Home and in the header on a profile, lays posts out one
   under another or in columns. The choice is kept in the browser, one for
   the feeds (`home.feedView`) and one for profiles (`profile.feedView`), so
   that columns on Home leave profiles in one; Explore and Recommendations
   keep theirs too (`explore.feedView`, `suggestions.feedView`), and start
   in columns. Home's and a profile's start as the server chose, `REACT_APP_FEED_VIEW`, one column unless it chose columns
   (`containers/feeds/useFeedView.js`). On a narrow screen there is one
   column, and no buttons. Home's tabs, when they are above the feed (in
   columns, in one column on a narrow screen, and on a mobile), stay under
   the top bar as the feed is scrolled, as tabs beside it stay in view. On
   a mobile a quick swipe across the feed, left or right, opens the next feed or the one before (`utils/swipe.js`, the
   user, 2026-12-05). A swipe does not begin within 24 pixels of the
   screen's edges, where the phone's own Back is, nor on what needs the
   touch itself: a field, a player, a slider, or a row that scrolls
   sideways, as a post's photos do. It is listened for on the list itself,
   so that a touch in a dialog opened from it is not taken for one.
4. **One set of cards.** `containers/feed/components/Items.jsx` draws a feed's
   posts and reposts, with their menus and buttons, for Following and for
   custom feeds alike. `containers/feed/Custom` is the list for a custom feed,
   given a saved `feed` or an unsaved `definition`.
5. **Paging.** A custom feed is paged by a cursor the server hands back, and
   the store's lists are kept by how far down they are. `api/customFeeds.js`
   keeps each list's cursor and reports a page to the store in the store's
   terms (`feed_custom`, beside `feed_leaders` and `feed_actor`).
6. **Under Home in the left menu** are the feeds on the viewer's home page, in
   their order, each opening Home on that feed. A feed is put on its
   maker's home page when it is made, so it appears there at once. The
   menu and the tabs read the same list
   (`containers/feeds/usePinnedFeeds.js`), again whenever a feed is made,
   changed, deleted or moved: `api/customFeeds.js` tells whoever asked
   (`onChange`).
7. **A person's Feeds tab** (`containers/feeds/ProfileFeeds.jsx`, roadmap
   row 207), as their Collections and Timelines tabs are: on the profile of
   every person on this server, after those, the feeds they made that the
   viewer may see, newest first and never ranked, a page at a time as one
   scrolls (`GET /feeds/discover` with `oid`, `api.customFeeds.discover`
   with `owner`). On one's own profile all of them, under a card, as Add
   collection's is, whose **+** opens the form and whose **Arrange your
   home** opens the feeds on one's home page in a dialog, to be dragged
   into order and saved (`ArrangeHomeDialog.jsx`, as a collection's posts
   are arranged; `PUT /feeds/pins`). There is no Feeds page and no Feeds
   in the menu: making, changing and ordering are there, as for
   collections. People on other servers have no Feeds tab.
8. **Rows of one height.** A feed's row in the tab is its name, who can
   see it, for its owner, and when it was made, and one line cut short:
   what it is for, or what it shows when it does not say. Whose it is goes
   without saying, the profile's. Beside it, for somebody signed in, the
   house that adds it to their home page or takes it off, and a menu (⋮)
   with Edit and Delete for one's own, then Share for one that is shared,
   so that the name keeps its room on a mobile. Pressing the name opens
   the feed in full in a dialog (`containers/feeds/DetailsDialog.jsx`):
   its description and every setting it has, one line each, with a button
   on to the feed.
9. **Finding shared feeds:** the Feeds tab of each person's profile, the
   server's search, and the Feeds tab of Recommendations (see *Suggestions*). In search a feed that matches is a
   result like any other, among the profiles and posts under **All**, and by
   itself under **Feeds** (`scope=feeds`). Search sends it as a node
   with a `feed` block; `containers/feeds/SearchCard.jsx` draws it as a card
   (`components/CustomFeedCard.jsx`) in the same columns, with the button
   that adds it to the home page. Feeds kept to their owners are never found.
10. **The editor** (`containers/feeds/Form.jsx`) is a dialog, full screen
    on a mobile and as wide as a post's page elsewhere, so each row of its
    choices fits one line (roadmap row 207). A new feed's opens from the +
    of one's Feeds tab; one being changed (`FeedDialog.jsx`, which reads
    the feed first) from Edit in a feed's menu there, or on the feed's own
    page, and a copy opens with it, to be made one's own. Hashtags and keywords
    are typed as chips (`components/WordsField.jsx`); profiles and places are
    searched for and picked (`components/NodesField.jsx`). People on other
    servers are found there too, through the server's search, if anybody here
    has followed or looked them up; the lists of people and groups keep to
    this server's own. **Posts by** narrows to the people who wrote the
    posts, wherever they posted them, the viewer offered first as **You**
    (`AuthorsField` in `TermsFields.jsx`, `filters.authors`; 2026-12-16). "Posted on" (people, groups, events; people meaning
    people here and elsewhere) is not offered when profiles named by hand
    are the feed's only source, since it could only hide some of their
    posts, and is not sent then. Once two kinds of thing to match are
    filled in (where posts come from, hashtags, keywords, locations, an
    area), "Show posts that match" offers **Any of these** or **All of
    these**, one choice for the whole feed, a new feed starting at Any,
    and a feed of one kind turning to Any when a second is added
    (`useFeedForm.setDefinition`; anahita-services roadmap rows 149 and
    173; `customFeeds.matchingKinds`). Under
    the fields is what the feed shows, in a sentence, with "or" between
    what a post may match when it is any. There is no preview: saving a new
    feed opens it, Home on its tab when it is kept there; saving one changed
    leaves it where it was, read again.
11. **A feed's icon** is one of sixteen, chosen in the editor from a list that
    names each, on the same line as the feed's name, and kept by name
    (`icon` on the feed; the server's `feeds.Icons`). `components/CustomFeedIcon`
    draws it: in the menu under Home, on the tabs, in the list and on the
    feed's page.
12. **Deleting a feed** is offered to its owner in two places, each asking
    first: its card in the list and its own page. Not in the editor, which is
    for changing a feed.
13. **Ten feeds** is the most a person owns, the number the home page holds.
14. **The sentence** is `utils/customFeeds.js#summary`, from the definition
    alone. It is on the editor, on a feed's page and in the list, so nothing
    about what a feed shows is hidden. The same file repeats the server's
    limits so the editor can say what would be refused before it is sent. The
    server decides.
15. **A feed's page** (`containers/feeds/Read.jsx`): two full-width buttons
    at its foot, Add to home (On your home once it is) and Edit for its
    owner, Copy for anybody else; Copy for the owner and Delete in the menu
    (⋮) at its head, beside Share (AGENTS.md, rule 2). Copying makes a feed of the viewer's own, seen
    by them alone, and opens it with the editor's dialog.
16. **Share** is on a shared feed's card (in search and in Recommendations ›
    Feeds), in a person's Feeds tab and on the feed's page.
    See [Sharing](#sharing). Not on a feed kept to its owner.
17. **Following a hashtag or a place** (`containers/feeds/FollowHashtag.jsx`
    and `FollowLocation.jsx`, on the hashtag's and the place's page; both are
    `FollowFeed.jsx`) makes a feed of that one hashtag or place, the viewer's
    alone, and puts it on the home page, or puts there the one the viewer
    already has. The feed is given the hashtag's or the place's own picture.
    It goes into no other feed. A feed of a place shows only
    what the viewer could see anyway, and who follows a place is kept
    nowhere.
18. **Naming in requests.** The definition's keys are snake case on the server
    (`hashtags_any`) and camel case here (`hashtagsAny`), converted both ways
    by the interceptors like every other body.

### Pinned posts

"Pin to profile" and "Unpin" are in a post's menu, on its page and in a feed
(`containers/controls/medium/Pin.jsx`), where the server says the viewer may
(`authorized.pin`). A pinned post has a "Pinned" line at the top of its card
(`components/PinnedLabel.jsx`). A profile has one pin, so pinning moves it:
the change is told to every list on the page (`POST_PIN_CHANGED`, handled in
`reducers/create.js` by `utils/reducer.js`), and the post that had the pin
stops saying so. The new order shows when the list is next read.

### Saved posts

"Save" in a post's menu puts it on the viewer's own list; the same item reads
"Remove from saved" once it is (`containers/controls/medium/Save.jsx`,
`isSavedByViewer` on the post). The list is a page of its own, **Saved** in
the left menu under Home, at `/saved` (`containers/saved/index.jsx`, the list
in `Browse.jsx`), in the same masonry as the other lists. It was a tab on the
viewer's own profile for a day and was moved on 2026-10-06: a profile is what
other people look at. There are no folders. Collections (roadmap row 66)
are a separate feature, public posts of their own, and leave this list as
it is.

It is private end to end: the server never says who saved a post. The page
says so in one line under its title. The mark is told to every list on the page (`POST_SAVED_CHANGED`,
handled in `reducers/create.js`).

### Kinds of collection

A collection is a type of its own at its own address (anahita-services
`docs/collections.md`), and the app reads what it is from one table,
`utils/collectionKinds.js`: each kind's name, its namespace
(`collections`, `timelines`), what it may hold and whether its posts are
dated. Add to, Arrange (a collection's alone), pins, the posts on its page and the light box read
the kind from the node's namespace and use that kind's address
(`api/collections.js` makes the same functions for each) and its strings
(`collections:`, `timelines:`). A profile has a tab for each kind the
server offers: Collections and Timelines.

### Timelines

A timeline is the second kind (roadmap row 66, decisions 27 to 29 and 56
to 58): each post in it has a date, as precise as it is known (a year, a
month, a day, or a day and time), and may have a caption, as a gallery's
wall card beside a work, of at most 500 letters
(`utils/timelineDates.js`: how each date is shown, their order, the
browser's own input for each precision, and a post's own date). **Add to timeline**, its own item
in a post's menu, opens the same dialog as Add to collection; a post goes
in at its own date, with no caption. Its page shows the posts down one line
of dates with MUI's Timeline (`@mui/lab`, `collections/TimelineList.jsx`),
in the order the server keeps them, each a small card, its picture in a
square beside its caption (160 pixels in the Timeline view on a wide
screen, 120 in Side by side, 96 on a mobile, cropped from the photo's medium size, for the
squares of photos brought from the PHP site are only 100 pixels), whole and with its lines, or else what the
post is called, cut at three lines, so that the events are followed at
a glance (2026-12-08). An album is marked on its square, in the corner away from
the card's ⋮, with the stacked-photos icon a profile's photos carry (the
user, 2026-12-24); in the light box its photos are a row on its card,
"2 of 3" in that corner, swiped through before the next card: the row
lets a swipe at its last photo go on to the stage (`AlbumRow` in
`TimelineList.jsx`). The arrow keys and the buttons beside the stage step
through it first too, as in the post light box. A card pressed opens the timeline's own
light box, a carousel (`collections/TimelineViewer.jsx`): on the stage,
the card on show, its picture at 480 pixels where the window is tall
enough, else 320, its caption beside it, and on a mobile its picture
across the card, its caption under it, those before and after it faded
towards the sides; under it, the
rail, the line of dates with a thumbnail for each post, the one on show
in the middle and ringed, on the page's own background, darker than the
cards. The stage is a row the browser itself scrolls sideways and brings
to rest on one card for one swipe, as a profile's photos are
(`SlideRow.jsx`), so that a finger and a trackpad, with its glide, move it
as they move any list; a mouse drags it, a fifth of the way stepping on.
The arrow keys, the round buttons beside the stage, a press on a
neighbour or a thumbnail scroll it smoothly, at once for whoever asks for
less motion, and the rail follows the row as it moves. Its cards are to be
read, with each post's date under its words, the way to its own page as
every post's date is; and as in every light box, the post's page icon,
**View**, is on top of each card, in its top corner (see "The way to a
post's own page"). "Permalink" is a word few people know.
In its second view, called Timeline, on a wide screen, the cards
alternate on either side of the line, each picture by the line and each
date across from its card; in Side by side and on a mobile, the line is
at the left and each date above its card. A minute is shown in the
viewer's own time. Oldest first or newest first is the timeline's own
setting, so that everybody reads it in the same order. It is chosen as
the timeline is made, in Add timeline's **Order**, Newest first unless
changed, for a story told from its start (`collections/useNewCollection.js`,
2026-12-11); a new timeline made from Add to collection is newest
first too. While it is a draft, its Edit form asks it again (`orderable`
on `media/EditForm.jsx`, sent as `newest_first`). Whoever may change it
turns it over later with the button among the page's views, which says the order it is in
(`collections/TimelineOrder.jsx`, `newest_first` sent with its title and
description). Its Edit form needs only the title, as a
collection's does (`bodyOptional` in `utils/postKinds.js`).

A card's ⋮, over its top corner so that the whole card lights up when
pointed at (2026-12-13), has **Edit** and **Reset**, for whoever may change the
timeline, and **Remove**, for them, for whoever put the post in and for
the post's author (`collections/TimelineItemMenu.jsx`); none where it
would be empty, and never for a guest. Edit opens one dialog for both the
date and the caption (`collections/TimelineItemDialog.jsx`), the post at
its top, its picture, title and description, so that one knows which it
is; then how precise,
the date in the browser's own input for that precision, and the caption
in one field, as a reply is, Enter saving and Shift and Enter making a new
line. Save sends both (`PUT /timelines/:id/items/:post_id`
`{date, precision, caption}`, an empty caption removing it). Reset, there
only when the date is not the post's own or there is a caption, asks
first, then puts back the minute the post was made, with no caption. Both
are the timeline's: the post itself does not change, and the same post may
have another date and caption in another timeline (decision 58). The
server orders the posts again, the page reads them again, and each card
glides from where it was to its new place, with the browser's own
animation (`useGlide` in `TimelineList.jsx`), at once for whoever asks for
less motion. A timeline has no Arrange: its dates keep its order.

### Adding to a collection

"Add to collection" in a post's menu, after Save, opens a dialog listing
the collections of one profile, each with a checkbox. On a post on another
profile where the viewer may add to that kind (`authorized.composers`, the
profile and its admins) or ask to (`authorized.asks`, a follower where the
profile lets them; `asksOn`), that profile comes first, then the viewer's
own, then every profile the viewer is an admin of where they may make
that kind, by name: channels and groups (`GET /channels/` and `/groups/`
with `?oid=<viewer>&filter=administering`) and the events they host
(`GET /events/mine?filter=hosting`), each read whole for its
`authorized.composers` (2026-12-12). Where there is more than one,
a select at the top chooses among them, each with its profile photo and
name (`placesFor`). Each item has a checkbox: ticked when the post is
in it (`GET /collections/for/:post_id`). A tap puts the post in or takes it
out at once (`PUT` and `DELETE /collections/:id/items/:post_id`); there is
no Save. Up to three that suit the post come first, marked **Suggested**, in
the server's order (`GET /collections/suggested/:post_id`); then the
viewer's drafts there, marked **Draft** (`?drafts=1`); then the rest
(`orderOf`). "New collection" at the top turns into a title field with the
audience button beside it, which starts where the composer would
(`audience.defaultFor`) and opens the same access dialog: Enter makes the
collection on the chosen profile as a draft, and puts the post in it, first
in the list and ticked; Escape backs out (`useNewCollection.js`). A search
field appears past six collections. A full collection (100 posts) and too many added in an hour
(200) each say so in the dialog (`containers/collections/AddToCollectionDialog.jsx`).

Nothing goes in a profile's collections and timelines without its
consent (anahita-services decision 60). They are made and filled by the
profile and its admins; its **Settings › Permissions** has a row for each,
"Who can add to collections?", Only me (Admins on a group or an event) or
**Followers, approved first** (`approve`; a `followers` saved before is
shown and sent as `approve`, `featurePermissions.js`). Where the viewer
only asks, Add to collection says that each post waits for approval
under the select, offers no new collection there, and a post asked for is
marked **Waiting for approval**, its checkbox half-ticked; a tap withdraws
it (`PUT` answers `202`; `waiting` from `GET /collections/for/:post_id`).
Whoever may change the collection sees **3 waiting** among its page's
controls while any wait, which opens the list of them, each with its
picture, title, "From" and who asked, in a timeline the date asked for,
and **Decline** and **Approve** (`collections/WaitingRequests.jsx`); the
notification of each (`collection_item_request`) has the same two while
it waits (`notifications/Browse/Actions.jsx`). Approved, a post goes in as
put in by whoever asked, and says **Added by** and their name, under its
time on a post's card and under the caption on a timeline's (`AddedBy` in
`components/WrittenBy.jsx`, from `added_by`); they may take it out
(`putIn` in `collections/useRemoveFromCollection.js`), and its date and
caption are the profile's.

The item is there for a signed-in viewer, on a post that is not a reply and
not a collection itself, when the server offers collections
(`useAddToCollection.jsx`, a hook as `useReport` is), in a post's own menu and
in the feed's.

### Drafts and Publish

A collection is made a draft, from Add to collection or from **Add
collection** (**Add timeline** in the Timelines tab), the + in the header
of a card first in the tab for whoever may make one there, with the kind's
icon and its name (2026-12-09); it opens a small dialog of
a title, a description and who can see it, and, made, the draft's page
(`collections/AddCollection.jsx`). The viewer's own drafts come first in
the tab's list, each card with its **Draft** chip and none of a post's
buttons (`collections/useDrafts.js`, `media/Browse/ListItem.jsx`). A draft
deleted goes from the list at once: the delete action says so on the window
(`NODE_DELETED`, `actions/nodeDeleted.js`), as drafts are kept outside the
store. Nobody else sees a draft, and nothing is sent
until it is published. Its page has a **Draft** chip beside its date,
filled amber, the colour a draft is commonly marked with and not
Anahita's red, and,
in place of a post's buttons, a line saying only its maker sees it and
**Publish**, full width, which publishes it (`POST
/collections/:id/publish`) and reads it again (`collections/PublishDraft.jsx`;
roadmap row 66, decisions 49 to 51). The authors of the posts in it are told
then, of a collection once, "Worf added 3 of your posts to Mornings
aboard" (`collectionItemAddSeveral` in `NotificationMessage.jsx`).

### Recorded timelines

The Timelines tab's header has two ways to a new timeline (roadmap rows
203, 206 and 220; `collections/AddCollection.jsx`). Its **+**, Add timeline,
asks what the timeline is, its title, description, who can see it and
order, and **Create** makes it empty, to be filled from any post's menu.
Beside it, where the server records timelines (`GET /timelines/recording`,
read once, `useRecordingLimits`), an outlined **REC** button with a red ring and dot,
**Record timeline**, opens the
same in three steps under MUI's Stepper, **Details**, **Posts** and
**When**, each step but the first with **Back**, which returns with
everything kept:

1. **Details**, as Add timeline's.
2. **Posts**: **Posts by**, the people who wrote them, which always
   narrows, with **You** offered before anything is typed
   (`AuthorsField`, `filters.authors`); hashtags, locations and kinds of
   post. **Next** once there is a person, a hashtag or a location.
3. **When**, a toggle between two ways, their panels in one grid cell so
   that turning it moves nothing:
   1. **Record**, from now, for a number of days up to the server's most,
      and **Publish when done**, a switch, which publishes the draft when
      its run ends by itself (`publish_when_done`).
   2. **Capture**, a time that has passed: a **Start**, as far back as
      one likes, years, and an **End**, now when left empty. What
      it holds is counted as the fields rest
      (`POST /timelines/generate/preview`), and it is gathered once.

Terms gather any post on the timeline's own profile, whoever may see it,
and others' only when the post and its profile are both public; the count
names the profile (`owner_id`).

The draft is made with the posts in it (`collections/useGenerate.js`,
`api/collections.js` `previewGenerate` and `addGenerated`, sent as JSON).
The fields are the custom feed form's own (`feeds/TermsFields.jsx`, used by
`FormFilters.jsx` too), and the terms a feed's definition made by
`utils/customFeeds`, so a change to a feed's terms is a change to both. A
collection has the + alone.

In a profile's Timelines tab, a timeline that records shows its clock,
the red ring and dot and the time passed or, tapped, left, with **Stop** beside
it, to whoever may change it (`collections/RunningLine.jsx`, the
`footer` of `components/MediumCard.jsx`). Which of the list's timelines
record is asked once for each page, not once for each timeline
(`GET /timelines/recordings?ids=`, `collections/RunningRecordings.jsx`).

On a recorded timeline's page, whoever may change it has its **recorder**
at the foot of its card, above Publish or the post's actions
(`collections/Recorder.jsx`, the `recorder` slot of `media/Read/Default.jsx`):
one button, **Record** with its red ring and dot while it is stopped and **Stop**
while it records, and above it its clock (`RecordingClock`, the list's
too), the time passed in this run or, tapped, the time left. Record runs it for its days and reads the page again
with what it gathered at once; Stop stops it, and Record runs it again.
`GET`, `POST` and `DELETE /timelines/:id/recording`; a timeline made by hand
has no recording, and so no recorder.

Its ⋮ has **Record** too, for whoever may change it, on a draft or a
published timeline, one made by hand as well, to gather an event's posts
as it happens; on one that has a recording it says **Change what it
gathers** (`MediaMenu.jsx`'s `record`). It opens the same steps less
Details, **Posts** and **When**, starting from what it gathers now
(`RecordOnDialog`, `useGenerate`'s `from`), and sends them as `generate`
(`POST /timelines/:id/recording`). What is in it stays, and what was
taken out stays out. **Publish when done** is a draft's alone. The page
and its menu share one read of the recording (`useRecording` in
`Recorder.jsx`).

### Taking a post out of a collection

On a collection's page, a post's ⋮ has **Remove**, for
whoever may change the collection and for the post's author, as the server allows
(`useRemoveFromCollection.js`). The page tells its cards and the light box
which collection they are in (`InCollection`, `inCollection.js`). It asks
first, saying that the post is not deleted and stays where it was posted.
Then it is out
(`DELETE /collections/:id/items/:post_id`); the page reads the
posts again, and the count beside the collection's date follows
(`ITEMS_COUNTED`, `useItemCount.js`). A light box on the post closes.

The post's author may take it out from the post's own page too: in its Cited
by, a collection's row has a ⋮ for them with the same Remove,
asked the same way; then the row goes (`collections/CitedByRemove.jsx`;
decision 54).

### Arranging a collection

"Arrange" in a collection's menu, for whoever may change it, opens a dialog
listing its posts in their order, one row each, of one height: a handle,
the post's picture (a photo's square, a video's poster, an article's cover)
or else its author's profile photo, what it is called or opens with, and
who wrote it (`containers/collections/ArrangeDialog.jsx`, `useArrange.jsx`).
A row is dragged by its handle, with a finger, a mouse or the keyboard
(Space or Enter picks it up, the arrows move it, Space or Enter drops it,
Escape puts it back), so the rest of the row scrolls the list on a touch
screen. Dragging is `@dnd-kit/core` and `@dnd-kit/sortable`; what a screen
reader is told is in the viewer's language (`collections:arrange`).

Nothing changes until Save, which sends every post in its new order
(`PATCH /collections/:id/items` `{order}`). Then the page reads the posts
again (`ITEMS_CHANGED` in `itemsChanged.js`, which `Items.jsx` listens
for). If the collection's posts changed meanwhile, the server refuses the
order (`order_mismatch`) and the dialog says so. Full screen on a mobile.

### A collection in the light box

On a collection's page, a card's picture, its title or its words open the
light box (`opensInView` on `MediumCard`), as does Lightbox on
the collection's card, at the first post: at the foot of the card, Narrow,
a line, then Side by side, Masonry and the lightbox, which posts before
how they are seen. Not on a mobile, where the posts are read one under
another already and a card's picture opens the light box (2026-12-09). It steps through every post that
stays when it is narrowed, of every kind, in the collection's order,
whoever posted them (2026-12-08). Which post is open is the
page's (`useCollectionPosts`). Words alone are read as on the post's page:
long writing in larger type, with its embeds and what it cites, a link's
card and the post it quotes (`Lightbox/Details.jsx`). A Ctrl-, ⌘- or
middle click on the title still opens the post's page in a new tab. The
stepper is given
that list (`items` on `media/Stepper`) rather than a namespace's from the
store; given, it has no Edit, which goes through a namespace's own actions.
Its bar says where the posts come from (`origin`): the collection's title,
or "Related to:", quieter, then the post's title, for a post's related
posts, so that the label is not read as part of the title, in place of
the post's own title, which is beside it already, and on a mobile over the
picture (`Lightbox/Immersive.jsx`); with no origin, as on a profile's
posts, the post's title (2026-12-13).

### Narrowing a collection

A collection's posts come with their tags (`include=tags` on
`GET /collections/:id/items`): each one's hashtags, locations and the
profiles it names, read by the page (`collections/useCollectionPosts.js`).
In both views, and on a mobile in the Posts tab, Narrow (a filter icon
at the foot of the collection's card, left of the view switch, the number
chosen on it) opens a dialog that keeps only the posts that carry
the tags chosen, in the page, with no request (roadmap row 204;
`containers/collections/Narrow.jsx`, worked out in `narrowing.js`). The
dialog gives the posts the page: full screen on a mobile.
Narrowing is in the page; filtering asks the server again.

1. **Three parts,** each only when its posts have something: locations,
   as chips with a pin, and on a map of their own when there are two or
   more; hashtags; the profiles named, as chips with a person. Each part's
   chips are the most carried first, the first twelve, then More, which
   shows the rest in place. No tags, or a single post, and there is no
   button.
2. **The map** is wider than tall by the golden ratio, across the
   dialog above the chips. A pin chooses its place as its chip does, and the map pins only the
   places of the posts that stay.
3. **Choosing:** a tap chooses a chip, filled, and another lets it go.
   Several may be chosen, in any parts; a post stays only if it carries
   every one. The posts narrow as each is chosen; Clear lets them all go,
   Done, or the ✕ by the title, closes the dialog.
4. **Under the title,** in fine print that stays as the chips scroll,
   where the tags come from (the posts' own locations, hashtags and the
   people they name); the title, Narrow, says what they are for. **The line** under the chips
   says how many stay ("2 of 9 posts"), or that no post has all of them;
   with none chosen it is empty, its room kept.
5. **Above the posts,** while they are narrowed, the tags chosen, each
   let go by its ✕, and the same line: nothing is hidden without a word.
6. **View,** in a chip's menu (a long press on a touch screen, the context
   menu elsewhere), goes to the hashtag's, location's or profile's page. A
   tap never leaves the collection.
7. **Nothing is kept:** leaving the page lets the choice go; a tag no post
   carries after the posts are read again is let go too.

### Pinned collections

"Pin to Collections" in a collection's menu, for whoever runs its profile
(`authorized.pin`, as for Pin to profile), puts it first in the profile's
Collections tab, marked Pinned; "Unpin from Collections" takes it out. Up
to six, in the order pinned: a new one goes last, and a seventh is refused
(`too_many_pins`). It is apart from Pin to profile, the profile's one pinned
post, which a collection can also be, so the two items say which they are.

The whole list is sent each time (`PUT /collections/:owner_id/pins`
`{ids}`). A profile's pins are read once and kept for every card and the
tab (`containers/collections/usePins.js`, `GET
/collections/:owner_id/pins`), and a change is told to them all
(`PINS_CHANGED`); one deleted goes from every list kept, and from the tab
at once (`NODE_DELETED`). The tab draws the pinned ones first and leaves them out of
the rest (`containers/media/Browse/List.jsx`, the `pinned` prop of
`MediumCard`); it waits for them, so that nothing moves when they come.

### A post's interactions

"Interactions" is a dialog about a post: who liked it, reposted it, quoted
it and replied to it (`containers/activity/PostActivity.jsx`,
`utils/activity.js`). It has a tab for each of the four, with its icon and
its number; under the tabs is the list of who, each row a link. In the code it is still
called activity. Each list is read when its tab is first opened.

It opens from **the last button in the row under a post**
(`containers/likes`, drawn by `components/PostActionsRow.jsx`, which every
layout of a post uses), there to press when the post has any of the four,
and from "Interactions" in a post's menu. There is one row under a post:
like, reply, repost, share and interactions, each the same kind of button
and as wide as the others, so the row is shared out evenly. None is an
icon button. The separate row of counts, of likes and of replies, is gone:
each button carries its own number, likes, replies and reposts with quotes.
Somebody not signed in sees the same numbers in the same places, shown and
not offered (`components/PostCounts.jsx`).

A list can be empty with a number above it: everybody in it keeps their
profile from the viewer, and the dialog says so. The lists of likes and
reposts are for members; somebody not signed in is asked to sign in to see
them, in a line, not as an error.

There are no views in it, and nothing anywhere counts them.

### The top of a profile

`actors/Read/ActorHeader.jsx` lays it out the same way on a mobile and a
desktop, left aligned:

1. **The cover,** when there is one, as a wide band three times as wide as
   it is tall and no taller than 320px (`components/CoverForm.jsx`). With
   none, whoever may add one sees an empty band of the same size, in the
   page's colour, with "Add a cover photo" (`band` on `CoverForm`); anybody
   else sees no band at all. Cards of profiles use the same band. The cover's
   and the profile photo's menus have View, **Upload**, Reposition (the
   cover's) or Focal point (the profile photo's) and Delete
   ([focal points](#focal-points)); anybody
   else presses either to see it larger, alone over the page (`viewable`,
   not on a profile they have blocked; the cover's since row 197). An
   article's cover is seen larger the same way. An article's
   cover is not a band but the shape of a link card, 1.91 to 1, wherever it
   is shown or chosen (`ratio` on `CoverForm`, `constants/cover.js`), so
   that its author sees it as Bluesky, Mastodon and link previews show it;
   a picture of another shape is cropped around its focal point, the
   middle until one is set, never stretched.
2. **The profile photo** over the cover's lower edge, or at the top of the
   card when there is no band, smaller on a mobile. Since the empty band is
   there whenever a cover may be added, putting one up or taking it down
   moves nothing; **beside it, the buttons**: Follow
   (filled while not following, outlined once following), the others the
   viewer may use, and the ⋮ menu. They were a row of their own under
   everything, which left a band of white.
3. **The name, with the pronouns after it** in a lighter grey, "Sarah Noble
   (they/them)", and the verified mark after the name when the profile
   proved a domain (see *A verified domain*).
4. **The handle,** and "· Follows you" after it for somebody who follows
   the viewer. Under it, for somebody from another server who moved their
   account, "Moved to" and the new handle, a link (`moved_to`); View new
   profile then takes the place of Follow (roadmap row 124, part 2).
5. **One line of counts,** "22 followers · 16 following"
   (`actors/Read/SocialgraphMeta.jsx`), each opening the dialog below on
   that list. Following is counted only for this server's people: whom
   somebody on another server follows is not known here.

What the profile says of itself is in its About card, not here.

### The About card

What the profile says of itself, then one list (`actors/Read/About.jsx`):

| Row | Shown for |
| --- | --- |
| Website, or the network somebody from elsewhere is on | A profile with a website, ticked when its host is the verified domain or under it |
| Verified domain, a link to it | A verified profile whose website is not on its domain |
| Fediverse, the handle whole, `@ana@banu.io`, copied when pressed | A person or a channel here that is on the fediverse. Whether they are is asked of WebFinger, as another server would ask (`actors/Read/useFediverseHandle.js`): it answers for those who turned federation on and for nobody else, so nothing in the profile says it |
| Joined, or Created for a group or a channel, as month and year | Every profile here but an event, whose own date is what matters; not somebody from elsewhere, who joined their own server |
| Where, with the maps it opens in | An event with an address |

Then its rules, and an event's map.

### Followers, following and what is in common

Under a profile's name are its counts. Pressing one opens a
dialog (`actors/Read/SocialgraphDialog.jsx`, `utils/socialgraph.js`) with up
to three lists:

- **Followers:** who follows the profile.
- **Following:** who the profile follows. Only people follow, so only a
  person's profile has it. The code and the API call these `leaders`.
- **In common:** the people the viewer follows who also follow this
  profile. Only for somebody signed in, on a profile that is not their own.
 Each is
read when first opened and more of it as its end is scrolled to, whoever
followed most lately first. Under the tabs is one row, as Threads has it: a
search box, **Find by name**, that narrows the open list to the names and
handles holding what is typed (`?q=`, a moment after the typing stops), and
the order, Latest or Oldest (`?dir=asc`), a small menu at its end, its icon
alone on a mobile (roadmap row 183). A new search or order reads every list
again; a page that comes back for an earlier one is dropped. The dialog keeps
one height on a desktop, so that it stays put as a search narrows the list.
Each tab's count is in grey after its name. Whoever looks after the profile can remove a follower there: a
person their own, a group's administrators the group's (roadmap row 150),
after a confirmation that says it is not a block. The row leaves the list
and the profile is read again for its counts (`onChanged`, through
`ActorHeader` and `SocialgraphMeta`). A row's buttons wrap onto a line of
their own when they do not fit beside the name (`components/ProfileRow.jsx`). A list the profile keeps to some people (roadmap row 151) answers 403,
and the dialog says so in grey, not as a failure: "Naomi keeps this list to
some people." What keeps it is Settings › Privacy's Followers and following
card (`actors/Settings/GraphAccess.jsx`), for people, groups and events.

**Search engines** (anahita-services roadmap row 174): a card under
Followers and following in Settings › Privacy, for people, groups, events
and channels (`actors/Settings/SearchEngines.jsx`), one switch saved as it
is switched (`api.searchEngines.edit`, `PATCH /:namespace/:id/search-engines`).
Off, web-shell sends the profile's pages and its posts' with `noindex`;
nothing is hidden, and the help line says who can see them stays as set
above. Off for somebody who signs up, on for everybody before and for a new
group, event or channel.

**Blocking a server** (roadmap row 152): Block server in the menu of a
profile on the fediverse (`containers/controls/useBlockServer.jsx`, beside
Mute, not for Bluesky), with a confirmation; and Blocked servers in
Settings › Privacy (`actors/Settings/BlockedServers.jsx`), a count and
Manage, whose dialog lists them with Unblock and blocks another by its
name, a handle or an address (`api/serverBlocks.js`).

**Whose notifications** (roadmap row 146): on a profile one follows, the
header's button is Following, whose menu turns its posts' notifications off
or on (`api.notificationsSub`, reading `isSubscribedByViewer`) and
unfollows (`containers/controls/Follow.jsx`); a post's notification offers
Turn off in its menu when the server sends `notify_off`, with a snackbar and
Undo drawn outside the row (`notifications/Browse/ListItem.jsx`). New sounds
(`audio_add`) have their words.

What is in common is found by one query in the graph, so it is whole, paged
and counted; its number is on its tab once the tab has been opened.

A person who follows the viewer says so: "Follows you" after their handle on
their profile, and after their handle in the lists of who a profile
follows and what is in common: not in a list of followers, nor beside a
"Follow back" button, which says it already.

The dialog is full screen on a mobile, with Close (✕) at the start of its
title and no row of buttons at its foot; an event's attendees
(`events/Attendees.jsx`) are the same (`components/ListDialogHeader.jsx`).
Each row (`components/ProfileRow.jsx`) has the picture, then the name and
the handle, each on one line cut short with an ellipsis, then the button,
which takes its own room rather than sitting over the text.

**One word for following.** Every button that follows anything, a profile,
a hashtag or a place, reads "Follow" with a plus before it
(`controls/Follow.jsx`, `feeds/FollowFeed.jsx`), except for somebody who
follows the viewer already, where it reads "Follow back" (asked for by the
user on 2026-10-14). Two things keep words of their own because they are not that
button: "Request to follow", which asks and does not follow, and "Follow
<name>" in a post's menu, where what is followed is not what the menu
belongs to.

There is no Social Graph tab. An old address such as
`/people/ana/socialgraph/leaders` opens the profile with that list showing.

**Blocked** is not in the dialog: who you have blocked is yours alone. It is
one row under Settings › Privacy (`actors/Settings/Blocked.jsx`) saying how
many there are, which opens a dialog: everybody blocked, with their picture,
read a page at a time as the list is scrolled, a box to search it by name,
and Unblock on each.

A group or an event has the same row under its own Privacy tab, below Access,
listing who it has blocked; Unblock there lifts the group's block, not the
viewer's. A group blocks somebody from the menu on what they wrote in it:
"Block from group" ("Block from event" in an event), on a post (`controls/BlockFromOwner.jsx`, in the feed's
menu and the post page's) and on a reply (`replies/Thread.jsx`, which reads
the thread again afterwards). It is offered where the server says
`authorized.blockFromOwner`: to the group's administrators, on what somebody
else wrote, and on the post's own page to administrators too. Pin is
offered the same way. A person's own block does not reach the groups they
run.

**Mute** (roadmap row 133) is in a person's menu after Block, and in the
menu of a post or a reply somebody else wrote, before Report
(`controls/useMute.jsx`, a hook as `useReport` is: the menu closes, and the
dialog is drawn apart from it). The dialog asks two things: "Hide their
notifications", ticked to begin with, and "For": until unmuted, a day, a
week or a month. Cancel and Mute, side by side. While muted the item reads
Unmute, which unmutes at once. Once muted, the feeds already open let go of
what the person posted (`reducers/createFeed.js`, `utils/mutes.js`): their
posts, posts on their profile, and reposts by or of them; a profile's feed
keeps what is on their own profile. A thread lets go of their replies when it
is read again. Nobody is told. **Muted** is a row under Settings › Privacy,
after Blocked: the same component with `kind="mutes"`, each person with when
the mute ends, on a line of its own, and Unmute.

### Events

An event is an actor like a group, so most of it is the containers a group
uses, told the `events` namespace: its page (`actors/Read`), its settings, its
administrators, its access. What only an event has is in `containers/events`.

| Where | What |
| --- | --- |
| **Events** in the left menu, `/events`, for everybody | Tabs: **Discover**, what is on (`events/Discover.jsx`), then the viewer's own: Upcoming, Invited, Hosting, Past (`events/index.jsx`, `?list=`). A visitor has Discover alone, without the tabs. Its + follows the installation's `eventsFrom` (`permissions/actor.js`), a setting apart from the one for groups |
| `/events/add`, `/events/add?host=<group id>` | The form (`events/Form.jsx`). With a host it is the group's event |
| `/events/:id` | The actor page with `events/Panel.jsx` above the tabs: when it is, who hosts it, how many are going, Going and Maybe, Add to calendar. Its administrators change it from its settings. One from another server (roadmap row 200) has no tabs: its About card leads to its page there, and its Hosts card names its organiser (`getActorFeatureTabs`, `Read/Body.jsx`) |
| Info under its settings | The same form, to change it. The old address `/events/:id/edit` sends there; calling an event off is in the Danger zone |
| A group's **Events** tab | What the group hosts, upcoming or past, with Add event for its administrators (`events/Hosted.jsx`) |

**Discover** lists every event still to come that the viewer may see, soonest
first and never ranked (`GET /events/`, `api.eventDetails.discover`). Three
choices narrow it, kept in the address:

| Choice | Options | Sent as |
| --- | --- | --- |
| When (`?when=`) | Any date, Today, Tomorrow, This weekend, This week, This month | `from` and `to`, midnight to midnight on the reader's own calendar (`events.windowOf`); a week ends on Sunday |
| Where (`?where=`) | Anywhere, Online | `online=true` |
| Whose (`?who=`), signed in | Everyone, Following, For you | `following=true`; For you is the recommendation service's events, each with why, narrowed in the browser to the same when and where (`events.isOnIn`, `hasOnlineUrl`) |

**Who is putting it on.** Under an event's name is its handle, as under any
profile's. On its card in a list, "Hosted by" is a line in the body with when
it is: the group hosting it, or else whoever made it (`events.hostOf`). On its
page its administrators are its **Hosts**, the card in the column beside the
posts and the tab in its settings, with a group hosting it first.

**Times** are kept as instants with the name of the zone they were chosen in.
The form works on that zone's clocks, whatever zone the browser is in; a
reader sees them on their own, with a second line for the event's zone when
it differs. `utils/events.js` does both with `Intl`, clock changes included,
and has the tests for it.

**Capacity** is set on a slider on the form, not typed: its stops are close
together where the numbers are small and further apart as they grow, and all
the way up is no limit (`events.capacityStops`). An event whose number is
not one of the stops has it added, so opening it to change something else
does not change how many may go.

**Changing and cancelling** are in the event's settings, reached from its
menu like a group's. The Info tab is the event's own form
(`events/Form.jsx`), so the event's page has no Edit button, and
`/events/:id/edit` leads to the settings. Cancelling is the first card of the
Danger zone (`events/CancelSetting.jsx`): it cannot be undone, and it is the
thing to weigh against archiving and deleting.

**Answering** is Going or Maybe, and is following the event, so an event's
page has no Follow button. Not going, Maybe and Going are one group of
buttons the width of the card, the chosen one filled; Not going takes an
answer back. The number going opens who they are
(`events/Attendees.jsx`). The link to join online is sent by the server only
to whoever is going or looks after the event.

**Where it is** is an address typed on the event's form and kept on the
event, not a place on the server's map: places are public, and an event at
somebody's home should not put their home on it. The server sends the address
only to whoever is going or looks after the event, and the About card on the
event's page shows it (`actors/Read/About.jsx`), which is drawn for an event
with an address even when it has no description. Everybody else is told there
is an address for people who are going.

**A map** is drawn in that card when the address came with a point. The form
has a "Show a map" checkbox, off unless ticked, because finding an address
means the server sending it to a geocoder. The marker opens nothing
(`linked={false}` on `components/Map.jsx`). Pressing the "Where" row opens a
menu of Apple Maps, Google Maps and OpenStreetMap (`events.mapLinks`). Each
opens at the point when there is one, and otherwise looks the address up, from
the reader's own browser and only when picked. The event's website, a field
on its form, is the row above "Where", so the map sits right under the
address. A public venue can still be tagged from the
event's Locations tab, and the panel names it.

**An event for a group's followers.** An event hosted by a group has a
checkbox on its form: everyone who follows the group can see it and answer.
A follower who has not answered is shown its name, time and description with
Maybe and Going (`events/Answer.jsx`), on its page and in the group's Events
tab. Once they answer they follow the event, and its page opens to them.

**No avatar.** An event's picture is its cover. Wherever an avatar would be
drawn, `components/ActorAvatar.jsx` draws `EventDateTile` for an event: the
month over the day it starts on, on the reader's calendar, or a calendar icon
where the event is named without its times. Its page has no avatar to upload.

**Add to calendar** asks the server for the event as an `.ics` file and hands
it to the browser to save.

### Making a group

`/groups/add` (`containers/actors/Add`) is laid out as making an event is:
the name, what the group is about, one link, and who can see it, each with a
line saying what it is for, then Cancel and Create side by side. Only the
name is needed; the handle is made from it by the server.

| Who can see it | `access` |
| --- | --- |
| Anyone (chosen at first) | `public` |
| Anyone signed in | `registered` |
| Only its followers | `followers` |
| Only its admins, for now | `admins` |

It is sent with the rest in one `POST /groups/`, so a group is never seen by
more people than chosen, and is changed afterwards under the group's
Privacy settings. Where the installation allows nothing new to be public
(`minContentAccess` in NodeInfo), Anyone is not offered and Anyone signed in
is chosen at first. Whoever makes it is its first admin and its
first follower, and is taken to its page.

Rules are not asked for on the form. While a group or an event has none,
its administrators, and nobody else, see **Add rules** at the foot of its
About card, which opens the Rules tab of its settings (the link says which
tab in its router state, `{ tab: 'rules' }`).

### Inviting people to a group

A group's page has **Invite** for whoever the group lets invite
(`authorized.invite`). It opens `containers/actors/Invite`: the viewer's own
followers with an account here who do not follow the group yet (not those
from other servers, whom an invitation cannot reach), found by
name and ticked, up to 50
at a time (`GET /socialgraph/:id/invites/candidates/`, roadmap row 183).
Anybody who follows it already, or has asked to, is not in the list. Somebody
with an invitation waiting, or who declined lately, is there, greyed, and
cannot be ticked: "Invited already", or "Can’t be invited yet" for a
refusal, which the inviter is not told of. After Invite, the server's answer for each person is shown
beside the name in the same way (`utils/invites.js`). Cancel and Invite share
the foot of the dialog, each half its width. Whoever looks after the group
has a second tab, **Invited**, with who is still to answer and a way to take
an invitation back; there the foot has Close alone.

The person invited answers with `containers/controls/InviteAnswer.jsx`,
Decline and Accept, in three places: on the notification, on the group's page,
and on the limited card when the group is one they could not otherwise see.

Who can invite is set under Settings › Permissions. The old "Who can add a
follower?" row is gone: nobody is added without saying yes. The "+ Followers"
button and its picker went with it.

### Private profiles and asking to follow

A profile the viewer may not see is refused by the server, unless it lets
people ask to follow it. Then the server sends its name and picture, marked
`restricted`, and the web app draws `components/LimitedActorCard.jsx`: as the
card in the lists of people and of groups (`actors/Browse/Card.jsx`), and as
the whole page when the profile is opened (`actors/Read/index.jsx`).

The button on it is `containers/controls/FollowRequest.jsx`: "Request to
follow", then "Requested", which takes the request back when pressed. Whoever
looks after the profile answers from the follow requests on their own
profile, and is told by a notification.

**Somebody elsewhere who approves their followers** (roadmap row 130) is
public, and asked all the same: their server holds a follow until they
answer. The server marks them `allow_follow_request`, and the Follow control
itself (`containers/controls/Follow.jsx`) then says "Request to follow",
then "Requested", from `is_follow_requested_by_viewer`, keeping its sizes
and its place in menus. Their server's yes makes it a follow, shown the next
time the profile is read. Opening such a profile asks the server to read
them again from their own when what was kept is more than an hour old
(`api.federation.refreshPerson`, in `actors/Read/usePersonRefresh.js`),
and reads the page again if it did, so that a change there shows here
without anybody looking them up.

**Somebody elsewhere nobody here follows** (roadmap row 218), on any
federated server: the same request, asked of the service they came
through, reads their three latest posts, once a day at most, so that they
can be judged before they are followed. Their posts are read again when
any was kept, and once more six seconds later when the reading was not
over. One request is shared by every drawing of the page in the next
minute: the page can be drawn twice as it opens, and the drawing on the
screen has to hear the answer. Under the posts of any person from another
server, once all of them are there, one quiet line leads to their own page
there, "View on social.example" (`actors/Read/ViewOnServer.jsx`).

**A thread from another server** (roadmap row 217) is read whole the same
way: opening it, signed in, asks the service it came through to read its
replies from where it began (`api.federation.refreshThread`, in
`replies/useThread.js`), once each time it is opened. The thread here is
read again, without a spinner, when any reply was kept, and once more
twenty seconds later when the reading was not over. The services read a
thread once every fifteen minutes at most.

### The home page of somebody not signed in

`assets/default/home`, the theme's, drawn at `/` in place of the feeds. It is
about the installation and not about Anahita: its name and description as
its operator set them (NodeInfo's `nodeName` and `nodeDescription`, the
build's until that has answered), whether it is federated, and the two ways
in, Sign in and, where NodeInfo says profiles can be made, Join. It is one
column, no wider than 960 pixels, on the page's own background: no box,
cards or shadows. Under a hairline, what can be done here, three or four
short items side by side (a fourth on an installation that federates).
Then **This server in numbers** (`home/Numbers.jsx`, roadmap row 233), five
lines from NodeInfo's `metadata.stats`, each here and on other servers:
people, the fediverse's and Bluesky's together; groups; events coming up;
people active this month; and things kept. A count elsewhere that is
nought is not said, and a line with nothing in it is left out. Where the
server says no numbers (an older one, or before its first count), the
section is not there, and the top says how many people and posts are on it
instead, so that no count is said twice. Then tiles for what may be looked
at without a profile: Explore and About this server, a half each, then
Support, Terms and Privacy. That it runs on Anahita is one line at the
foot. A members-only installation never draws it
(`routes/MembersOnlyGate.jsx`).

### The fediverse

People on other ActivityPub servers, and what they post. The
server's side is `activitypub-service`, described in the services'
`docs/federation.md`. It is optional: where there is none, everything here
draws nothing (`utils/federation.js#isAbsent`).

1. **The composer says when a note will stay here.** Somebody on the
   fediverse, writing a note on their own profile for fewer than everybody,
   is told above the Post button that it will not be shared with the
   fediverse (`media/Composer/useOnFediverse.js`, asked once and kept up to
   date by the switch in settings). Nothing is said to anybody else, or
   about any other kind of post: only public notes go out.
2. **A thread written in one go** (roadmap row 101): under a note's words,
   "Add to thread" opens a box for the next note, up to ten in all
   (`Composer/ThreadParts.jsx`, `THREAD_PARTS_MAX`). Post sends them together
   (`api.replies.addThread`, `POST /notes/:owner_id/thread`): the first takes
   the post's audience, who may reply and quote, its locations and its card;
   the rest are replies to the one before. Each note may have photos
   (roadmap row 143, `utils/threadNotes.js`): its own Photo icon under its
   words, and its own photos, uploaded for the writer; the first note's,
   from its own icons, for the profile it is on, with whether they may be
   downloaded and who is in them. A note with photos is posted as a photo
   post in the thread. A note may have a GIF, a video or a sound instead,
   from its own GIF, Video and Audio icons (`ThreadParts`'s `videoOffers`,
   checked by `utils/chosenMedia.js`): the thread is cut where its files are
   (`threadNotes.cut`), the notes before the first made at once as a
   thread, and each file sent by the app's upload (`useVideoUpload`'s
   `start` with `more`), one after another, each told the one before it
   (`afterUpload`) and carrying the notes after it (`threadAfter`), which
   the server makes once the file is ready. The + button's progress is
   over all the files; a file that fails stops the thread there, and the
   reason said is that file's. On a
   desktop the writer's small profile photo is beside each note, and one
   line runs from theirs on the first down to Add to thread. The notes
   after the first are not kept as a draft. A new reply can be a thread too (`replies/ReplyForm.jsx`, sent as
   `{ thread }` to `Thread.jsx`, `POST /notes/:id/replies/thread`); its notes
   are shown as any replies are, each under the one before. Its notes may
   have a GIF or a video, sent the same way (`{ thread, firstNote }`,
   `VideoReplyOnTheWay` with `threadAfter` and `more`). Under each
   note's words is how much room is left of its 500, or of 300 for
   somebody connected to Bluesky, and on a channel whose own Bluesky
   account is connected, whatever the audience, so that a choice
   made after writing never sends a note there too long (roadmap rows 126, 144 and 179, `Composer/useThreadSplit.js`, `utils/threadSplit.js`), counted down
   as Bluesky's app does, a number and a ring that fills (`CharacterCount`
   in `Composer/NoteParts.jsx`), as the services count it: a link 23
   however long, a Markdown link its words (`POST_MAX` and `LINK_LENGTH` in
   `constants/limits.js`; `BLUESKY_POST_MAX` for somebody connected, so
   that a note goes there whole, never cut with a link back to the rest; the
   user, 2026-11-23). Past the limit it is red, and Next, Post and an edit's
   Update stop. "Add to
   thread" is offered once the last note has words, wherever the post goes.
   Past the limit, "Split into a thread" breaks the words at paragraphs, then
   sentences, then spaces, never inside a link, into ten notes at most;
   "Undo" puts them back while the first note is as the split left it.
3. **What other servers will show** of a public post on the viewer's own
   profile is said in a line under it (roadmap row 100, `Composer/ShortWords.jsx`):
   with more than four photos, that the fediverse, Bluesky or both show the first
   four with a link to all of them (`PICTURES_SHOWN_MAX` in
   `constants/limits.js`). Words are never cut for Bluesky any more: a note
   going there holds 300 (above). The count is of what is typed, hashtags
   and Markdown's marks included, a little more than Bluesky is sent.
4. **Answering something from another server** is offered where the server
   says the viewer may (`authorized.comment`), as for any post: the reply is
   the viewer's own note and is sent to whoever it answers when the viewer
   is on the fediverse. When they are not, the reply form says that it will
   be read here and not there (`useReplyStaysHere`, in
   `media/Composer/useOnFediverse.js`). Liking and reposting something from
   elsewhere work the same way, where the server allows them
   (`authorized.like`), and reach its author's server.
5. **A hashtag at `/tags/<name>`** leads to `/hashtags/<name>`
   (`routes/index.js#HashtagMoved`). It is the address other servers are
   given for a hashtag's page, where Mastodon has its own, because some of
   the apps people read with know a hashtag's link by that shape.
6. **A profile from another server has three lists, or five,** what was posted,
   Notes and Photos (`utils/node.js#getActorFeatureTabs`, `REMOTE_TABS`): a
   post of theirs that came with pictures is a photo post here. Articles
   and videos are not taken in from other servers, so those lists would be
   empty for ever and say the person has none; each comes back when it is
   taken in. Their collections and timelines are, from the fediverse: a
   Collections and a Timelines tab are there when some are kept here
   (`containers/actors/Read/useKeptTabs.js`), read-only. Their replies and
   reposts are in what was posted, not in lists of their own. Its locations are the server's administrators' to add,
   from its menu, as for any profile here, to say where an organisation on
   another server is; its Locations card shows once there is one, as every
   profile's does. **A group from another server** is drawn as a group, at
   `/@name@server` (the API's `GET /actors/:alias` answers `groups` for one),
   with + Follow, its About card saying which server it is on, and no Admins
   card, since its admins are not known here. Its posts are shown under
   their authors. A follower who is on the fediverse posts in it from its
   page with the +, as in a group here; the API offers only what goes to
   other servers (notes, photos, videos, audio and articles) and only for
   everybody (`authorized.composers` and `audiences`).
7. **What the server refuses** is in Server settings, under Federated
   (`settings/Fediverse.jsx`), in four tabs. **Servers**
   (`settings/FediverseServers.jsx`), for super administrators: the servers
   refused or limited, each with a chip, Refused or Limited, and why, and a
   button to stop refusing or limiting one. The list is
   read fifty at a time as it is scrolled and searched on the server, by
   name or reason, since an installation that takes up somebody else's list
   has thousands; a server is refused or limited from a dialog, opened from
   the + in the card's header, whose select asks which and a line under it
   says what it means: refusing it does not remove what already came from
   it; a limited one's posts reach only those who follow its profiles
   (roadmap row 210). Many are refused from a file, Mastodon's CSV or
   one name a line (roadmap row 108): Import and Download are in the ⋮
   beside the +. Import first says what a file may hold, the three columns
   read (`#domain`, `#severity`, `#public_comment`) and an example, for
   somebody making their own; a file chosen is sent to be looked at, and a dialog says what it would do, a sentence for each
   kind, `silence` a limit, before **Refuse 312** (**Limit 9**, or **Add
   321** for both) sends it again to be applied
   (`api/federation.js`, `importBlocks`, `exportBlocks`). **Allowed
   servers** (`settings/FediverseAllowed.jsx`, roadmap row 209), for super
   administrators: the switch **Only these servers**, with a line saying
   what it does now and a confirmation before it is turned on, and the
   servers allowed, Bluesky shown by its name with `bsky.app` under it, a
   search, a button to take one off, and a + in the header to allow
   another. The services refuse the switch on with the list empty, and the
   last server off while it is on, and the app says why
   (`allowlist_empty`, `allowlist_last`). **Refused profiles**
   (`settings/FediverseAccounts.jsx`), for administrators too: the profiles
   refused one by one, from other servers,
   newest first, with the network and why, a search, and a button to let
   one back; one is refused by a handle or an address from a dialog,
   opened from the + in the card's header, which
   says that refusing it removes what is here of it. **Remote profiles**
   (`settings/FediverseProfiles.jsx`), for administrators too: who from other
   servers is kept here, newest first, with a search, and each can be refused.
   Only administrators see this: these people did not ask to be listed here.

8. **The switch** is a card under Settings › Federated, beside the Bluesky
   card, on the viewer's own profile only (`actors/Settings/Fediverse.jsx`): "Let people on other servers find and
   follow me". Off until the person turns it on, and theirs alone to turn
   on. It shows their handle, says that what is sent cannot be called back,
   has two more switches once it is on, each free to change back (shown in
   directories, included in search; anahita-services' docs/federation.md, "Listed
   and found"), asks before it is turned off (other servers are told to remove
   the person, and may not take them back), says that making a profile private
   has the same effect,
   and when they cannot turn it on (their profile is not open to everybody,
   or the server does not federate) it is disabled with the server's reason
   beside it. Under it, two cards for moving one's account
   (`actors/Settings/Moving.jsx`, roadmap row 124, part 3): **Moving here**,
   the old accounts this one also is, named by handle and each removable;
   and **Moving away**, a new account's handle and Move, confirmed and then
   behind step-up (`auth/StepUp`), as the download is. Once moved, the card
   says where to and when, with Come back; a profile that moved shows
   "Moved to" as one from elsewhere does. A group's settings have the same
   card under their Federated tab, for its admins (`groupTabs.js`; an
   event's have none), in its own words (`groups:settings.fediverseCard`):
   "Let people on other servers find and follow it", and beside it what goes
   out, the posts in it by people on the fediverse, which the group shares
   with its followers there, and what stays here, the posts of people who
   are not, its topics, collections and timelines (anahita-services
   roadmap row 73).
9. **Closing a profile is the one way to leave by accident,** so the card
   where a profile's audience is chosen (`actors/Settings/Access.jsx`) asks
   whether the person is on the fediverse, warns beside the choice as soon
   as anything but "everybody" is picked, and asks once more before saving.
   It is the only choice on that card that is confirmed, because it is the
   only one that cannot be undone. An administrator changing somebody
   else's profile is warned the same way.
10. **Somebody from another server is a person like any other** to the app:
    their type ends in `person`, so they are opened at `/people/<handle>`,
    where the handle is whole, `alice@social.example`, and the same page
    draws them. What differs is told by `utils/federation.js`:
    - their handle is drawn whole (`displayHandle`), where a username here
      is made safe first;
    - their About card says which network they are on, in a row with the
      network's mark (the butterfly for Bluesky, the hub for the fediverse),
      what of them is kept here, and a way to their own page there
      (`actors/Read/About.jsx`). Nothing is added to the header: it is a
      fact about the profile, not something to act on;
    - the server sends nothing they can be edited, run or posted on by, so
      none of those controls is drawn. Follow is, and works as for anybody.
11. **A post from another server** is an ordinary note with a `uri`. Its menu
    has "View on <server>" (`media/MediaMenu.jsx`). It cannot be edited
    here, whatever the viewer's role (`permissions/node.js#canEdit`): it is
    its author's to change, on their own server. It can be liked, replied to
    and reposted wherever the server allows (`authorized`).
12. **Looking somebody up** is on the search page
    (`search/RemoteLookup.jsx`): when what was searched for is a handle with
    a server in it or the address of a profile, a card offers to ask that
    server. It asks when the button is pressed, since asking tells another
    server that this server did; then the person found is drawn first among the
    search page's results, with their card and its Follow button. It asks at once,
    without the button, when somebody signed in typed an unmistakable
    handle into the search box and pressed Enter (`isClearHandle`:
    `@alice@social.example`, a Bluesky DID, a Bluesky handle written
    with `@` or on `bsky.social`, or the address of a profile,
    `https://pixelfed.social/dansup`, which is what Pixelfed and others show
    people). The box says so in the router's state; a
    link to the same search does not, so a link cannot make this server call
    another server just by being opened. See [Search](#search).
13. **A lookup that fails** says what happened and what to try, naming the
    server (`federation:lookup.errors`): nobody by that name, a group or a
    post rather than a profile, a server this one does not connect to, or
    somebody on this server are answers, said with no button; a server that did
    not answer, or too many lookups, may pass, and offer **Try again**
    (`utils/federation.js#isRetryable`). A search of this server that fails
    says so in a sentence with Try again, never the request's own message;
    and a follow or an unfollow that fails gives the button back and says so
    (`controls/Follow.jsx`).
14. **Bluesky is read through a service of its own,** which may be there
    when the fediverse's is not, or the other way round. To the app,
    somebody on Bluesky is somebody from another server like any other.
    What differs is in `utils/federation.js`:
    - **which service a lookup asks** is told by how the handle is written
      (`lookupKind`): `@alice@social.example` has its server after a
      second `@`; `alice.bsky.social`, a `did:plc:…` or an address under
      `bsky.app/profile/` is Bluesky. `api/federation.js#lookup` sends it to
      `/activitypub/lookup` or `/atproto/lookup`, and the card goes for the
      one network whose service is not there, not for both;
    - **the page of a post or a person** (`pageOf`): on the fediverse the
      address a thing has between servers is its page; on Bluesky it is an
      `at://` address, and the page is worked out from it. "View on …"
      leads there, in the menus and on the profile;
    - **a reply to a post from Bluesky stays here unless its writer
      connected their Bluesky account:** `useReplyStaysHere` answers with
      the words to say so under the reply being written, and with nothing
      for somebody connected (`useOnBluesky`, asked once and kept up to
      date by the settings card; the composer asks again each time it
      opens, and a question that fails is not remembered). On a channel,
      the composer asks of the channel's own account, which one of its
      admins connects (`useOnBluesky`'s `profileId`), remembered for each
      profile.
15. **A person's own Bluesky account** is connected in their settings,
    under Federated (`actors/Settings/Bluesky.jsx`): a handle and an app
    password, with a link to where Bluesky makes one, then "Connected as"
    and a button to disconnect, which asks first. When Bluesky no longer
    takes the connection the card says so and offers the form again.
    Once connected, a second button follows here the accounts they follow
    on Bluesky already. It asks first: a dialog says how many they follow
    there, offers a number (the 25, 100 or 500 followed most recently, or
    all of them when there are fewer), and says what it does and that it is
    not undone in one step. The server carries on with it after answering.
    Nothing is drawn where the installation does not write to Bluesky.
    On a person's own card, on a server with messages, a line says whether
    their Bluesky chats are in Messages: the server says whether the app
    password allows direct messages (`messages`). When it does not,
    **Allow messages** beside it opens a dialog that connects the same
    account again with a new app password made to allow them (roadmap row
    123, phase 5). A server that does not say draws no line.

### Search

1. **The box in the top bar** (`components/SearchBox.jsx`) is an MUI
   `Autocomplete` in free-solo mode. Searching opens the search page
   through the router, without reloading the app, and marks the search as
   typed (see Looking somebody up, above). **On a mobile** it is the
   magnifying glass at the top bar's right (see The bar on a mobile,
   below), which opens the box across the top bar, focused, with
   Back in place of the menu; the logo comes back when the search page is
   left.
2. **Recent searches** (`utils/recentSearches.js`): focused while empty,
   the box lists the last ten searches, newest first, each with what it
   was run among; typing narrows them; each can be forgotten, or all at
   once. The search page lists them too when nothing has been typed
   (`search/Browse/RecentSearches.jsx`). They are kept **in this browser
   only**, under a key with the person's id, and cleared when they sign
   out. Nothing about what somebody searched for reaches the server, so
   they do not follow somebody to another device. A search is remembered
   when it is run, however it was reached. Each stays on one line, a long
   handle cut short with its whole on hover.
3. **The controls are in one dialog** (`search/Browse/OptionsDialog.jsx`,
   roadmap row 164): above the results, one button says how the search is
   set, "Most relevant · Anywhere", or "Media · Most relevant · Anywhere"
   when it is not among everything, and opens it, full screen on a mobile.
   **On a desktop, Show, Sort by and the distance are in the bar** itself:
   two selects and a small slider, which searches again when it is let go
   (2026-12-11). The button there says **More options**, and is
   shown only to somebody signed in, with "Most relevant": the dialog then
   holds only the two choices below and Adjust ranking algorithm. At the
   bar's end, **how many the search finds** ("45 found"), on a mobile too,
   from the total its first page brings for the pages after it. In the
   dialog on a mobile, what to show as a select, the order as two choices,
   the two choices below as switches, Adjust ranking algorithm, and the
   distance as a slider (25 to 100 km, or anywhere;
   `search/Browse/DistanceSlider.jsx`, the bar's too). Nothing changes
   until Done; Cancel leaves the search as it was. Adjust ranking
   algorithm is a step of its
   own, the weights (`search/Browse/WeightsDialog.jsx`) in the dialog's
   place, and back to it after.
4. **Two choices for "Most relevant"** (`utils/searchChoices.js`), switches
   shown only with that order and only to somebody signed in: **Profiles I
   follow first** (people, groups and events they follow, and what is
   posted on them, before everything else) and **Newer results first** (the
   newest first among results that match equally well). Off as they
   come, kept in this browser per person, and sent with a search only when
   chosen (`followed_first`, `recent_first`).
5. **The page keeps its place in its address** (`utils/searchAddress.js`):
   `?q=seeds&scope=feeds&sort=recent&km=50`. Reloading, going back and a
   link sent to somebody open it as it was. What is as it comes is left
   out. Changing what is shown, the order or the distance replaces the address
   rather than adding to the history.
6. **Show: All, Posts, Media, Profiles or Feeds** (`scope` `all`,
   `posts`, `media`, `actors`, `feeds`), a select in the dialog and not
   tabs over the results (2026-12-11): the tabs showed how many
   each found, a search of their own for each, and on a busy server so
   many at once failed. Posts is every kind of post; Media is photos and
   videos alone, as other networks mean it (2026-10-20).
7. **A search that finds nothing** says so (`search/Browse/NothingFound.jsx`),
   and offers the others that would find something, with how many. Only
   then are they counted, all in one request (`GET /search/counts`,
   `search/Browse/useScopeCounts.js`). A handle from another server is left
   to the lookup card instead.
9. **A distance needs a place.** The server leaves the distance out when
   it is not told where the searcher is, so when the browser cannot say or
   was not allowed to, the page says that the search is not limited by
   distance, rather than search everywhere and look as though it had not.
   While the browser is still asking, it waits.

### Cards beside a profile or a post

The cards in the column beside a profile or a post (About, Admins,
Photos, Locations, Cited by) share one header, `components/GadgetHeader.jsx`:
a small icon before the title, 20 pixels in the quieter text colour, the
one the app shows for that thing elsewhere (the pin of Locations, the
Photos tab's), then the title, `subtitle1` as an `h3`.

### Cards in lists

The cards that show posts in lists, `components/MediumCard.jsx` (search,
hashtags, places, saved, a profile's tabs) and the feed's
(`feed/components/Default.jsx`), are drawn alike:

1. **A title** (an article's, a topic's, a photo's) through
   `components/PostTitle.jsx`: one size, 18 pixels, semibold (600), a
   little tighter (-0.01em), over text of 16 pixels, Material UI's own
   body1 (`components/NodeBody.jsx`, and `components/LongSummary.jsx` for
   an article's summary), and light enough for narrow columns, in the
   text's colour, a link with no underline. A heading in a post's text
   never outgrows it: on a card, `h1` and `h2` take the title's own
   style, `h3` is subtitle1 and `h4` to `h6` a medium-weight line at the
   text's size; an article's own page (`reading`) draws `h1` and `h2` as
   h5 and `h3` as h6, as long writing's editor does (`LongEditor.jsx`).
   Ours are only `h2` and `h3`, but posts from other servers carry any,
   `h1` too, which the browser drew at twice the text's size until
   2026-12-27.
2. **The title and the text open the post** when clicked
   (`utils/openOnClick.js`), unless text is being selected, so it can still
   be copied, or the click was on a link or a button in it: a hashtag, a
   mention, an address. Ctrl-, ⌘- or a middle click opens it in a new tab.
   The title stays a real link for the keyboard and screen readers. In a
   feed, they and its picture open it in the light box (see "A feed's
   posts in the light box").
   An address written bare in a post is drawn short, wherever a post's
   words are: its host and the start of its path, without `https://` and
   `www.`, 30 letters at most with "…", the whole address in its tooltip
   and its link (`utils/shortAddress.js`, in `NodeBody`'s links; the
   user, 2026-12-08). A link with words of its own keeps them.
3. **Where it was posted,** a group or somebody else's profile, in the
   author's own line: "Rastin Mehr ▸ Sarah Noble", in place of the author's
   handle (`components/PostedOn.jsx`; 2026-11-21). A row of its
   own above the author stood alone between two lines on a mobile. A post's
   own page keeps that row (`components/MediumOwnerCardHeader.jsx`).
4. **What a reply answers** is quoted in plain words (`utils/plainText.js`),
   so a link in it reads as its words, not as Markdown written out.
5. **Raised the same way** as every other card and the gadgets beside them:
   MUI's default variant and elevation, set by nobody. Only a post quoted
   inside a repost is outlined, to stand apart from the card it is in. The
   composer above a feed is raised too, and the form's own card in it lies
   flat on it.
6. **A repost says it is one:** its header has the repost icon and
   "Reposted" before when (`feed/components/Repost.jsx`), so somebody's
   repost of their own post is not read as their posting it again.
7. **The same row under every post:** Like, Reply, Repost or quote, Share
   and its Interactions (`components/PostActionsRow.jsx`), signed in;
   signed out, the counts alone. A profile's tabs draw it through
   `media/Browse/ListItem.jsx`; search and a hashtag's or a location's
   list through `nodes/MediumNode.jsx`, which draws the same, but keeps
   the post itself and likes it there, as a reply in its thread is
   (`replies/useThread.js`), since those lists hold every kind of node,
   not the post's kind's, and a like through the store would land in
   its kind's list (until 2026-12-08 they had Interactions alone).

### Long posts

A long post on a card shows its first lines and **Read more**
(`components/ReadMore.jsx`): six lines on a post, four on a profile card.
The whole text is always drawn and only its height is kept short, with the
last line fading out, so nothing is cut through: a link or bold text near
the cut stays whole, and a screen reader has all of it. Read more is shown
only when the text is taller than that, measured as it is drawn and again
when a picture in it loads. On a card, a text of more than 1000
letters as read leads to the post's or the profile's own page, where the
whole text is: opened in place, a long text made its card many times taller
than the ones beside it and the columns jumped. A shorter one opens in
place.

### Menus

Every item in the menus on posts, feed items, replies and profiles has an
icon before its words, through `components/MenuItemLabel.jsx`. Delete is
the last item of every menu it is in, in red (`MenuItemLabel`'s `danger`,
which `controls/Delete.jsx` sets; 2026-12-13), after Share where
a menu has both.

View on a profile photo or a cover photo has the eye for its icon,
`VisibilityOutlined`: the page with an eye it had first was hard to make
out (2026-12-13).

### The way to a post's own page

A post's date is the way to its own page, wherever the post is shown: a
card in a feed, a repost, a quote, a reply, the light box and a timeline's
cards (`components/PostDate.jsx`; 2026-12-14). It is underlined
always, thinly, in `text.secondary`, the line full on a hover or a focus,
so that it reads as a link on a touch screen, which has no hover. Its name
says where it goes, after the words seen: "3 hours ago. View post", or
"View reply" (`commons:dateLink`). The whole date is in a tooltip, which a
focus or a long press shows, not in a `title`, which a touch screen never
shows; the words are in a `<time>` with the date in its `datetime`.

Every light box, the stepper over a list of posts, a collection's viewer,
the photo theatre and a timeline's viewer, has a link to the post's page
too, in the post's top corner (`components/ViewPostButton.jsx`): a chain
link, `Link`, for content of any kind (2026-12-16), alone in the text's
colour, with no outline, **View** in its tooltip and its name. In the
stepper it is beside the ⋮, and alone for a guest, who has no menu; full
screen, at the end of the writer's line. It is not there on the post's own
page. There is no View in a post's menu: a guest has no menu in most
places, and a menu is the last place one looks for the post itself.

### A list's posts in the light box

In every list of posts that scrolls on, a post's picture, its title and
its words open it in the light box over the list; the arrows and a swipe
step on through the list's posts, in its order, and closing it shows the
list where the reader left it, with nothing read again (2026-12-14 for a feed, 2026-12-17 for the rest). Its own page is a step
further, by its date or its page icon.

| List | Where |
| --- | --- |
| Feeds: Following, custom feeds, Explore | `feed/components/Items.jsx` |
| A profile's posts and reposts | `feed/components/ActorItems.jsx` |
| A profile's notes, articles, topics, photos, videos and audio | `media/Browse/index.jsx` |
| Search | `search/Browse/SearchList.jsx` |
| A hashtag's and a location's posts | `inbounds/Browse/index.jsx` |
| Saved | `saved/Browse.jsx` |

One hook gives the cards their opener and draws the light box
(`media/usePostStepper.jsx`; a feed's through `useFeedStepper.jsx`). A
repost opens the post reposted; each post is in the light box once, the
first time the list has it. A reply opens its thread on its page, and a
collection or a timeline its own page, as before: neither is read one
after another. The post open is in the address, `?lightbox=<id>`, and the
routes take the page to its top only when the page itself changes, not
when the light box opens, steps or closes over it (`pageOf` in
`media/useLightboxParam.js`, `routes/index.jsx`). A feed's Like is the
feed's own, so that a post liked there is liked on its card, and on every
repost of it, at once; a list of every kind of node (search, a hashtag's,
Saved) has `likes/controls/LikeAnywhere.jsx`, which tells every list on
the page (`POST_LIKE_CHANGED`). Edit is in the card's ⋮, not in the light
box.

On a mobile the light box takes one step in the browser's history,
whatever its post is laid out as, so that the back gesture closes it
(`media/Stepper/Lightbox/useBackToClose.js`), and the replies over a
picture one more, which Back closes first. The step's mark is in the
router's own state, which the address carries on as it steps. Closed by a
link in it (the post's date, View post, its writer), it leaves its step
where it is, under the page linked to; back on that step, it opens on it
and takes no second one.

### The bar on a mobile

Below 600 pixels (`breakpoints.down('sm')`), the app's main places are in a
bar at the foot of the screen (`containers/MobileBar.jsx`, roadmap row 166):
Home, Messages, + (a new post), Notifications and the viewer's own profile
photo, five, with + in the middle; four where the server offers no
messages: Material UI's own `BottomNavigation`, as
it comes (2026-11-21, after a floating pill was tried), across the
foot of the screen, icons alone: the open page's is in the theme's colour,
or ringed for the profile photo, and their names are for screen readers
only. Its paper is 70% opaque and blurs what scrolls under it. Home, tapped
at home, goes back to the top. A visitor has Home and Sign in; a
visitor on a members-only server has no bar, only the way in. It stays above
the phone's home bar (`env(safe-area-inset-bottom)`), as anahita-mobile
needs, and the page leaves room for it at its foot. A snackbar ("All marked
as read") is the width of the screen there, 8 pixels in from each side and
8 above the bar (`MuiSnackbar` in `styles/index.js`, over
`--mobile-bar-height`, which `App.jsx` sets while the bar is shown). The top bar keeps ≡, the
whole menu, the server's logo in its middle, 40 pixels, 8 clear of the
bar's top and foot, and the magnifying glass at its right (2026-12-26). From 600 pixels up, the top bar holds the search box, the bell and
the profile photo, and + is the round button at the bottom right.

**Cards on a mobile** lie flat on the page, edge to edge: square, with no
shadow, and a line under each, as Bluesky and Threads have them, with no gap
between two: the line is the gap. The page is the cards' own colour
(`MuiCard` and `MuiCssBaseline` in `styles/index.js`). How round corners
are (`REACT_APP_CORNER_RADIUS_MOBILE`, or one's own) is for what is not a card. On a profile,
the buttons beside the picture are small, and ⋮ is against the card's
edge.

### Quote posts

A quote is a note that carries another post under its own words. It is an
ordinary note in every other way: its own audience, likes and replies.

1. **Making one.** The repost button under a post opens a small menu, upward:
   Repost, or Quote (`containers/controls/Repost.jsx`). Quote is switched off
   where the server said this viewer may not quote this post
   (`authorized.quote`). It opens `containers/controls/QuoteDialog.jsx`, which
   posts a note on the writer's own profile with `quote_id`. A refusal at that
   point is said in the server's words (`utils/quotes.js`).
2. **Showing one.** A note that quotes is sent `quote`: the post, or why it is
   not shown (`unavailable`, `detached`). `components/QuoteEmbed.jsx` draws
   either, inside the note, in feeds, lists and on the note's page. The server
   sends the post only to a reader who may see it.
3. **Taking a post out.** On the page of a note that quotes their post, the
   quoted author has "Remove my post from this quote"
   (`containers/controls/QuoteDetach.jsx`). It cannot be undone.
4. **Who can quote** is the third part of a post's interaction settings
   (`components/ReplyAccessDialog.jsx`): anyone, the author's followers, or
   nobody. A post that has never been asked follows its author's own setting,
   "Who can quote my posts", under Settings › Permissions
   (`containers/actors/Settings/QuotePolicy.jsx`).

There is no comment code left: the comment components, actions, reducers,
API modules and prop types went with the comment service. Two names remain
from then, because the server still uses them: `authorized.comment` and
`commentCount`.

The rules are the server's, in the services' `docs/permissions.md`, Replies.

## Translations

Text is translated with i18next (`src/languages/`). Each language is a
directory named for its locale, such as `en-CA` or `fr-FR`. Each file in it is
a namespace, such as `people.js` or `settings.js`, used as
`i18n.t('people:settings.info')`.

`en-CA`, `fr-FR`, `de-DE`, `es-419` and `pt-BR` are bases, with every string; `en-US` and `fr-CA` are
layers, with only the strings that differ, and `fallbackLng` reads the rest
from the base. The language is chosen from the browser's when the app starts
(`src/languages/choose.js`), and `REACT_APP_LANGUAGE` is the default when the
browser asks for none of them. When it changes, `src/languages/index.js` sets
moment's locale and the page's `lang`. Code that formats a date or a number
with `Intl` or `toLocale…` passes `i18n.language`. A post processor makes the
space before `?`, `!` and `;` in French (`src/languages/frenchSpacing.js`).
See [Languages](customising.md#languages).

## Styling

The UI is Material UI 9 (`@mui/material`), styled with Emotion. The theme is
made in `src/styles/index.js` with `createTheme`, from the options the active
theme's `styles.global()` returns (see [Themes](customising.md#themes)), and
provided in `src/containers/Root.jsx`. Under the theme's options,
`src/styles/index.js` puts back a few Material-UI 4 defaults, such as the
breakpoint widths and the background colours, so that the app kept its look
through the upgrade; a theme can override any of them.

The typeface is Roboto, Material UI's own, the variable font from
`@fontsource-variable/roboto`, loaded in `src/index.jsx` (every weight,
upright and italic) and served with the app's own files, not from a font
service; the default theme names it first in `typography.fontFamily`,
before Helvetica and Arial, as Material UI's own theme does. A theme may
name another.

Components style themselves in one of two ways:

- `makeStyles` or `withStyles` from `tss-react/mui`, which return class names
  built from the theme. Most existing components use these.
- The `sx` prop, for a few rules on one element.

Styles are plain objects. `theme.spacing(n)` returns a string with its unit
(`'16px'`), so write `theme.spacing(-2)`, not `-theme.spacing(2)`, and don't
add `px` after it.

Material UI 9 supports Chrome 117, Edge 121, Firefox 121 and Safari 17 and
later; `build.target` in `vite.config.mjs` matches.

### Accessibility

What Material UI leaves to the app, from its WCAG 2.2 conformance report
(roadmap row 148):

| What | Where |
| --- | --- |
| A ring on keyboard focus, in the primary colour, on every button, link, tab and field; none for a mouse or a finger | `focusVisible: true` in `src/styles/index.js` |
| "Skip to content", first on every page and seen on focus, to `main#content` | `components/SkipLink.jsx`, `containers/App.jsx` |
| The page's language, the one chosen | `document.documentElement.lang`, `src/languages/index.js` |
| A field's error said as it appears | `aria-live` on `MuiFormHelperText`, `src/styles/index.js` |
| The loading spinner said | `role="status"` in `components/Progress.jsx` |
| Alerts, Undo among them, said | MUI's `Alert`, `role="alert"`, in `containers/Alerts.jsx` |
| No motion for somebody who asked their device for less | `prefers-reduced-motion` in `MuiCssBaseline`, `src/styles/index.js`, and the carousels' own |
| Every button and link named, a photo with no alt text by its post's title | `aria-label`, or a tooltip's title, which MUI gives the button |
| Colours readable as text, 4.5 to 1 on the page and on a card, for somebody whose device asks for more contrast (`prefers-contrast: more`: Increase contrast on macOS and iOS); a palette chosen in the colour picker or a theme's own, lightened in dark mode or darkened in light mode, its hue kept; otherwise the palettes as they are, Ink + signal red reading so already | `styles/readable.js`, `READABLE_COLOURS` to turn it off; `containers/Root.jsx` |

A profile photo's link is named by the profile's name, and a card's cover,
which goes where its name goes, is hidden from screen readers and the
keyboard.
