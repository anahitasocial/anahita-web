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
| 4. Add timeline: details, then posts to gather, optional; Create or Record | ✅ |
| 5. The recorder on a recorded timeline's page | ✅ |
| 6. Docs of both repositories, words in the five languages | ✅ |

Done 2026-12-16 (UTC), in both repositories. As built:

1. **Row 206's table was reshaped, not added to.** It had not been
   released, so `20261216000004_curation_recordings` itself carries the
   window, the days and the run (`run_from`, `run_until`, `next_at`).
2. **`generate` without `days` makes a stopped recording,** and with only
   `every`, as row 206 sent it, records for the server's most days: what
   an outside client sends still works.
3. **The dialog's status line** says what leaving the posts empty does,
   and once something is given, how many posts the window holds so far;
   a recording can begin empty.
4. **The recorder's Record** reads the page again after it gathers, so
   what came in at once is seen.
5. **`CURATION_RECORDING_BACK_DAYS` is 30 unless said.**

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
3. **A start, now or in the past,** no further back than the server allows
   (2026-12-15).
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

1. **Details:** title, description, who can see it, order.
2. **Posts to gather, optional:** hashtags, locations and kinds of post
   (the custom feed form's fields, as now); **Start**, now or in the past;
   **End**, optional; **Days**, 1 to the server's most.
3. **The main button:** **Create** with nothing in step 2; **Record** once
   a term and a start are given, with how many posts the window holds so
   far beside it, and the 100-post limit said before it is pressed.

Phone first, as the composer: one field under another, nothing moving as
one types (AGENTS.md, rule 11).

### The recorder

On a recorded timeline's page, for whoever may change it, in the card's
action row:

1. **One button:** **Record**, with its red dot, while stopped; **Stop**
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
   the past by no more than `CURATION_RECORDING_BACK_DAYS`. Its `every`
   goes from the dialog; the server picks hourly where it may.
3. **Record and Stop:** `POST` and `DELETE /timelines/:id/recording`;
   `GET` says whether it is recording, the run's start and end, and the
   window.
4. **Each gathering** reads the whole window as the maker may see it, and
   puts in what was never in it, as row 206 does now.

## Settings

| Setting | Default | What |
| --- | --- | --- |
| `CURATION_RECORDING_EVERY` | `hourly,daily` | How often a recording may gather, as now |
| `CURATION_RECORDING_DAYS` | 10 | The most days one press of Record runs |
| `CURATION_RECORDING_BACK_DAYS` | 30 | How far back a start may be |

The default for going back is a proposal, to be settled while it is built.

## Still open

1. Whether a recorded timeline tells its followers, once published, of the
   posts it gathers, or only of being published, as now.
