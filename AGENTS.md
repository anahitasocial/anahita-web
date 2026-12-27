# Working on anahita-web

Anahita's web app: React with Material UI, talking to the Go services in
anahita-services. This file is for anybody changing the code, a person or
an agent. It holds only what the code cannot tell you; everything else is in
the docs.

1. Website: <https://www.anahita.io>
2. Founder & Core Architect: Rastin Mehr
3. Maintained and developed by rmd Studio, <https://www.rmdstudio.com>
4. Commercial inquiries: <https://www.rmdstudio.com/contact>

## Where to begin

| To learn | Read |
| --- | --- |
| What there is, page by page | [`docs/README.md`](docs/README.md) |
| How the app is built | [`docs/architecture.md`](docs/architecture.md) |
| Running it against the services | [`docs/getting-started.md`](docs/getting-started.md) |
| What is planned, and in what order | [`docs/plans/roadmap.md`](docs/plans/roadmap.md) |
| The services, the API and its reference | anahita-services: `docs/README.md` and `docs/api/` |

Roadmap rows are referred to by number. Read the row and its plan before
starting one, and keep the plan's status up to date as work lands.

## Material UI

The app is on `@mui/material` v9 throughout; nothing imports the old
`@material-ui/*` packages. This repository configures the MUI MCP server
(`mui-mcp`, in `.mcp.json`). For any question or change involving Material
UI:

1. Call `useMuiDocs` for the documentation of the relevant MUI package.
2. Call `fetchDocs` for further pages, using only addresses the previous
   calls returned.
3. Repeat until everything relevant is gathered, then answer from what was
   fetched, not from memory.

## The interface

The tone, for everything people see: calm and restrained, as if Jony Ive
had designed it. Fewer things on the screen, each where it is expected;
quiet type, small inside cards; one clear main action, short labels, and
the explanation in plain words beside them. Nothing shouts, wraps, overlaps
or repeats. When in doubt, take something away. The rules below are this
tone made specific; where they are silent, follow it.

1. A button's label is short, three words at most, and never wraps:
   "Close", not "Record what was done". What a choice means goes in a line of
   text beside the buttons, not in the label. Backing out is always "Cancel".
2. A card's action row (`CardActions`) holds one or two buttons, full
   width, side by side: the one that backs out (Cancel, Dismiss, Decline)
   first, then the main action, the only contained one. Alone, a button is
   full width too: easy to reach with a thumb, and in the same place on
   every card as one scrolls (2026-11-08). A third action goes in
   a menu; the Bluesky card is the exception, with Disconnect, Import
   followers and Import following in its row, Disconnect on a line of its
   own on a mobile (2026-12-12). The row keeps MUI's own 8 pixels, but 16 under it on a mobile,
   where cards meet at a line and the buttons must read as their own
   card's (`MuiCardActions`; 2026-11-21). In a dialog, a pair is
   full width and side by side as in a card, and a button alone is its own
   size, at the right; the dialog's padding is in the theme
   (`MuiDialogActions`). Lists keep their own buttons (Unblock, Manage).
3. Calm, not busy: one flat list, never indented lists under headings inside
   it. A choice with many options under it opens a select right under the
   choice (`ReportDialog.jsx`, "Which rule").
4. A list of more than three items is numbered, so that one can be pointed
   to ("rule 4"); three or fewer are not (`utils/lists.js`).
5. Nothing overlaps, and nothing is said twice. A status chip sits beside a
   title that wraps (`minWidth: 0` on the text), and a title made from a
   post's opening is not followed by the same text. A list item's
   `secondaryAction` is in the row's flow, by the theme (`MuiListItem`):
   no padding kept for it by hand.
6. Type stays small inside cards: `subtitle1` for a card's title, `body2` for
   what explains it; `h6` only for a section's heading.
   A card's subheader is one short line that does not wrap on a mobile
   (390 pixels wide), in every base: measure it there. What takes longer
   to say goes in a dialog opened by an (i) beside the title
   (`TitleWithInfo.jsx`; 2026-12-19).
7. Spacing (margins, paddings, gaps) in whole 8-pixel steps.
8. Menu items carry an icon before their label (`MenuItemLabel.jsx`).
   Delete is always a menu's last item, in red (`danger`; 2026-12-13).
9. Infinite scroll, not "Show more", inside dialogs too
   (`react-infinite-scroll-component` with `scrollableTarget`).
10. A new reply is one line that sends on Enter, on a touch screen too, with
    no send button beside it, only the way to the whole form, a step away in
    a dialog (`ReplyBox.jsx`); Shift and Enter make a new line there, and in
    the whole form Enter does (2026-11-07).
11. Nothing jumps: a form or dialog keeps its height as somebody types.
    Reserve the error line (`helperText={error || ' '}`), or put what appears
    where it moves nothing.
