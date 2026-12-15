# A thread from elsewhere, whole

*Roadmap row 217, planned 2026-12-14. See the [roadmap](../roadmap.md) for
order and dependencies.*

## Status

| Item | Done |
| --- | --- |
| Fediverse: a thread's replies read from its server when it is opened | ✅ |
| Bluesky: a thread's replies read from Bluesky when it is opened | ✅ |
| Web app: asks for it when a thread from elsewhere is opened, and shows what came | ✅ |
| Docs of both repositories | ✅ |

Built 2026-12-14. Bluesky's side was tried on the development stack, with
Bluesky's own account: 73 and 85 replies kept for two threads, in under
15 seconds each, the writers read 25 at a time (`getProfiles`). The
fediverse's was tried in its tests only: a development stack cannot be
reached by the servers that check its signatures; it is to be tried on
banu.io with the hachyderm.io thread that raised this.

## Context

The user, 2026-12-14: "some threads we only get the first post", on the
fediverse and on Bluesky. The example was a post of three parts from
hachyderm.io, with eighteen replies there: banu.io had the first part
alone, and none of the replies.

It came through a repost. Nobody on banu.io follows its author, so their
server never sent the other two parts, and a reply from elsewhere is kept
only when somebody here follows whoever wrote it. Both were by design
(docs/federation.md, "the rest of a thread is not fetched from its
server"), and fetching the replies a conversation is missing was among
Mastodon's features kept for later on the roadmap. Mastodon has read a
thread's replies from its server since 4.4, once every fifteen minutes at
most, when it is looked at.

Settled with the user, 2026-12-14:

1. **Everybody's public replies,** not only the author's own parts: the
   thread reads here as it does on its own server.
2. **When somebody opens the thread,** not when a post first arrives:
   nothing is read for threads nobody looks at.

## What is built

1. **`POST /activitypub/threads/:id/refresh`** and
   **`POST /atproto/threads/:id/refresh`**, for anybody signed in who may
   see the post, by the id of a post or of a reply in the thread: the
   thread's replies are read from where it began. Asked by the web app as a
   thread from elsewhere is opened. Once every fifteen minutes for a thread
   at most, and no more than thirty times in ten minutes for one person.
   The answer waits ten seconds at most, `{ kept, done }`: how many
   replies were kept, and whether the reading is over. What is not done by
   then goes on, for a minute at most.
2. **On the fediverse,** the post's `replies` collection, as Mastodon,
   Pixelfed and others give it, page by page, and the collection of each
   reply in turn. Each reply is read from its own server, signed, and kept
   when it is a note open to everybody, its writer's own, at an address on
   their own server, and answers the post whose collection listed it. Its
   writer is looked up and kept, as somebody who replies to a post here
   is. At most 200 replies and 400 requests for one thread.
3. **On Bluesky,** `app.bsky.feed.getPostThread` on the public reader, ten
   levels deep, in one request; whoever wrote the replies is read, 25 at a
   time (`app.bsky.actor.getProfiles`), and kept, a hundred at most.
   Left out: a reply whose writer asks not to be shown to people who are
   not signed in (`!no-unauthenticated`), and what Bluesky says is
   blocked or not found. At most 200 replies.
4. **Never from a server or a profile that is refused.** Whoever the
   thread's owner or the viewer has blocked is left out where they always
   are, when the thread is read.
5. **The web app** asks once each time a thread from elsewhere is opened
   by somebody signed in, and reads the thread again, without a spinner,
   when anything was kept; when the reading was not over, once more twenty
   seconds later.

## Left out

1. Reading what a reply answers when it is not here (going up a thread):
   added if people ask for it.
2. Reading a thread for visitors, who are not signed in: they see what
   was read for somebody who is.
3. A reply sent here later by somebody nobody follows is still not kept;
   the thread is read again when it is next opened, fifteen minutes on.
