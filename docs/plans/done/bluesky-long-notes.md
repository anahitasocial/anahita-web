# A long note on Bluesky: held to 300

*Roadmap row 224, raised by the user on 2026-12-16 and done the same day,
then designed again that night. It follows row 179, where the web app
holds a note going to Bluesky to 300 characters, and row 219, Bluesky post
edits. See the [roadmap](../roadmap.md) for order and dependencies.*

## Status

| Item | Done |
| --- | --- |
| 1. The composer counts 300 for anybody connected to Bluesky, whatever the audience | ✅ |
| 2. The composer asks whether the viewer is on Bluesky each time it opens | ✅ |
| 3. The composer asks of a channel's own Bluesky account on the channel | ✅ |
| 4. The services refuse a longer post on a connected profile, 422 | ✅ |
| 5. The split of services v1.18.0 taken out, its `part` column dropped | ✅ |
| 6. Docs of both repositories | ✅ |

Done 2026-12-16 (UTC), in both repositories: the web app in v1.12.0 and
on `main` after v1.12.1, the services in v1.18.1. As built:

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
   `useShortComposer.js`). On a channel it asks of the channel's own
   Bluesky account, which one of its admins connects (`useOnBluesky`'s
   `profileId`), each profile's answer remembered.
3. **Splitting is the writer's**, in the composer, where they choose where
   each note ends ("Split into a thread"). The server never splits a post
   (the user, 2026-12-16).
4. **The services refuse** a note, a reply, a thread's notes, or the words
   of a photo, video or audio post longer than 300 on a profile with a
   Bluesky account connected and working, a person's or a channel's,
   whoever the post is for, when it is written and when it is changed: 422,
   `post_too_long`, with `max_length`, and nothing is saved. A post seen
   only here could be made public later, and is expected to read the same
   in both places. Articles and topics are not held to it. A post a person
   writes on a group or an event is not held to theirs.
5. **Who knows which profiles.** atproto-service, asked by text-, photo-
   and video-service over the installation's own calls
   (`GET /internal/post-limits`, `anahita-libs/servicecalls`), so that
   nothing of Bluesky's spreads beyond the Bluesky service. Only words over
   300 are asked about (`posts.ShortestElsewhere`, `handlers.TooLong`).
   Without atproto-service, or while it is down, posts are held to 500 as
   everywhere.

## Different from the plan

1. **The split came first.** Services v1.18.0 sent a note too long for one
   post to Bluesky as a thread of its own, split at a paragraph, a sentence
   or a space, each part remembered in `atproto_sent.part`. A note posted
   as the anahita channel, whose Bluesky account the composer had not asked
   about, went there in four parts, formatted by the server. The user
   decided that night that the writer splits, in the composer, and the
   services hold a connected profile to 300. v1.18.1 takes the split out;
   migration `20261216000006_atproto_sent_parts_dropped` drops `part` and
   forgets the parts written, which stay on Bluesky.
2. **The limit is asked, not kept on the profile.** Keeping it on the
   profile's node would have changed the graph's protocol and every
   service's API reference; keeping it in Valkey would have made a cache
   hold the rule. The user chose to ask atproto-service, as the composer
   does.
3. **Seen on the dev stack** with a stand-in channel, Ceres Station, whose
   Bluesky account was on a `.test` server: a long note, an edit, a
   thread's later note and a video's words refused with 422 on the
   channel; a long note on a profile with no account taken. Not against
   Bluesky itself.