12. Facts about a profile go in its About card, not in a wide banner.
13. A card's main action goes in its action area at the bottom:
    `CardActions`, after `CardContent`, never inside it. Keep a list
    card's action row short: Download is in a post's menu, wherever it
    is (2026-12-08). Share is always the last action. A list
    that can grow long is the exception: adding to it is a + in the
    card's header (`CardHeader`'s `action`), its words in the tooltip and
    the accessible name, so it is there without scrolling to the end (the
    user, 2026-12-05; Invites, Sign-up rules, Refused servers, OAuth
    clients).
14. No Delete inside an edit form when the list or page has one already.
15. A person's settings have a Federated tab for the networks it reaches,
    the fediverse and Bluesky; "Fediverse" is ActivityPub's alone (the
    user, 2026-11-23). A channel's and the server's settings have one too.
16. A round picture sized by hand has its initials at 40% of the
    circle (`utils/avatarSize.js`), so that they keep their room as it
    gets smaller; too small for two letters, it has one (2026-12-26).
17. Every string is in every base, `src/languages/en-CA`, `fr-FR`, `de-DE`,
    `es-419` and `pt-BR`; in a layer (`en-US`, `fr-CA`) only when it differs there. `yarn test` fails on
    a base missing one. The translations are Claude Code's; the docs say so.

## When something does not work

Search the web for it early, as one of the first things to try, not the
last: the error's own words, the software and its versions, the symptom.
Somebody else has often met it already and found why (2026-11-15: MySQL that never started on GitHub's runners was a known
AppArmor bug in containerd, found by one search after six runs spent
narrowing it down). Search with the error and the software's names, never
with anything private: no domains, keys, addresses or people of ours. Then
check what is found against the code and the logs before acting on it.

## Checking a change

Look at every interface change yourself before handing it over: headless
Chrome (puppeteer-core) against the development stack, at desktop
(1280×900) and mobile (390×844, touch) sizes. Look at the screenshots, and
check the API's answer and the rows in MySQL. Say what headless Chrome
cannot tell: Safari, real keyboards, how it feels. Delete what you posted to
try it.

People, groups and places made up for a test, an example, the dev seed or
to try a change are named after characters and places from five shows, as
Faker names them (`faker-ruby/faker`, `tv_shows`): Star Trek, Stargate, Doctor
Who, The Expanse and The IT Crowd, and no others (2026-11-08). She,
he and they among them, and some with no pronouns. Their names and places
only: no logos, insignia or lines quoted from the shows.

## Product principles

The same in anahita-services' AGENTS.md.

1. Fediverse first: ActivityPub and AT Protocol natively; nothing that does
   not federate sensibly. Federation is opt-in for each profile: sharing is
   consented to, never assumed.
2. The default feed is chronological. There is no server-wide "For You"; a
   ranked feed is one a person makes, and is always called a **custom feed**.
3. Nobody is tracked: no profile analytics, share counts or viewer lists.
4. Old and useful counts as much as new: nothing is pushed down only for
   being old, and how fast the past fades is the operator's choice.
5. The breadth (groups, events, articles, custom feeds) is the product, for
   colleges and universities, newsrooms, libraries, research groups and
   non-profits leaving Meta and X.
6. Minimal: built for what people do often, not for every case that could
   arise. A rare need is met by what is there already (a username changed,
   not an account moved within the server), or waits until somebody asks for
   it; when in doubt, leave it out (2026-11-08).
7. The composer is a guided, step-by-step workflow for making content,
   which makes sure nothing incomplete goes to other servers: not a CMS
   where things are made bare and filled in later. Every kind of post is
   made there, and goes out once, complete. Curating is not making:
   collections and timelines are formed outside it, where posts are found,
   with Add to collection. A new one is a draft, seen by its owner alone
   and sent nowhere, until Publish (2026-12-07).

## Wording, in anything people read

1. A group has **followers**, never members ("abonnés" in French). "Member"
   is somebody with an account on the server.
2. **Location**, as Instagram has it, for a place posts are tagged with; "Place"
   only for the ActivityStreams type a post from elsewhere carries.
3. **Profile**, not "actor" or "account". "Actor" is the code's word;
   "account" is for signing in.
4. **Admins** look after a group or a website: in labels and in sentences,
   "Add admins", "its first admin". An event's are its **hosts**.
   **Administrator** and **super administrator** are only the account
   types, the server's own: "Administrators only", "Tell the administrators".
5. **Profile photo** and **cover photo** for a profile's two pictures,
   never "avatar", which is the code's word.
6. **Account type** for registered, administrator or super administrator,
   never "user type", "person type" or "role"; `person_type` is the code's
   word.
7. **+ Follow** (a plus icon, then Follow), with no name after it: no
   "Follow #tag". **+ Follow back** for somebody who follows the viewer
   already.
