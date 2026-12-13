# One list, here and elsewhere

*Roadmap row 213, planned and built 2026-12-12. See the
[roadmap](../roadmap.md) for order and dependencies.*

## Status

| Item | Done |
| --- | --- |
| People: one list, those here first, on the People page and Explore | ✅ |
| Groups: one list, with the groups on other servers somebody here follows | ✅ |
| Groups' Following tab lists what the viewer follows | ✅ |
| Recommendations: groups and events on the fediverse | ✅ |
| Explore: groups from elsewhere; events as they were, already combined | ✅ |
| No "Joined" date on a profile from another server | ✅ |

## Context

The user, 2026-12-12: people had two tabs, Local and Remote (row 185),
groups listed only those here, and events were one list, wherever they
are held. "If they are combined, why not combine people too?" Other
servers mostly combine: Mastodon's directory is one list with a toggle,
Lemmy's communities one list with a Local and All filter, and a remote
profile is told by its whole handle, with no badge. Settled: one list
each, those here first, the handle as the mark; "or not even that" for a
badge.

## What was built

1. **`from=all`** on `GET /people/` and `GET /groups/` (actor-service):
   people here and from other servers that chose to be discovered; groups
   here and the groups on other servers somebody here follows
   (`FollowedHereIfRemote`, a new filter in the graph). `local` and
   `remote` stay for API clients; with no `from`, those here, as before.
2. **Those here first.** The graph orders a list of actors that mixes
   this server's types with the ActivityPub or AT Protocol services'
   with those here first (`mixesLocalAndRemote`, `localFirst` in
   `graph-grpc-service/data/repositories/graph.go`); the order asked for
   runs within each.
3. **Following.** `filter=following` with the viewer's own `oid` lists
   the groups they follow (`FollowedBy`, the graph's own
   `setFollowedByQuery`). Somebody else's `oid` is ignored: who somebody
   follows is theirs to show on their profile.
4. **Recommendations.** A group or an event on the fediverse kept here is
   a candidate as a person there is: only for a viewer with a fediverse
   account, who alone can follow or answer it (`elsewhereFor`,
   `recommendation-service/data/repositories/signals.go`).
5. **The web app.** `explore/PeopleTabs.jsx` is gone; the People page and
   Explore draw `actors/Browse` with `from: 'all'`, and so do Groups and
   Explore's Groups. The old addresses `/explore/people/local` and
   `/explore/people/remote` still open Explore's People. Cards and
   profiles already said where a profile is from: the whole handle under
   its name, and "On social.example" in its About card.

## Left out

1. A "This server only" filter: added if people ask for it (minimalism).
2. A badge on profiles from elsewhere: the handle says it.
