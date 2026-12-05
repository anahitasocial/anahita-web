# Explore

*Roadmap row 185. Asked for by the user on 2026-11-29: "every instance has
an explore page … so people who are deciding to join or not can explore the
content and people … People are visual, they want to see pictures, profiles,
hashtags and locations." Planned the same day, after looking at Mastodon's
and Bluesky's. See the [roadmap](../roadmap.md) for order.*

## Contents

1. [Why](#why)
2. [Decisions](#decisions)
3. [The tabs](#the-tabs)
4. [The Posts tab](#the-posts-tab)
5. [Who is discoverable](#who-is-discoverable)
6. [Phases](#phases)
7. [Left for later](#left-for-later)
8. [Status](#status)

## Why

A visitor sees the theme's landing page, with buttons to People, Groups,
Hashtags, Locations and Channels, each a list of its own. Nothing puts them
together, and little of it leads with pictures, which is what draws
somebody to join. Mastodon has an Explore page (trending posts, hashtags,
people, news); Bluesky has one (trending topics, suggested accounts,
starter packs, feeds to try, trending videos).

## Decisions

The user's, on 2026-11-29:

1. **A page of its own, `/explore`,** with no search box: search is in the
   app bar on a desktop and behind the bottom bar's search icon on a
   mobile. "Explore" in the left menu, and in ≡ on a mobile; the landing
   page's buttons lead to its tabs.
2. **A tab only when it has something in it:** no empty page is shown to
   somebody deciding whether to join. On a new server Explore may be People
   alone, and fills as the server does.
3. **Only profiles that chose to be discovered,** here and elsewhere; and
   the People page gets the same two tabs, Local and Remote (the user's
   words, over Here and Elsewhere).
4. **Within the product's principles:** posts newest first, never ranked;
   no server-wide "trending posts", as Mastodon has (a server that wants a
   ranked list shares a custom feed, found on the Feeds page);
   nothing from what anybody read, only from what is public; and what a
   visitor may see is `SITE_READ_ACCESS`'s.
5. **Pictures first, phone first:** every card leads with a cover or a
   photo; the tabs scroll sideways on a mobile; lists load more as they
   are scrolled, with no Show more.

## The tabs

In this order, each shown only when its list has one item, asked of the
list itself when the page opens, all at once:

| Tab | What it shows | From |
| --- | --- | --- |
| Posts | Public posts, from here and elsewhere, that others found worth answering, newest first | Built in (see [The Posts tab](#the-posts-tab)) |
| People | Profile cards: cover, photo, name, bio, + Follow; Local, then Remote | `GET /people/?from=local\|remote`, discoverable only |
| Groups | Group cards with covers and follower counts | The Groups list |
| Events | Upcoming public events, soonest first | The Events list |
| Channels | Channel cards | The Channels list |
| Hashtags | Trending hashtags | The trending list |
| Locations | Trending locations | The trending list |

On a mobile, the first tabs that are shown, then the rest under More when
there are more than five.

## The Posts tab

Asked for by the user on 2026-11-30: "a feed of most recent of high
quality posts". Quality is a threshold a post passes, never a ranking: what
is let in is shown newest first, as every feed is by default.

1. **What is in it:** public posts by people who chose to be discovered,
   here and on other servers, in one list, as every feed holds them (the
   user, 2026-11-30, after seeing it with this server's alone): their own
   posts only, no replies and no reposts. A post from elsewhere is
   answered as far as this server knows: by people here, or by replies
   that reached here, much as Mastodon's trending posts are.
2. **The threshold:** at least *N* reactions from other people (likes,
   reposts and replies; not saves, which are private), set by the
   operator, `EXPLORE_POSTS_MIN_REACTIONS`, 1 unless set. 0 lets
   everything in, for a new and small server.
3. **Newest first:** a post passes or does not, and stands where its date
   puts it. Nothing is pushed up for being liked more, and an old post
   that passed stays where it was (product principles 2 and 4).
4. **Built on custom feeds:** two keys a feed's definition gains,
   `min_reactions` and `discoverable_only`, so that the tab is one feed
   built in, and anybody can make one like it for themselves.
5. **For somebody signed in,** posts by profiles they follow are left
   out, as on Explore's other tabs: Explore is what they have not found
   yet (the user, 2026-11-30).
6. **One list, as Home shows a feed** (the user, 2026-11-30): the same
   post cards, with no tabs for kinds of post. On a desktop, the reader's
   own choice for feeds, masonry in columns or one column, made on Home
   and not offered here (the user, 2026-12-01); on a mobile, one column. Several photos in a post are its carousel, as everywhere.
   It loads more as it is scrolled.
7. **Called Posts,** not "Trending" or "Popular", which would say it is
   ranked; with no line under it (taken away by the user, 2026-11-30).

## Who is discoverable

Explore lists only profiles and events filled in, enough to show somebody
deciding whether to join (the user, 2026-11-30): a profile photo, and a bio
or a cover photo, and for a profile here at least 3 followers,
`EXPLORE_PROFILES_MIN_FOLLOWERS`; a profile from another server is asked
for no count, since only its followers here are known; an event needs a
picture and a description, and no followers. The People page keeps
everybody who chose to be discovered.

1. **People here:** their own `discoverable` setting (Settings ›
   Fediverse), which they have already. One who turned it off leaves
   Explore and the People page; today the People page lists everybody.
2. **People from the fediverse:** the `discoverable` their own server
   sends with their profile ("Feature profile and posts in discovery
   algorithms" on Mastodon). activitypub-service keeps it from now on, a
   column filled when a profile is fetched or updated. Profiles cached
   before count as not discoverable until they are fetched again; a
   one-off command may fetch them in the background.
3. **Bluesky:** it has no such flag, so a Bluesky profile is in Remote
   unless its owner asked Bluesky not to show it to people who are not
   signed in, the `!no-unauthenticated` label (the user, 2026-11-30).
4. Each from elsewhere is labelled with its server, `@ana@mastodon.social`,
   so that nobody takes it for somebody here.

## Phases

1. **Explore and People:** the page, its tabs only when not empty, People
   (Local and Remote) with `discoverable` kept for profiles from the
   fediverse, Groups, Events, Channels, Hashtags and Locations from the
   lists there are; the People page's two tabs; the menu entries.
2. **Posts, and an address for every tab:** the Posts tab, built in
   ([The Posts tab](#the-posts-tab)), with its two feed keys and
   `EXPLORE_POSTS_MIN_REACTIONS`. Each tab at an address of its own, People's two too:
   `/explore/people/local` and `/explore/people/remote` (the user,
   2026-11-30; built that day in the web app).
3. **The visitor's home page:** one Explore tile, beside About this
   server, in place of the five buttons (People, Groups, Hashtags,
   Locations, Channels) that led to each list's own page (the user,
   2026-11-30). The rest that was phase 3, the Feeds tab,
   link-preview cards for each tab, pictures on trending hashtags and
   locations, and a Links tab, was left out by the user on 2026-11-30:
   "we already have enough for our explore page."

## Left for later

1. Explore in a visitor's bottom bar (Home, Search, Sign in), as a fourth
   icon: for the user to choose.
2. Recommendations (`/recommendations`) folded into Explore's People, as
   suggestions for somebody signed in.
3. People by topic, as Bluesky has them, once a profile can say what it is
   about.

Left out by the user on 2026-11-30: a public feed chosen by the operator
in Server settings in place of the built-in one, a grid of photos, tabs for
kinds of post, a Feeds tab, link-preview cards for each tab, pictures on
trending hashtags and locations, and a Links tab.

## Status

| Phase | | Notes |
| --- | --- | --- |
| 1. Explore and People | ✅ | 2026-11-29: `/explore` and its tabs only when not empty; `nodes.discoverable` and `GET /people/?from=local\|remote` in the services; Local and Remote on Explore and the People page (named so by the user) |
| 2. Posts, an address for every tab | ✅ | 2026-11-30: `min_reactions`, `discoverable_only` and `exclude.following` in feed definitions, `GET /feeds/explore/items` and `EXPLORE_POSTS_MIN_REACTIONS` in the services; the Posts tab, first, on the web; addresses for every tab |
| 3. The visitor's home page | ✅ | 2026-11-30: one Explore tile and About this server, a half each, then Support, Terms and Privacy (`assets/default/home/index.jsx`); the rest left out the same day |
