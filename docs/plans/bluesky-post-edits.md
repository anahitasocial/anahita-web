# Bluesky post edits

*Roadmap row 219, planned 2026-12-15. See the [roadmap](roadmap.md) for
order and dependencies.*

## Status

| Item | Done |
| --- | --- |
| 1. Docs: what changing a post does on Bluesky, said as it is | ⬜ |
| 2. Pictures copied again only for a post new here, not for each change | ⬜ |
| 3. A change from Bluesky kept only within Bluesky's own rules | ⬜ |
| 4. Web app: "Edited" on a post from Bluesky that was changed | ⬜ |
| 5. A person's own Bluesky posts, brought here, changed when they change there | ⬜ |
| 6. A post changed here within five minutes changed on Bluesky too | ⬜ |
| 7. Docs of both repositories | ⬜ |

## Why

Bluesky lets a post be changed in its first five minutes, once (atproto
commit f6082330b, "bsky: add post version history"). On the wire it is
the record written again at the same record key with a new CID, and the
post carries `editedAt`. The rules are the AppView's alone
(`POST_EDIT_WINDOW_MS`, five minutes; `POST_EDIT_LIMIT`, one change): the
words, their languages, the ranges of mentions, links and hashtags in
them, and pictures' alt text may change; nothing else.

## What there is

1. A change that comes in from Bluesky is applied already: the record
   arrives again, `keepPost` (`atproto-service/cmd/api/handlers/posts.go`)
   keeps it, and the graph's `UpsertRemote` changes the post in place
   (`editRemote`, `graph-grpc-service/data/repositories/nodes_remote.go`).
2. Every such change copies the post's pictures again, as if new.
3. Nothing checks the change against Bluesky's rules: a record written
   again by hand, later or with other pictures, is taken as it comes.
4. A person's own posts made on Bluesky and brought here (`ownPosted`,
   `own.go`) are kept once; a change to them there does not come here.
5. A post changed here is not changed on Bluesky. `docs/federation.md`
   says Bluesky has no changing a post, which is no longer so.
6. The web app shows "Edited" on posts here (`isEdited`,
   `src/utils/timelineDates.js`); a post from Bluesky that was changed
   does not say so.

## The plan

1. **Docs.** Correct the paragraph in anahita-services'
   `docs/federation.md` (Bluesky, posting): a post changed here within
   Bluesky's five minutes, words or alt text only, is changed there too;
   any other change stays here, as now.
2. **Pictures once.** `keepPost` copies pictures only for a post it has
   not kept before; a change keeps the pictures there are and takes the
   new alt text.
3. **Bluesky's rules.** A change is kept when it comes within five
   minutes of the post's `createdAt`, is the first, and changes only what
   Bluesky lets change. Anything else is left, and the post stays as it
   was first kept.
4. **Edited.** The post's `editedAt` kept as when it was changed, so that
   the web app's "Edited" shows on it as on a post here.
5. **One's own posts.** `ownPosted` treats a record it has kept before as
   a change, under the same rules as item 3.
6. **Changing on Bluesky.** A post written there from here, changed here
   within five minutes of being written, its words or alt text only, is
   written again there at the same record key (`putRecord`), with
   `editedAt`. A later change, or one to anything else, stays here, as
   now; the composer says so beside Save only when it applies.

## Not in it

1. The versions of a post (Bluesky's `getPostVersions`): only the latest
   is kept, as for a post from the fediverse.
2. Changing a post here that came from Bluesky: it is its author's.
