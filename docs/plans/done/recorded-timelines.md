# Recorded timelines

*Roadmap row 220, planned 2026-12-15 by the user, done 2026-12-16. It reshapes the
auto-generated timelines of row 203 and their recording, row 206 (the
services' [plan](https://github.com/anahitasocial/anahita-services/blob/main/docs/plans/done/generated-timelines.md)).
See the [roadmap](../roadmap.md) for order and dependencies.*

## Status

| Item | Done |
| --- | --- |
| 1. One window for a recorded timeline: a start, an optional end | ✅ |
| 2. Record and Stop, each Record running for the timeline's days | ✅ |
| 3. How far back a start may be, a setting | ✅ |
| 4. + for an empty timeline; Record timeline in three steps, Record or Capture | ✅ |
| 4b. Publish when done; a clock and Stop on the list | ✅ |
| 5. The recorder on a recorded timeline's page | ✅ |
| 6. Docs of both repositories, words in the five languages | ✅ |
| 7. Posts by: the people who wrote the posts, You offered first | ✅ |
| 8. Record on a timeline that is there, from its ⋮; Change what it gathers | ✅ |
| 9. Switches for single on and off choices | ✅ |
| 10. Terms gather the profile's own posts, and others' public ones | ✅ |

Done 2026-12-16 (UTC), in both repositories. As built:

1. **Row 206's table was reshaped, not added to.** It had not been
   released, so `20261216000004_curation_recordings` itself carries the
   window, the days and the run (`run_starts_at`, `run_ends_at`, `next_at`;
   `run_from` and `run_until` in the API).
2. **`generate` without `days` makes a stopped recording,** and with only
   `every`, as row 206 sent it, records for the server's most days: what
   an outside client sends still works.
3. **The dialog's status line** says what leaving the posts empty does,
   and once something is given, how many posts the window holds so far;
   a recording can begin empty.
4. **The recorder's Record** reads the page again after it gathers, so
   what came in at once is seen.
5. **No limit on how far back a start may be** (the user, 2026-12-16):
   Record starts now, and Capture, gathered once, reads its window only
   until it finds more than 100 posts. `CURATION_RECORDING_BACK_DAYS`
   was built, then taken out before release.
6. **Posts by** (the user, 2026-12-16, "every time I had a coffee"): a
   custom feed's `filters.authors`, which always narrows, whoever wrote
   the post wherever it was posted, in Record timeline's Posts step and in
   the custom feed form; **You** offered before anything is typed.
7. **Record on a timeline that is there** (the user, 2026-12-16, an
   event's posts gathered as it happens): **Record** in a timeline's ⋮, on
   a draft or a published one, one made by hand too, or **Change what it
   gathers** on a recorded one, starting from what it gathers now
   (`POST /timelines/:id/recording` with `generate`). What is in it stays,
   and what was taken out stays out; **Publish when done** a draft's alone.
8. **Switches** for single on and off choices, as MUI has them for
   settings on a mobile; lists keep their checkboxes (the user,
   2026-12-16).
9. **The profile's own, and what is public** (the user, 2026-12-16):
   terms gather any post on the timeline's own profile, whoever may see
   it, so a private group's or event's timeline holds its own private
   posts; others' only when the post and the profile it is on are both
   public.

## Why

Row 206 made a timeline keep gathering until a future end. It works, but a
start, an end and how often read like a form. People think "record this for
three days" or "everything from last week's conference", and a recorder,
with Record, Stop and its clock, says that at a glance.

Posts also reach a federated server late: a reply fetched when a thread is
opened, a Bluesky post once somebody here follows its author, a server
catching up. A timeline of a past event that keeps looking for a few days
gathers those too.

## Decided by the user

1. **Record replaces Auto-generate.** The dialog has no checkbox; filling in
   the posts to gather is the choice, and the main button then reads
   **Record** (2026-12-15).
2. **Empty is the default.** Left empty, Add timeline makes a timeline
   filled by hand with Add to timeline, as now, its button **Create**
   (2026-12-15).
3. **A start, now or in the past** (2026-12-15); as far back as one likes
   (2026-12-16).
4. **Record and Stop, no Pause.** Nothing is final: Record again after Stop
   runs again, for the number of days set for the timeline (2026-12-15).
5. **What is gathered right away shows at once,** and it keeps recording
   until its days are up (2026-12-15).

## Recommended, and agreed by the user

1. **An optional end,** empty by default. Empty, it records forward from
   the start. In the past, nothing after it is added, and Record keeps
   looking for posts that arrive late within the start and the end. Later
   than now, recording stops there by itself.
2. **One window,** from the start to the end, or, with none, to when it
   last stopped. Record again looks at all of it, gaps included: posts are
   gathered by their topic, not by when a button was pressed, and a late
   arrival is never lost. A post its maker took out never comes back.
3. **Hourly,** with no choice in the dialog; daily where the server allows
   only that (`CURATION_RECORDING_EVERY` stays the administrators' cap).
4. **The recorder only on timelines made with terms.** A timeline made by
   hand looks as it does now; a recorded one can still be filled by hand
   too.
5. **`generate` keeps its name in the API**, released since row 203; only
   what people read changes, "recorded timeline" for "auto-generated
   timeline".

## How it works

### The dialog

Two ways in, from the Timelines tab's header (the user, 2026-12-16): its
**+** asks for the details alone and **Create** makes an empty timeline;
an outlined **REC** button beside it, with a red ring and dot, **Record
timeline**, walks three steps under a
stepper, rather than one long form, which put off whoever makes their
first (the user, 2026-12-15):

1. **Details:** title, description, who can see it, order.
2. **Posts:** hashtags, locations and kinds of post (the custom feed
   form's fields). **Next** once a hashtag or a location is given.
3. **When:** a toggle, its other panel hidden in the same place so that
   nothing moves. **Record**, from now, for 1 to the server's most days,
   with **Publish when done**; or **Capture**, a time that has passed,
   **Start** and **End** (now if empty), counted before it is pressed,
   and gathered once. **Back** returns with everything kept.

While it records, its card in the list shows its clock and **Stop**,
asked of the server once for each page
(`GET /timelines/recordings?ids=`).

Phone first, as the composer: one field under another, nothing moving as
one types (AGENTS.md, rule 11).

### The recorder

On a recorded timeline's page, for whoever may change it, in the card's
action row:

1. **One button:** **Record**, with its record icon, while stopped; **Stop**
   while recording.
2. **Its clock** above it: time passed in this run, or time left; a tap
   flips between them.
3. **Stop** asks nothing: Record is always there to start it again.

The Recording chip of row 206 goes.

### The server

1. **`curation_recordings`** keeps the window (start, end or none), the
   days, whether it is recording, when the run ends, its next gathering and
   the posts it gathered. A row is kept after Stop, so that Record can run
   it again; it goes with the timeline.
2. **`generate`** takes `days` and an optional `end`; the start may be in
   the past, years back. Its `every`
   goes from the dialog; the server picks hourly where it may.
3. **Record and Stop:** `POST` and `DELETE /timelines/:id/recording`;
   `GET` says whether it is recording, the run's start and end, and the
   window.
4. **Each gathering** reads the whole window as the maker may see it,
   keeps the profile's own posts and others' public ones, and puts in what
   was never in it, as row 206 does now.

## Settings

| Setting | Default | What |
| --- | --- | --- |
| `CURATION_RECORDING_EVERY` | `hourly,daily` | How often a recording may gather, as now |
| `CURATION_RECORDING_DAYS` | 10 | The most days one press of Record runs |

## Still open

1. Whether a recorded timeline tells its followers, once published, of the
   posts it gathers, or only of being published, as now.
