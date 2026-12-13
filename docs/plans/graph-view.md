# The server's graph, live (roadmap row 214)

*Planned 2026-12-12. See the [roadmap](roadmap.md) for order and
dependencies.*

## Status

| Item | Done |
| --- | --- |
| 1. The services: one read-only endpoint for the graph and its changes | ⬜ |
| 2. The web app: a Graph tab in Administration, drawn live | ⬜ |
| 3. Charts beside it: profiles and follows by kind, and recent months | ⬜ |
| 4. Docs in both repositories | ⬜ |

## Context

Asked for by the user on 2026-12-12: a visualiser of the data on an
Anahita server, charts, numbers and the nodes and edges themselves, to
show how Anahita holds what it holds: everything is a node or an edge.
From live data, not made-up data, and for administrators and super
administrators alone.

Whoever runs a server holds its database already, so a view for the
server's own administrators gives nobody access they did not have. It
only makes what is there easier to see, so what it shows is held to the
product's principles: nobody is tracked (principle 3), and nothing that
is somebody's own is shown at all.

Row 171, a server in numbers, is apart: totals by the month, which a
server may show to the public. This row is the graph itself, for its
administrators.

## Decisions

1. **Administrators and super administrators only** (the user,
   2026-12-12): a tab in Administration, `/admin/graph`, with the same
   rule as the tabs there (`utils.node.isAdmin`), and the endpoint
   refuses everybody else. No setting to turn it on: it is a page of
   Administration like the others.
2. **Profiles and follows only** (the user, 2026-12-12): the nodes are
   the public profiles, people, groups, events and channels, here and on
   other servers, and the edges are the follows among them. No posts,
   likes, citations or tags; never blocks, mutes or reports, nor what is
   private, direct messages, word filters, sessions or anything of an
   account.
3. **Dots and lines.** A node is a dot coloured by its kind (person,
   group, event or channel, and whether it is from another server); an
   edge is a line, a follow. No names, pictures, handles, words or dates.
   Selecting a node shows its kind and how many it follows and is
   followed by, and nothing that leads to whose
   it is: the endpoint sends kinds and numbers, never ids that could be
   looked up elsewhere (each answer numbers its nodes afresh).
4. **Live, with no history.** The page shows the graph as it is, and what
   arrives while it is open comes in as it arrives, a new dot or line
   that glows for a moment. Nothing is kept of who did what when; the
   page asks for what is new since its last answer, every 10 seconds
   while it is in view.
5. **The newest part of a big graph.** banu.io holds about 30,000 nodes;
   most of them posts, and a browser draws a few thousand well. The page
   draws the 2,000 profiles most lately followed or following and the
   follows among them, with a select for 500, 2,000 or 5,000,
   and the charts count all of them.
6. **Charts:** how many profiles of each kind (a bar each), how many
   from this server and from others, how many follows, and new profiles
   and follows by the month for the last twelve. Months, not days, as row 171 counts.
7. **The social graph is the point** (the user, 2026-12-12): profiles,
   from here and elsewhere, and the follows among them, drawn whole. Dots and lines only, nothing
   more about them. A capture of it, banu.io's included, may be posted:
   that is what it is for.

## Design

### The services

`GET /admin/graph` (`limit`, 500 to 5,000) and
`GET /admin/graph/since` (`cursor`), for administrators and super
administrators. Which service answers is settled when building: the graph
is reached by gRPC, so it is a thin handler where the other
administration reads are, and one new call on the graph service
(`graph-grpc-service`), read only.

The answer:

```json
{
  "nodes": [{ "n": 1, "kind": "person", "remote": false }],
  "edges": [{ "a": 1, "b": 2 }],
  "totals": { "profiles": { "person": 350, "group": 10 }, "follows": 1270 },
  "months": [{ "month": "2026-11", "profiles": 40, "follows": 120 }],
  "cursor": "…"
}
```

1. `n` is a number for this answer alone, not the node's id. `since`
   numbers new nodes on from the last answer, through the cursor, which
   is opaque and expires with the page.
2. Kinds are the short names of the types
   (`node.actor.person-service.person.v1` is `person`), from one table in the service; a type not in it is `other`.
3. The public rule is the one every list uses for a visitor: what
   somebody signed out may see is what is drawn.
4. Totals are rounded to the nearest ten, as row 171 rounds them.

### The web app

1. A Graph tab in Administration (`containers/admin/tabs.js`), last.
2. The graph drawn by Sigma.js with graphology (MIT, drawn with WebGL,
   thousands of nodes at ease), laid out by ForceAtlas2 in a web worker
   so the page stays responsive. Its own chunk, loaded when the tab
   opens.
3. The charts by MUI X Charts (the free, MIT part), which follow the
   theme: check its docs through the MUI MCP server before building.
4. A legend of kinds, the counts, and the 500/2,000/5,000 select above
   the graph; the charts under it. Full width on a desktop; on a mobile
   the graph fills the width at a square, the charts under it, one
   column.
5. Colours from the theme's palette for each kind, legible in light and
   dark modes; a glow for what is new, quiet, gone in two seconds, and
   none at all when somebody asked for reduced motion.

## Documentation

1. anahita-web `docs/architecture.md`: the Graph tab.
2. anahita-services `docs/api/` (generated), and a section in
   `docs/operating.md` or the administration page on what the graph shows
   and leaves out.
3. `CHANGELOG.md` in both.
