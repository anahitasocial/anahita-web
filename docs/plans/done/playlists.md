# Playlists: a collection's audio and video played in turn (roadmap row 245)

A collection's audio and video posts, played one after the other in the
light box, with a list of what comes next beside them: the familiar way of
watching or listening to a list of videos or recordings. Raised by the user
on 2026-12-24, with screenshots of a video site's playlist as the pattern
to follow for how it is used, not for how it looks. An entertainment
centre: photos and text are not in it.

## What exists

1. **A collection** is an ordered list of up to 100 posts of any kind
   (anahita-services `docs/collections.md`), read whole by its page
   (`containers/collections/useCollectionPosts.js`) and shown as cards in
   the masonry (`Items.jsx`).
2. **The light box** opens any of them and steps through all of its posts,
   photos and text included (`containers/media/Stepper`). On a wide screen
   a video plays in the left pane (`Lightbox/MediaPane.jsx`); the side
   panel on the right (`Lightbox/Details.jsx`) holds the post, its buttons,
   and its replies, locations and Cited by, a tab each. On a mobile it is
   full screen (`Lightbox/Immersive.jsx`): swiped through, pulled down to
   close, the replies in a sheet over the picture.
3. **The shared player** (`components/player/SharedPlayer.jsx`, row 226)
   plays one audio post at a time in the bar at the bottom of the screen,
   from page to page: an audio album's recordings in order or shuffled,
   with the device's media keys and lock screen. An audio post's player in
   the light box's side panel plays through it.
4. **A video** plays in the browser's own controls (`VideoPlayer.jsx`),
   with its full-screen button and its captions (row 231). Nothing happens
   when it ends.

## Decided

Settled with the user on 2026-12-24.

1. **Audio and video only.** The playlist holds a collection's audio and
   video posts, in its order; photos and text are never in it. To go
   through the whole collection, a post is opened and the light box steps
   through every post, as now.
2. **No setting, and no kind of its own.** Nothing on the collection
   changes: no field, no route, nothing sent to other servers. A
   collection that holds audio or video has a playlist.
3. **Play** shows on a collection that holds at least one audio or video
   post that the viewer may see. It opens the light box at the first of
   them, and the playlist begins.
4. **Up next**, a card at the top of the light box's side panel: the
   collection's title and where one is ("3 / 12"), Shuffle, and ✕ to end
   the playlist; under them, the audio and video posts, numbered, each
   with its thumbnail or cover image, its title and its length, the one
   playing marked. It scrolls within its own height, so the replies stay
   just under it, and folds to one line, "Up next" and the next title, to
   give them more room. Any item in it is tapped to play from there.
5. **On a mobile,** the list is open under the video when the playlist
   starts, as on the best-known video sites; ✕ folds it to a line, "Up
   next" and the next title, which opens it again (the user, 2026-12-24).
   Swiping moves through the playlist.
6. **Each moves on by itself:** a video when it ends, an audio post or
   album after its last recording. The arrows, the keyboard and the swipe
   step through the playlist alone while it plays.
7. **Shuffle,** the viewer's choice, each item once; **no loop**. No
   theatre mode: the light box is the larger view, and full screen is the
   video's own button.
8. **Closing the light box** ends the playlist; audio playing then goes on
   in the bar until its post ends, as audio does now.
9. **Nothing is recorded:** no plays counted and nothing kept of what was
   played, here or anywhere.
10. **Lessons are not this.** A lesson, with quizzes, surveys and what
    follows from their answers, is row 68's, a kind of its own, built
    later on this player.

## Items

1. **The queue.** The playlist's posts (`utils/playlist.js`): those that
   play, in the collection's order, shuffled from the one playing on, and
   how long each plays. The light box steps through them as it steps
   through any list; the shared player says when a post has played to its
   end (`whenPostEnds`), an album after its last recording, and a video
   ending in the light box does the same, for the next to begin.
2. **Play and the light box.** Play on a collection that has audio or
   video; the light box opened on the first, stepping through the
   playlist; a video playing on its own and moving on when it ends.
3. **Up next on a wide screen.** The card in the side panel, folded and
   open, with Shuffle, ✕ and the list; the keyboard.
4. **Up next on a mobile.** The list open under the video, folded to a
   line by ✕.
5. **Words and docs.** Every string in the five bases; `docs/architecture.md`;
   anahita-services `docs/collections.md` and `docs/features.md`
   ("Playlists", yes); the videothèque recipe's "Still to come" line;
   FediDB once released.

Each item is checked in headless Chrome at desktop (1280×900) and mobile
(390×844, touch) sizes against the development stack, with a collection
of videos, recordings and an audio album.

## Status

| Item | Done | Notes |
| --- | --- | --- |
| Design | ✅ | The user, 2026-12-24 |
| 1. The queue | ✅ | 2026-12-24 |
| 2. Play and the light box | ✅ | 2026-12-24: Play all, a play button after the light box's at the foot of the card, on a mobile too (the user, after trying a labelled button at the left); a video started by the player itself once loaded, as the attribute alone did not start it |
| 3. Up next on a wide screen | ✅ | 2026-12-24: where one is left to the light box's bar, which says it already; a post with no title or words named by its first recording |
| 4. Up next on a mobile | ✅ | 2026-12-24: in the full-screen light box and in the stacked one, a sound with no picture; first a sheet, then, the same day, the list open under the video until ✕ folds it to a line (the user) |
| 5. Words and docs | ✅ | 2026-12-24: anahita-services `docs/collections.md` (Playing a collection) and `docs/features.md` (Playlists, and Subtitles and captions, missed at row 231, yes); the test posts deleted. At the web release that brings it: the videothèque's "Still to come", anahita.io, and FediDB with captions and the moderation log in one request |
