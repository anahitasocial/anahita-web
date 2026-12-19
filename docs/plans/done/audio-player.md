# Audio albums, played as albums (roadmap row 226)

An audio album (row 205) shown and played as one: its cover image large
and square, its recordings listed under it, each with its own picture,
and one player at the bottom of the screen that goes on playing while
somebody moves from page to page. And what happens to a file after it is
sent, said as it happens, never a wait that looks the same whether work
is going on or not. Raised by the user on 2026-12-19, with SoundCloud's
and Bandcamp's players as references, after posting an album of seven
MP3s that took over two minutes to be made with only a spinning bar to
show for it.

## What exists

1. **An audio album** is an audio post of up to 20 recordings
   (anahita-services `docs/plans/done/audio-albums.md`): its cover image
   the one chosen in the composer, else the art in its first recording
   that carries any; `audio.recordings` lists each recording's name,
   length, waveform and address.
2. **The player** (`components/AudioPlayer.jsx`) is drawn by each card and
   page: the cover image small and square with the play button over it,
   the waveform beside it, and an album's recordings listed under it,
   tapped to play, in order or shuffled. It stops when its card leaves
   the page.
3. **A recording's own art** is taken out of its file by the worker, then
   dropped when the album is put together: only the album keeps one.
4. **While a file is made,** after it is sent, the card at the head of
   the home feed says "Preparing your audio" over a bar that never fills.
   The worker makes one file at a time, and for every recording of an
   album makes Bluesky's video and a listening card, which only the
   first's are used.

## Decided

Settled with the user on 2026-12-19.

1. **The album's cover image** is wide (1.91 : 1, as an article's cover;
   the user, 2026-12-19, after seeing it square) and full width across
   the top of its card and its page, with no play button on it, the
   player's being right under it; under it, how many recordings and how long, then the
   list. The same on a mobile and a desktop. "Cover image", never
   "header".
2. **With no cover chosen,** the cover image is the art of its first
   recording that carries any; with none at all, the album has no cover
   image, and its author's profile photo is shown small, as now.
3. **Each recording's own art,** from its file, is shown beside its name
   in the list, and behind the play button while it plays. Kept by the
   services with the recording, served as `cover-N.jpg` under the post,
   and answered as `recordings[].cover`.
4. **One player for the whole app,** at the bottom of the screen, which
   goes on playing from page to page while the site is open in that tab.
   Calm: the recording's picture, its name and its profile, previous,
   play and next, the progress with its times, shuffle for an album, and
   ✕ to stop and close it. Its name opens the post. No volume (devices
   have their own), no repeat, no like and no queue. On a mobile it sits
   above the bottom navigation, clear of the + button. Cards and pages
   play through it: the one playing is marked wherever it is shown.
5. **A sound alone** plays through the same bar; its card keeps its
   layout.
6. **What happens after a file is sent** is said as it happens:
   1. **Waiting its turn,** while no worker has it yet.
   2. **A percent** while one does, from ffmpeg's own report, kept on the
      upload every few seconds, on a bar that fills.
   3. **An album's count:** "Preparing · 3 of 7 recordings", its bar
      filling as each is made.
   4. **Taking longer than usual,** when nothing has moved for a few
      minutes, in place of a bar that goes on as if all were well.
7. **An album is made faster:** Bluesky's video and the listening card
   are made for its first recording alone.

## Phases

1. **The services:** each recording's art kept and served
   (`recordings[].cover`, `cover-N.jpg`); the worker's percent on the
   upload (`progress`), and Bluesky's video and the card for an album's
   first recording alone. About 1 session.
2. **The progress, in the web app:** waiting, the percent, an album's
   count, and taking longer than usual, on the card at the head of the
   home feed and round the + button. About ½.
3. **The album's cover image and its list,** each recording with its
   art. About ½.
4. **The player at the bottom:** one player for the app, the bar, cards
   and pages playing through it, at desktop and mobile sizes. About 1½.

## Status

| Phase | | Notes |
| --- | --- | --- |
| 1. The services | ✅ | 2026-12-19, services d2f9dbbb: each recording's art as `recordings[].cover` (`cover-N.jpg`), `progress` from ffmpeg's report with `waiting` and `stalled`, Bluesky's video and the card for an album's first recording alone: three 8-minute recordings made in about 43 seconds |
| 2. The progress | ✅ | 2026-12-19: the card at the head of the home feed, the + button's ring, the earlier uploads' list (an album one row) and a reply's video, each on a bar that fills; tried on the development stack at both sizes |
| 3. The cover image and the list | ✅ | 2026-12-19: the cover image wide (made so the same day, at the user's word, after square) and full width above the player, no button of its own (the player's is under it, not said twice); "3 recordings · 24:00"; each recording's picture in the list and behind the play button while it plays. Tried on the development stack at both sizes |
| 4. The player at the bottom | ✅ | 2026-12-19: one player for the app round the routes, the bar at desktop and mobile sizes, cards and pages playing through it, the device's own buttons; the logo leads home within the app. Tried on the development stack: played from an album's page, went on playing to Home, Next from the bar, the card in the feed marking it, ✕ closing it |

Planned and done 2026-12-19.
