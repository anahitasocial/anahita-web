# Profiles from elsewhere: recent posts, and reposts

*Roadmap row 218, planned 2026-12-14. See the [roadmap](../roadmap.md) for
order and dependencies.*

## Status

| Item | Done |
| --- | --- |
| 1. Fediverse: a profile nobody here follows has its three latest posts read when it is opened | ✅ |
| 2. Bluesky: the same | ✅ |
| 3. Fediverse: reposts among what is read when somebody is first followed | ✅ |
| 4. Bluesky: the same | ✅ |
| 5. Web app: asks for 1 and 2, shows what came, and a way to their own server | ✅ |
| 6. Web app: the Reposts tab on a person from another server | ✅ |
| 7. Docs of both repositories | ✅ |

Done 2026-12-15. As built, different from the plan below:

1. **No new route on the fediverse.** The web app already asks
   `POST /activitypub/people/:id/refresh` each time such a profile is
   opened (row 130), so that request reads the three posts too, and
   answers `{ refreshed, kept, done }`. Bluesky has the same,
   `POST /atproto/people/:id/refresh`, answering `{ kept, done }`.
2. **A repost read at follow time keeps its date** (`created_at` on the
   graph's `RepostAddRequest`): dated now, old reposts would have flooded
   the followers' feeds. On the fediverse the `Announce`'s `published`; on
   Bluesky the reason's `indexedAt`, and only when Bluesky gives the
   repost's own record, so that taking it back there takes it back here.
   One without either is left.
3. **Bluesky's repost is read with its post** (`fetchPost`, two requests),
   as a repost heard now is, not from the feed item, which lacks the
   author's profile.
4. **Who asks not to be shown to visitors** is told by the labels on each
   post's author in the feed, not by the profile's `discoverable`: copying
   a profile's photo had been writing that back as false
   (`federation/pictures.go`, fixed in the same change).
5. **The web app shares one request** per profile for a minute: the
   page can be drawn twice as it opens, and the second drawing lost the
   first's answer, so the posts kept did not show until it was opened
   again.

## Context

The user, 2026-12-14:

- "Would it be a good idea to fetch 3 most recent posts instead of 1 when
  visiting a profile we aren't following yet? … we sometimes need an
  assessment of whether we want to follow a profile or not without having
  to visit their profile of origin."
- "We aren't showing reposts on any of the federated profiles. Can we show
  them?"

What is there now:

- **Opening a profile from elsewhere reads no posts.** A lookup
  (`GET /activitypub/lookup`, `GET /atproto/lookup`) keeps the profile
  alone. Posts are read when somebody here first follows it, twenty at most
  (`backfill.go` in both services). The one post such a profile often shows
  is whatever brought it here: a reply in a thread somebody opened (row
  217), a post somebody reposted, or a quote.
- **Reposts by somebody followed from here are kept,** on both networks
  (activitypub-service's `reposts.go`, `announced`; atproto-service's
  `reposts.go`), and are in their followers' feeds. But:
  - the web app gives a person from another server no Reposts tab
    (`actors/Read/Body.jsx`, `hasOwnWords`), its comment saying that their
    reposts "are not taken in from there", no longer so;
  - both first readings leave reposts out: the fediverse's reads a
    person's `Create`s alone (a group's `Announce`s apart), and Bluesky's
    skips every item with a `reason` (a repost, or a post pinned out of its
    place).

Neither is on FediDB's list; its Boosts row is Yes already.

## Settled with the user, 2026-12-14

- **Three posts,** enough to judge a profile by, light on both servers.
- **A new row,** both repositories, the two parts above.

## To build

### 1–2. Three latest posts, when a profile is opened

1. **`POST /activitypub/people/:id/refresh`** and
   **`POST /atproto/people/:id/refresh`**, by the profile's id here, for
   anybody signed in who may see it, as `POST …/threads/:id/refresh` (row
   217) is. Asked by the web app as a profile from elsewhere is opened.
2. **Only when nobody here follows them:** a profile followed from here has
   its posts already, sent as they are made.
3. **Their three latest public posts,** their own, not replies and not
   reposts: on the fediverse the first page of their outbox, the `Create`s
   in it, a post given by its address alone read from its own server; on
   Bluesky `app.bsky.feed.getAuthorFeed`, as their first reading asks it,
   items with a `reason` and replies left out. Each kept by the rule a post read when somebody is
   followed is (`keepNote`; Bluesky's backfill), so nothing new is allowed
   in.
4. **Once a day for a profile at most,** whoever opens it, and within the
   lookup's limit for each person, thirty in ten minutes (`lookupLimit`).
   The answer waits five seconds at most, `{ kept, done }`, and what is not
   done by then goes on in the background, as for a thread.
5. **Never from a server or a profile that is refused.** On Bluesky, not
   for an account that asks not to be shown to people who are not signed in
   (`!no-unauthenticated`), as for a thread's replies.
6. **Cleared as anything of somebody nobody follows is:** the posts and the
   profile go when left alone for `REMOTE_UNFOLLOWED_DAYS`, thirty days
   unless said ([federation.md](https://github.com/anahitasocial/anahita-services/blob/main/docs/federation.md),
   "Then the person"); followed in the meantime, they stay, with the twenty
   read then.

### 3–4. Reposts among what is read when somebody is first followed

- **Fediverse:** the `Announce`s of a note in the outbox, among the twenty,
  by the rule an `Announce` sent now is kept (`announced`): the note read
  from its own server and kept with whoever wrote it, the repost on the
  reposter's profile. Within the twenty-five requests a first reading may
  make.
- **Bluesky:** the items whose `reason` is a repost
  (`app.bsky.feed.defs#reasonRepost`), kept as a repost arriving now is
  (`reposts.go`): Bluesky gives the post reposted whole in the same answer,
  so no request more. A post pinned out of its place stays left out.

### 5–6. The web app

- **Asking:** once each time somebody signed in opens a profile from
  another server that they do not follow, the web app asks item 1 or 2,
  and reads the profile's posts again, without a spinner, when anything was
  kept, as `useThread` does for a thread.
- **A way to their own server:** under the posts of such a profile, one
  line, "View on social.example", to the profile's own page there
  (`federation:remote.viewOriginal`, the words a post's menu uses), so
  that more than three is a step away.
- **The Reposts tab** on a person from another server, after Posts, as on
  a person here; their Replies and Tagged tabs stay left out (their
  replies are kept only in threads read here, and nobody elsewhere is
  tagged here).

## Left out

1. **Visitors not signed in:** they see what was read for somebody who is,
   as for a thread.
2. **More than three before following,** and paging further back: the
   line to their own server is the way.
3. **A group, an event or a channel from elsewhere:** a group's outbox is
   what it repeated, read when it is first followed (row 73).
4. **Their replies** on their profile here.

## Documentation

- anahita-services: `docs/federation.md` (lookups, "What they posted
  before they were followed", likes and reposts, the Bluesky section and
  its table of files), `docs/api.md` and the API reference for the two
  routes, `docs/README.md`'s plans table when done.
- anahita-web: `docs/architecture.md` (a profile's tabs, a profile from
  another server), `CHANGELOG.md`.

## Estimate

One session: two small routes beside row 217's, two changes to the
backfills, and the web app's ask, line and tab.
