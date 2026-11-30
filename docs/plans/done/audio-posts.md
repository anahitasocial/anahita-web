# Audio posts, presented

*Roadmap row 184. Asked for by the user on 2026-11-29, after a recorded
audio post went to Mastodon as a file of no known kind and to Bluesky as a
card with no picture; planned and done the same day. See the
[roadmap](../roadmap.md) for order.*

## Contents

1. [Why](#why)
2. [Decisions](#decisions)
3. [Phase 0: the sound plays on Mastodon](#phase-0-the-sound-plays-on-mastodon)
4. [Phase 1: the player](#phase-1-the-player)
5. [Phase 2: the cover](#phase-2-the-cover)
6. [Phase 3: the listening card](#phase-3-the-listening-card)
7. [Status](#status)

## Why

An audio post (roadmap row 137) is drawn with the browser's own player, a
grey bar that looks different in every browser and invites nobody to
press it. A clip recorded in the composer has no cover, since only a file
that carries a picture has one. Elsewhere it fares worse: Mastodon showed
the post with an attachment it could not read (`type: unknown`), and
Bluesky a link card with no picture, the post's words as its title and its
description both.

## Decisions

The user's, on 2026-11-29:

1. **As SoundCloud does:** a cover the author may upload, and without one
   **the author's profile photo**, so that no audio post is blank.
2. **Our own player,** with Material UI, in place of the browser's: one
   that is the first thing on the card and asks to be played.
3. Where the sound cannot go (Bluesky), **a card that leads back** to the
   post on the site, and asks to be listened to there.
4. Phone first, as the composer was (row 112).

## Phase 0: the sound plays on Mastodon

The worker wrote the M4A with ffmpeg's `mp4` muxer, which labels the file
`ftyp isom`, a video's label. Mastodon reads what a file is from its first
bytes, took it for a video, found no picture, and kept it as a file of no
known kind. The worker writes it with the `ipod` muxer now, `ftyp M4A `
(anahita-services, `video-service/encode/audio.go`, with a test that runs
in the worker's image). What was posted before keeps its file: the servers
that have it fetched it already. If Mastodon still does not play it, MP3 is
the fallback, as Mastodon turns its own audio into MP3.

## Phase 1: the player

`components/AudioPlayer.jsx`, the one player for the six places an audio
post is drawn (a card, a post's page, the lightbox, a reply, an embed, the
feed):

```
┌──────────────────────────────────────┐
│ ┌────────┐  Title of the recording   │
│ │ cover  │  ▁▃▅▇▅▃▂▅▇▆▄▂▁▃▅▆▅▃▁▂▃▅  │
│ │   ▶    │  0:04               −0:09 │
│ └────────┘                           │
└──────────────────────────────────────┘
```

1. **The cover,** square, with a round ▶ in the theme's colour over it,
   the size of a thumb; ❚❚ while it plays.
2. **The waveform** is the progress bar: what has played in the theme's
   colour, the rest in grey; tapped or dragged to go to a place, and moved
   with the arrow keys (a `Slider`'s role and keys, for screen readers).
3. **Time played and time left,** small, under it.
4. **Speed** (1×, 1.5×, 2×) in the post's ⋮ menu, not on the card.
5. One sound at a time: starting one stops another.
6. Nothing jumps: the card keeps its height before the sound and its
   picture arrive.

The waveform is measured once, by the worker, when the sound is made: 100
bars, each the loudest of its part, 0 to 255, kept in the post's meta beside
the sound and sent as `audio.peaks`. What was posted before has no peaks,
and shows even bars.

**Moving waves while it plays,** asked about by the user on 2026-11-29: the
waveform fills with the theme's colour as it plays, which costs nothing. A
live picture of the sound (the Web Audio API's `AnalyserNode`) would need
the storage to answer the browser's CORS for every sound, or the sound goes
silent where it does not, and is left out. wavesurfer.js, suggested the
same day, draws what this draws; its recording plugin, live waves while a
sound is recorded in the composer, may be worth a row of its own.

## Phase 2: the cover

1. **Add cover, Change cover and Remove cover** in an audio post's ⋮
   menu, for whoever may edit it. A picture of any shape is taken and
   shown square, centred. It is kept by identity-image-service as any
   post's cover is (`/covers/:id/`), and video-service sends it as
   `cover_urls`.
2. Without one: the picture the file carried, then **the author's profile
   photo.**
3. **Not in the composer, for now** (2026-11-29): a sound is sent from the
   composer as an upload that becomes a post a moment later, after the
   composer has closed, and in a thread after the notes before it; a
   cover chosen there would be lost if the page were left before the post
   was made. The menu has it as soon as the post is there.

## Phase 3: the listening card

One picture, 1200 × 630, made when the post is made or its cover changes:
the cover or profile photo, square, on flat dark grey (#2E2E2E), a round
▶ over it, and how long it plays in large type. The user chose this, B,
over the cover blurred behind it, A, on 2026-11-29. No title on it, and no
site name: a title may be in any script, which would need many fonts, and
the site's domain is not told to video-service; Bluesky's card says both.

The worker draws it, with ffmpeg and DejaVu Sans, before the post is made,
so that it is there when the post goes to Bluesky. It is named by the
picture it was drawn from (`videos.CardKey` in anahita-libs), so a new
cover gives a new card, which video-service's API draws the first time it
is asked for (`/videos/:id/files/card.jpg`); the file sweep keeps a live
post's cards. A cover added after the post went to Bluesky reaches Bluesky
only if the post is sent again, as row 180's article covers.

1. **Bluesky:** the link card's picture, with "Listen on banu.io · 0:13"
   (the site's domain) as the card's title and the post's own title under
   it, so that the post's words are not there twice.
2. **Mastodon and the fediverse:** the sound's own picture (`icon` on the
   `Audio`), so that its player shows it.
3. **A link anywhere else** (search engines, messages): the post's
   `og:image`, from web-shell.

## Status

| Phase | | Notes |
| --- | --- | --- |
| 0. The sound plays on Mastodon | ✅ | 2026-11-29: `ipod` muxer, tested in the worker's image; to be tried on banu.io with a new recording |
| 1. The player | ✅ | 2026-11-29: `components/AudioPlayer.jsx` and `utils/audioPlayer.js`; peaks measured by the worker (`encode.Peaks`), sent as `audio.peaks`; speed in the ⋮ menu. No one-off command for older sounds: few are posted, and they draw even bars |
| 2. The cover | ✅ | 2026-11-29: Add, Change and Remove cover in the ⋮ menu (`controls/medium/AudioCover.jsx`); identity-image-service keeps it; video-service signs `cover_urls`; the player falls back to the profile photo. Not in the composer: see the phase |
| 3. The listening card | ✅ | 2026-11-29: `encode.Card` and `video-service/cards`, drawn by the worker and by the API when missing; Bluesky, the fediverse and web-shell send it; the sweeper keeps a live post's cards. Tried on dev: drawn from a cover and with no picture; Bluesky and Mastodon not tried from dev |

After the row, on 2026-11-29, from the user trying it on banu.io: a cover
can be chosen in the composer and goes with the upload (so Bluesky and
the fediverse have it at once); the fediverse is sent the square picture,
not the wide card, which Mastodon cut to its grey middle; every sound is
brought to an even loudness (-16 LUFS); and the speed moved from the
post's menu to a cog on the player.
