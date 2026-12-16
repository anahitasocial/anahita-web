# A long note on Bluesky, as a thread

*Roadmap row 224, raised by the user on 2026-12-16 and done the same day.
It follows row 179, where the web app holds a note going to Bluesky to
300 characters, and row 219, Bluesky post edits. See the
[roadmap](../roadmap.md) for order and dependencies.*

## Status

| Item | Done |
| --- | --- |
| 1. The composer counts 300 for anybody connected to Bluesky, whatever the audience | ✅ |
| 2. The composer asks whether the viewer is on Bluesky each time it opens | ✅ |
| 3. The Bluesky service sends a note too long for one post as a thread of its own | ✅ |
| 4. Its parts remembered: written once, deleted with it, changed with it | ✅ |
| 5. Docs of both repositories | ✅ |

Done 2026-12-16 (UTC), in both repositories. As built:

1. **Why.** A 433-character note, public, with a picture, was posted from
   a Safari tab open a long while and went to Bluesky cut, ending with a
   link back to the server. The composer had counted it against 500: it
   asked once for each page whether the viewer was on Bluesky, and
   remembered a question that failed as a no.
2. **The web app** counts 300 for anybody connected to Bluesky, whatever
   the audience, as a reply already did: a choice made after writing never
   sends a note there too long. The composer asks each time it opens; a
   question that fails is not remembered, and the last answer stays until
   the next (`Composer/useOnFediverse.js`, `useComposer.js`,
   `useShortComposer.js`).
3. **The Bluesky service** sends a note, a photo post or a video post too
   long for one post as a thread of its own: the post itself, with its
   pictures, video, quote or card, then the rest in parts after it, each
   answering the one before. It splits at a paragraph, then a sentence,
   then a space, never inside a link or a hashtag, as the web app does
   (`bsky/split.go`, `cmd/api/handlers/out_parts.go`). Nothing is cut and
   nothing links back. An article, a collection and a sound read here keep
   their card; so does a channel's note from its feed.
4. **Each part is remembered** as the post is, in `atproto_sent`, with its
   number in `part` (0 for the post itself; migration
   `20261216000005_atproto_sent_parts`). A write that stops partway is
   tried again under the same names, none twice; deleting the note here
   deletes every part there; an answer from here goes under the last part,
   where the thread goes on. A part deleted on Bluesky is only forgotten:
   the note stays here, whole.
5. **A change in the first five minutes** (row 219) gives the note as many
   parts as its words then need: the post is changed, parts are written
   or changed, and those no longer needed are taken away.
6. **Not tried against Bluesky itself:** the dev stack has no connected
   Bluesky account. The service's tests cover the split, a write tried
   again, an answer, a change and deleting; banu.io is where it is first
   seen there.