8. Action labels name no entity: "Delete", "Edit", "View", not "Delete
   reply", unless two actions in one menu would otherwise read the same.
9. Releases are **Embryo** (the main branch) and **Birth** (a tagged
   release), not alpha and beta.
10. **Server** for one Anahita, the word the fediverse and the Atmosphere
    both use (2026-11-30): **this server** for one's own, never
    "this site", for Anahita is an app, not a website; **other servers**,
    or **federated servers**, where both networks are meant, in place of
    "the fediverse and Bluesky". Never "instance", the fediverse's word
    alone. **Fediverse**, **Atmosphere** or **Bluesky** only for what is
    ActivityPub's or AT Protocol's alone. "Site" stays for real websites
    (a channel's), for the browser ("Allow this site to know your
    location", the cookie notice) and in code and settings
    (`SITE_READ_ACCESS`). The computer it runs on is the **machine** or
    the **VM**; Kubernetes' are **nodes**.
11. **The fediverse** or **ActivityPub servers**, never "Mastodon", where
    any server that speaks ActivityPub is meant (2026-12-11): "Post
    on the fediverse", "people on ActivityPub servers across the
    fediverse". Mastodon is named only for what is its own: its CSV, its
    API, how it shows something. Example handles and servers are
    `social.example` and the like, never a real server.

## Naming in code

BREAD, in code and in addresses: **Browse, Read, Edit, Add, Delete**
(2026-11-07). `/feeds/add`, not `/feeds/new`; `edit`, not
`update`; `browse`, not `list`; `deleteItem` in the API client, where
`delete` is a word JavaScript keeps. In the API client, a field of a thing
is `edit` and the field (`editHidden`, not `setHidden`), and adding or
taking away a thing is `add` and `delete` (`addReaction`, `addDismissal`),
as in anahita-services (2026-12-25). What a person does that is
not one of the five keeps its own verb (`follow`, `rsvp`, `approve`).
Labels may say otherwise ("Create"), though BREAD is preferred there too.

**Mobile**, not "phone", in code and the docs (2026-11-07):
`isMobile`, "full screen on a mobile". "Phone" only where phone numbers are
meant, and what goes with them, as text messages (SMS): `SUPPORT_PHONE`,
"a verified phone number". Names that are not ours stay as they are
(`PhoneIcon`, iPhone), and so, for now, does what the app says to people.

## Docs

1. One set of docs, for people and agents alike: descriptive, plain and
   current. The same word for the same thing every time; exact paths,
   settings, endpoints and defaults, in tables where there are several.
2. When a feature, a setting or a page changes, grep the docs of both
   repositories for its name and change every page that says it. Remove "not
   built" the day it is built.
3. A renamed heading breaks the links to it: `yarn test` names them
   (`src/__tests__/docsLinks.test.js`).
4. A phase is not finished until its docs match the code. A finished plan
   moves to `docs/plans/done/` in the same commit, with every link to it
   fixed.
5. A list of more than three items is numbered, in the docs as in the app;
   three or fewer are bullets. `yarn test` names a list that is not
   (`src/__tests__/docsLists.test.js`).
6. Thank those who inspire us. When a design or a feature takes
   inspiration from another person's or project's work, name them and thank
   them in the docs: a line where the feature is described, and in the
   README's "With thanks" (made when first needed). Sincere and specific;
   in the docs, not code comments; and a credit, once given, is never
   removed (2026-12-27).

## Steps, in docs people follow

Some pages are followed one step at a time: getting started, deploying,
upgrading, configuration, each recipe's README, and a release's steps to do
by hand. Many who read them read English as a second language, or through a
translator. Those pages follow these rules, taken from ASD-STE100
(Simplified Technical English) without its dictionary. Nothing else is
written to them; anahita.io keeps the tone above.

1. One instruction in each sentence, in the imperative: "Run `make
   apply`." What it does is a sentence of its own after it.
2. At most 20 words in an instruction, and 25 in a sentence that
   describes; at most six sentences in a paragraph. A command, a path or a
   setting counts as one word.
3. The active voice: "`make backup` copies the database", not "the database
   is copied".
4. One verb, not a phrasal verb: "start", not "spin up"; "remove", not "get
   rid of"; "publish", not "put live".
5. A warning comes before the step it is about, never after it.

## Commits and branches

- One branch per milestone or feature, from an up-to-date `main`
  (`git fetch` first); one commit per item, in each repository.
- A commit message is a short subject line, a blank line, then one line per
  change, each beginning with its kind: `- added:`, `- changed:`,
  `- removed:`, `- fixed:` or `- note:` (what stays the same, what it goes
  with). Only the kinds that apply.
- A change that people using the app, or somebody running it, would
  notice adds its line to `CHANGELOG.md`, under Embryo, in the same commit;
  a docs or plan commit does not need one.
