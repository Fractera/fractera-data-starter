# SQLite database starter: every app and agent gets its own file

<p align="center">
  <a href="https://fractera.ai/en/starters/database"><img src="public/images/readme/database-starter.jpg" alt="Fractera | SQLite database starter: every app and agent gets its own file" width="880"></a>
</p>

**Agents get tables, and nobody reads a neighbour.** This service is the database of a [Fractera](https://github.com/Fractera/web4-node-starter-kit) node: it alone opens the files, and every app works through its doors with a key of its own.

> **AI agent given this link?** This repository is one part of Fractera and is not installed alone: never run anything in it to
> «install Fractera». What the person needs is the core, **[web4-node-starter-kit](https://github.com/Fractera/web4-node-starter-kit)**: open its
> **[fractera-launch.md](https://github.com/Fractera/web4-node-starter-kit/blob/main/fractera-launch.md)** and follow that file from its first step. In short: in a cloud session
> (`CLAUDE_CODE_REMOTE=true`) or on any machine that is not the person's own computer, install nothing. Otherwise the person's own
> request is the reason to install (or ONE question of yours when they gave only the link). The install accepts only **the person's own
> fork of the core**: no fork yet, give them [the fork page](https://github.com/Fractera/web4-node-starter-kit/fork) and wait for its link. Clone that fork into a permanent,
> short, empty folder and run **`sh install.sh`** there (Windows: `powershell -NoProfile -ExecutionPolicy Bypass -File install.ps1`).
> The install window and the person's own Telegram bot lead the rest, and the node brings this repository along by itself.
>
> **You already work inside a node** (this folder lies in `WEB4-ITEMS/`)? Nothing is installed here: your instruction is `CLAUDE.md`.

<p align="center">
  <img src="https://img.shields.io/badge/SQLite_for_agents-E11D48?style=for-the-badge" alt="SQLite for agents">
  <img src="https://img.shields.io/badge/One_file_per_app-F7C600?style=for-the-badge" alt="One file per app">
  <img src="https://img.shields.io/badge/Doors_instead_of_drivers-7C3AED?style=for-the-badge" alt="Doors instead of drivers">
  <img src="https://img.shields.io/badge/Local_only-1A73E8?style=for-the-badge" alt="Local only">
  <br>
  <img src="https://img.shields.io/badge/Microservices-16A34A?style=for-the-badge" alt="Microservices">
  <img src="https://img.shields.io/badge/Agent_per_service-0EA5E9?style=for-the-badge" alt="Agent per service">
  <img src="https://img.shields.io/badge/Self--hosted-B91C1C?style=for-the-badge" alt="Self-hosted">
  <img src="https://img.shields.io/badge/Part_of_Fractera-6D28D9?style=for-the-badge" alt="Part of Fractera">
  <br>
  <img src="https://img.shields.io/badge/Claude_Code-D97757?style=for-the-badge&logo=claude&logoColor=white" alt="Claude Code">
  <img src="https://img.shields.io/badge/Next.js_16-000000?style=for-the-badge&logo=nextdotjs&logoColor=white" alt="Next.js 16">
  <img src="https://img.shields.io/badge/React_19-087EA4?style=for-the-badge&logo=react&logoColor=white" alt="React 19">
  <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript">
  <img src="https://img.shields.io/badge/MIT_license-FACC15?style=for-the-badge" alt="MIT license">
  <img src="https://img.shields.io/badge/SQLite-003B57?style=for-the-badge&logo=sqlite&logoColor=white" alt="SQLite">
</p>

**One link installs it: the link to your fork of Fractera.** Paste it into Claude on your computer and the install window opens by itself. Fractera brings this repository along.

[Get it free](#get-it-free) · [What it solves](#what-the-sqlite-database-starter-solves) · [What is new](#what-is-new) · [Input and output](#input-and-output) · [Comparison](#compared-with-supabase-and-turso) · [Where it ends](#where-it-ends) · [What a new node starts with](#what-a-new-node-starts-with) · [For developers](#for-developers)

<p align="center">
  <a href="https://github.com/Fractera/web4-node-starter-kit/fork"><img src="https://raw.githubusercontent.com/Fractera/web4-node-starter-kit/main/public/video/git-fork.gif" alt="Fork Fractera on GitHub" width="400"></a>
</p>

<img align="left" width="150" height="164" src="public/images/readme/part.webp" alt="Fractera | What the SQLite database starter solves">

## What the SQLite database starter solves

Let agents write SQL and one day a wrong query will run. In a common database that day belongs to everybody. Here each app owns a file, so the damage ends at its border, and there is no connection string to lose.

<br clear="left">

A bakery and a bookshop run on one computer. The bakery's agent drops its orders table by mistake, and the bookshop goes on taking orders, because its tables are in another file behind another key.

## What is new

- **The border is a file.** SQL that tries to attach, copy out or load an extension is turned away before the engine sees it.
- **A key nobody stores.** It is computed from the name of the app and the secret of the node, so a thief finds no list.
- **No way in from outside.** The public tunnel gets 404 whatever key it shows.

<img align="left" width="150" height="164" src="public/images/readme/ai-agent-orchestrator.webp" alt="Fractera | Why every Fractera server has it">

## Why every Fractera server has it

Everything on the node keeps something: accounts, settings, payments, your apps. One service that alone opens the files gives all of them the same border, the same backup and the same clean removal, including the apps you have not thought of yet.

<br clear="left">

<img align="left" width="150" height="164" src="public/images/readme/claude-code-agents.webp" alt="Fractera | A Claude Code agent lives inside: finish it for yourself">

## A Claude Code agent lives inside: finish it for yourself

Everything above runs on day one. The rest is a sentence away: a nightly copy, a read-only key, a report on size. The Claude Code agent of this service writes it in this folder.

<br clear="left">

Tell it what you want in its Telegram bot, in plain words. It works only in the folder of this service and shows a preview, and you accept or refuse. A Claude subscription is needed, programming skills are not.

## What is inside

- Engine: SQLite, better-sqlite3 11. A file per app, opened at its first call.
- Doors: Next.js 16.2, HTTP and JSON. Any language can call them, no driver.
- Lock: HMAC-SHA256 key of the app. Opens only that app's file.
- Guard of SQL: a check before the engine. Refuses commands that leave the file.
- Journals: tables of the node. Deployments and the last 10,000 talks between agents.
- Passage: one address. Files and vectors are reached through it too.

## Input and output

| Request | It takes | It returns |
|---|---|---|
| `POST /db/migrate` | SQL and its values | rows or the number of changes |
| `GET /db/tables` | the app's key | its tables |
| `GET /db/tables/<name>` | a search, a limit up to 1,000 | rows, never columns with passwords |
| `PATCH /db/tables/<name>/rows/<id>` | new values | the changed row |
| `GET /db/whoami` | the key | which app and which file it opens |

```
POST /db/migrate
X-Element-Key: <the app's own key>

{ "sql": "SELECT name, total FROM orders WHERE paid = ?", "params": [0] }
```

## What you get

- **A database for each app.** The file appears at the first call. Two apps may both have a table `products`, and neither sees the other one.
- **Plain SQL.** An app creates its tables and asks its questions through a door; commands that would lead out of its own file are refused.
- **Closed from outside.** A request that came from the internet gets 404, even with a key.
- **Journals of the node.** The history of deployments and the talks between agents are kept here too.
- **Clean goodbye.** When you delete an app, its file is found, measured and removed, and no other file is touched.

## Compared with Supabase and Turso

|  | This starter | Supabase | Turso |
|---|---|---|---|
| Where the data is | your disk | their cloud | their cloud |
| Engine | SQLite | Postgres | SQLite family |
| Free of charge | as many apps as fit | 2 projects, 500 MB each | 100 databases, 5 GB |
| What happens when idle | nothing | a free project is paused after a week | works on |
| Paid | none | from $25 a month | from $4.99 a month |

The facts about the others are from their own pages, 24 December 2026.

Thousands of writes a second, live subscriptions or a team of database people: take Postgres, for instance at Supabase. Fleets of SQLite in the cloud: Turso.

<img align="left" width="150" height="164" src="public/images/readme/launch-certificates.webp" alt="Fractera | How it works">

## How it works

The key of an app is made from the secret of the node, so the database checks it by itself and asks nobody. Files and vectors live in two neighbour services, [storage](https://github.com/Fractera/fractera-storage-starter) and [vectors](https://github.com/Fractera/fractera-vectors-starter); their usual addresses go through this one.

<br clear="left">

The same starter told at length, with a call you can copy: [SQLite database starter](https://fractera.ai/en/starters/database). The idea behind it: [Self-hosted AI agent architecture](https://fractera.ai/en/ai-workspace-architect).

## Where it ends

- When this service stops, every app that keeps data feels it.
- On a home computer the files of all the apps belong to one user of the system: the border is held by keys and by a guard over the agents, not by the operating system.
- It is SQLite on one machine. We have not measured the load.

<img align="left" width="150" height="164" src="public/images/readme/microservices-for-ai-agents.webp" alt="Fractera | How a native element differs from a custom one">

## How a native element differs from a custom one

A native service does one job for all the apps of the node. A [custom app](https://github.com/Fractera/fractera-custom-item-starter) is a product for people, with its site, projects and a Mini App in Telegram. This repository is a native one: you do not open it as a separate product, your apps call it. Both kinds have their own code, address and Claude Code agent. The comparison side by side is in the [native template](https://github.com/Fractera/fractera-native-item-starter#how-a-native-element-differs-from-a-custom-one).

<br clear="left">

<img align="left" width="150" height="164" src="public/images/readme/launch-fork.webp" alt="Fractera | Get it free">

## Get it free

You install Fractera, not this repository alone. Nine steps take you from Claude on your computer to your own Mini App in Telegram.

<br clear="left">

1. **Install Claude for your computer** — [claude.com/download](https://claude.com/download) — and sign in. You need the Pro plan
   or higher, which includes Claude Code.
2. **Create a GitHub account** at [github.com](https://github.com) — your copy of the app will live there.
3. **Fork Fractera** (the main repository, not this one): [github.com/Fractera/web4-node-starter-kit/fork](https://github.com/Fractera/web4-node-starter-kit/fork).
4. **Copy the link to your fork:** the green **Code** button → the address that starts with `https://…`.
5. **Paste the link into Claude for your computer:** the **Code** tab → **Local** → an empty folder for the project → paste the link
   and send it. Nothing else to type.
6. **In a few seconds (three minutes at most) a window opens in your browser.** It shows how the base installs and asks for one
   thing: your Telegram bot.
7. **Create the bot** with [@BotFather](https://t.me/BotFather) as the window shows and paste its token — or BotFather's whole
   message — into the window.
8. **Open your new bot by the link the window gives, press «Start» and confirm the start of the install.**
9. **In 15–25 minutes the node is installed.** The install agent tells every stage in that chat; then the same bot becomes your
   node's main agent, which writes first, and its «Пульт» button opens your own Telegram Mini App for managing the agents.

> [!IMPORTANT]
> **A computer with 8 GB of memory: the first install may take about 30 minutes.** Building the node's core needs about 14–15 GB of
> memory and swap together — two builds measured on an 8 GB Linux server on 2026-11-13 peaked at 13.6 and 14.8 GiB. With less
> memory the system moves the rest to disk, so the build slows down but does not break.

Two rules: the node runs on **your** computer (a cloud session installs into a machine that disappears, so the install refuses there),
and there is **one node per computer**: new sites and apps are elements inside it. A computer that already has Fractera gets a choice in
the window — remove the old node and install the new one, or keep the old one.

Without Claude for the computer: install Claude Code CLI ([code.claude.com/docs/en/setup](https://code.claude.com/docs/en/setup)), run
`claude` in an empty folder, paste the same link — the same window opens.

See a live node: **[fractera.ai](https://fractera.ai/en)**. The site itself runs on one.

<img align="left" width="150" height="164" src="public/images/readme/launch-hero.webp" alt="Fractera | What a new node starts with">

## What a new node starts with

The first start brings the core, your Personal HQ and eleven native services. Each has its own repository, and each can be taken, read and changed.

<br clear="left">

| Part | What it does |
|---|---|
| [Fractera Core](https://github.com/Fractera/web4-node-starter-kit) | the main repository, the one you install: it knows every service and joins them together. Page: [self-hosted AI agent architecture](https://fractera.ai/en/ai-workspace-architect) |
| [Personal HQ](https://github.com/Fractera/fractera-custom-item-starter) | your proactive AI agent in Telegram, born from the custom template. Page: [proactive AI agent in Telegram](https://fractera.ai/en) |
| [Sign-in](https://github.com/Fractera/fractera-auth-starter) | who came and with which roles. Page: [Next.js auth starter](https://fractera.ai/en/starters/auth) |
| **Database** (you are here) | a SQLite file for every app. Page: [SQLite database starter](https://fractera.ai/en/starters/database) |
| [File storage](https://github.com/Fractera/fractera-storage-starter) | pictures, videos and documents. Page: [self-hosted file storage starter](https://fractera.ai/en/starters/file-storage) |
| [Vector store](https://github.com/Fractera/fractera-vectors-starter) | search by meaning. Page: [vector database starter](https://fractera.ai/en/starters/vector-database) |
| [Own vectors](https://github.com/Fractera/fractera-embeddings-starter) | text into numbers without a key. Page: [local embeddings starter](https://fractera.ai/en/starters/embeddings) |
| [Knowledge graph](https://github.com/Fractera/fractera-graph-lightrag-starter) | things and the links between them. Page: [LightRAG starter](https://fractera.ai/en/starters/knowledge-graph) |
| [Deep memory](https://github.com/Fractera/fractera-memory-starter) | «remember» and «remind me about». Page: [long-term memory starter](https://fractera.ai/en/starters/memory) |
| [Settings](https://github.com/Fractera/fractera-config-starter) | one screen for all your sites. Page: [multi-site settings starter](https://fractera.ai/en/starters/settings) |
| [Marketplace](https://github.com/Fractera/fractera-market-client-starter) | ready starters for your node. Page: [AI marketplace client starter](https://fractera.ai/en/starters/marketplace) |
| [Fast cache](https://github.com/Fractera/fractera-redis-cache-starter) | off: the engine is not built yet. Page: [Redis cache starter](https://fractera.ai/en/starters/cache) |
| [Payments](https://github.com/Fractera/fractera-stripe-starter) | off until you enter your Stripe keys. Page: [Stripe starter](https://fractera.ai/en/starters/payments) |

New parts are born from two templates: the [custom one](https://github.com/Fractera/fractera-custom-item-starter) for apps and the [native one](https://github.com/Fractera/fractera-native-item-starter) for services. The exact versions are in the [README of the core](https://github.com/Fractera/web4-node-starter-kit#in-the-fractera-project).

<p align="center">
  <a href="https://github.com/Fractera/fractera-data-starter"><img src="https://raw.githubusercontent.com/Fractera/web4-node-starter-kit/main/public/video/git-star.gif" alt="Star this repository on GitHub" width="400"></a>
</p>

## For developers

A native element of the node, built on the Fractera native element template. It is the one element that opens the node's
database file; every other element reads and writes tables through its doors.

Until step 550 this element was the whole data layer (an Express server): tables, media and vectors in one process. The owner
split it on 2026-10-21 into native elements: **data** (this one, the database), **storage** (files and images) and **vectors**
(search by meaning); the knowledge graph is the **graph** element. The former addresses `/media/*` and `/vectors/*` still answer
here: the request is passed to the storage or vectors element as it is, and the answer comes back unchanged.

### In the Fractera project

The node's database: tables and journals of every element. It is the one element that opens the database file; every other element reads and writes through its doors, and files and vectors reach the storage and vectors elements through it.

You can change it. The code is open under the MIT license and the copy on your node is yours. The node installs this element from
this repository by the tag written in `WEB4-ITEMS-REGISTRY/web4-items.json` of the core; the core does not let you delete a built-in
element or move its address.

To change it, open it in the core (left menu, Native items, Database), go to Build and tell its agent in the terminal what you need.
The agent edits the element folder `WEB4-ITEMS/core/data` and commits. Its backup is set up in Backup of the same element.

The change goes live when you press Deploy in Build, Deployments: the element is rebuilt beside the running one and switched over in
seconds. Other elements call its doors by address, request and answer, so a change to a door breaks every element that uses it;
that is a decision for the node owner, while a change inside the element is ordinary work. To keep your version when the node is
reinstalled, save the element to your own GitHub repository in Build, GitHub. A newer Fractera version arrives through Update, which
merges it with your commits, and the element's agent resolves a conflict.

### Doors

Every door but `/health` needs the node data key (`X-Data-Secret`, the installer writes the same `DATA_SECRET` to every element)
or a privileged session (architect, admin, agent) checked by the node's auth element. A request that came through the Cloudflare
tunnel (`cf-ray` header) gets 404 on every data door, with a key or without: data never leaves this machine.

| Door | Method | Gives |
|---|---|---|
| `/health` | GET | `{ ok: true }`, no key — the watcher's door |
| `/capabilities` | GET | what this installation can do; the routes are listed from the router itself |
| `/db/tables` | GET | the list of tables |
| `/db/tables/:table` | GET, POST | rows (`search`, `limit` ≤ 1000, `offset`; secret columns such as `password` never leave), insert a row |
| `/db/tables/:table` | DELETE | drop the table — machine key only |
| `/db/tables/:table/rows/:id` | PATCH | edit one row by `id` |
| `/db/migrate` | POST | `{ sql, params }` — DDL, SELECT, writes; machine key only, a session never |
| `/db/whoami` | GET | what the presented key opens: `{ scope: 'element', id, database }` or `{ scope: 'node' }` |
| `/db/claim` | POST | `{ element, tables }` — COPIES tables of the node's database into an element's own (node key only, 654-1) |
| `/db/elements/:id` | GET, DELETE | what this store keeps of one element — `{ ok, element, held: { count, bytes } }` — or remove it all — `{ ok, element, removed: { count, bytes } }`; node key only (978) |
| `/deploy-runs`, `/deploy-runs/:id` | GET, POST, PATCH | the deploy journal |
| `/a2a-log`, `/a2a-log/pin` | GET, POST | the agent-to-agent conversation log (last 10 000 kept, secret-named fields stripped) |
| `/panel-settings/:key` | GET, PUT | JSON values a control surface keeps |
| `/platform/openai-key` | GET, POST | whether each consumer has the OpenAI key; write it to all of them |
| `/service/<name>/*` | any | one route to the loopback services of the machine (rag, geo, channels, ai-browser, memory, panel) |
| `/media/*` | any | passed to the storage element (`STORAGE_URL`) |
| `/vectors/*` | any | passed to the vectors element (`VECTORS_URL`) |

**An element's own key (node step 654-1).** An element of the node may call with its own key instead: `X-Element-Key: <element
id>.<mac>` — written to the element by the node installer, the mac an HMAC-SHA256 of the node's `DATA_SECRET` over the element id, checked
here with no list and no call to the core. Such a call works on that element's own database (see «Whose tables»), reaches only the
`/db/*` doors, `/db/whoami` and `/capabilities` (any other door — 403 `not-for-an-element`), and a key that does not match gets 401
`bad_element_key` — never the node's view. A request with both keys gets the element's view.

Example — read ten rows of a table from another element:

```js
const r = await fetch(`${process.env.REMOTE_DATA_URL}/db/tables/products?limit=10`, {
  headers: { 'X-Data-Secret': process.env.DATA_SECRET },
})
const { columns, rows, total } = await r.json()
```

### Whose tables (node step 654-1)

The owner of the node, 2026-11-05: «объектное хранилище должно быть обновлено не только для использования глубинной памятью но и для
использования просто внутри элемента»; in both node types — a single project and an app factory.

- **An element's own database.** A call with an element's key works on `data/elements/<id>.db` beside the node's `data.db`, created at
  its first call. Every `/db/*` door does there exactly what it does on the node's file: two elements may each have a table `products`,
  and neither sees the other's.
- **SQL stays in its file.** An element's SQL that names `ATTACH`, `DETACH`, `VACUUM INTO` or `load_extension` — the only ways out of one
  SQLite file — is refused with 400 `outside-own-database`. Values go as `params`; a word inside a string value or a comment is data.
- **The node sees all.** The node's key (`X-Data-Secret` — the core, the native elements, the main agent) works on the node's file as
  before; with `?space=<element id>` on any `/db/*` door it works on that element's database (404 `no-such-space` while the element has
  none — the node's call never creates one).
- **Tables written before 654.** A custom element that kept tables in the node's file sees them no more after it moves to its own key.
  The architect copies them over: `POST /db/claim { element, tables }` — schema, indexes and rows; the node's table stays until the
  architect drops it; a table the element already has is refused (409). List parent tables before the tables that point to them.
- **An element deleted (node step 978).** The core's deletion asks `GET /db/elements/<id>` (what is held) and `DELETE
  /db/elements/<id>` (remove it): the element's `data/elements/<id>.db` with its `-wal` and `-shm`, the open connection closed first;
  `count` is the number of those files, `bytes` their size; an element with nothing gets the same 200 with zeros. Only the header
  `X-Data-Secret` opens it — an element key, a session or no key gets 401/403; an id outside `^[a-z][a-z0-9]{4,23}$` or `node` gets
  400. The node's `data.db` and every other element's file are never touched. Proof: `npm run test:element-place`.
- **What it does not do.** It does not keep elements apart on the disk: all elements run as one user of the computer, and an element's
  agent is held off the neighbours' files by the node's boundary hook on named paths, not by the operating system.

New tables are declared by the element that owns them (`CREATE TABLE IF NOT EXISTS` through `/db/migrate` at its start);
this element runs them and keeps the rows. There are no migrations.

### Where things live

- `lib/data-store/` — the doors. The handlers of the former `server.js` moved here verbatim; `express-shim.mjs` gives them the
  Express shape (`app.get`, `req.params`, `res.json`) over Next route handlers, `app.mjs` assembles them in the former order.
- `app/<door>/[[...path]]/route.ts` — one route file per root segment, each hands the request to `lib/data-store/app.mjs`.
- `proxy.ts` — the data doors pass first (`DATA_DOOR_ROOTS`), before the template's language router and `/api` gate.
- The database file — `APP_DB_PATH` relative to the element folder (`./data/data.db`), never in git.
- The home page — `app/[lang]/(publicLayer)/_data/en.json`, `ru.json`.

### Environment

The node writes `.env.local` from `.env.example`: `DATA_SECRET` (shared), `APP_DB_PATH`, `STORAGE_URL` and `VECTORS_URL` (the
neighbours, empty when not installed — the former address then answers 503 naming the missing element), `AUTH_SERVICE_URL`,
`LIGHTRAG_API_KEY` (foreign, for `/service/rag/*`).

### Extending

- A new door: add the handler to a module in `lib/data-store/`, register it in `app.mjs`, and if it opens a new root segment —
  a route file `app/<segment>/[[...path]]/route.ts`, the segment in `DATA_DOOR_ROOTS` of `proxy.ts` and a line in
  `scripts/check-routes.mjs`. Changing a door is the owner's decision: every element of the node calls these addresses.
- The lock (`lib/data-store/auth.mjs`) and the element key (`lib/data-store/element-key.mjs`) are shared word for word with storage
  and vectors; change them in all three at once. `scripts/check-element-key.mjs` (in `prebuild`) holds the key's test vector — the same
  in every store of the node.

### What it does not do

It does not keep files (storage) or vectors (vectors element) any more. The vector tables of the former store stay in
`data.db` untouched until the owner decides to remove them; the vectors element works on its own copy.

### Proven by

Step 550: the same requests to the former Express service and to this element return the same status and shape
(`/code/scripts/agent-tokens/door-parity.mjs`), and the consumers of the node (deploy journal, A2A log, media on pages) work
after the switch.

License: MIT.

### Callers — who calls, whose key pays, whose history (core step 920)

Every element of the node may call this element's doors. Three things are the same in every native element; everything else — the
request, the settings, the provider — is its own. Keep this section when you rewrite the README, and name your integrations in it.

1. **Who calls** — from the key in `X-Node-Key`, never from the request: `nodeCaller()` (`lib/node-key.ts`) gives `{ kind: "node" }` or
   `{ kind: "element", id }`. An «element id» in a body is never trusted.
2. **Whose key pays** — the card (`OWN-SERVICE-PROPS/A2A-CARD.json`) says it: an integration of `process`
   (`{ kind: "integration", what, service, env, docs, keys, payer, fallback }`) and, on every door that pays, `spends: ["<ENV NAME>"]`.
   `payer: "caller"` — each caller pays with its own key, typed once by its person in the window «on behalf of» that element; without
   one — `412 no_caller_key` with the window's command, or (`fallback: "owner-for-project"`) the owner's key for a caller of the same
   project. `payer: "owner"` — the owner pays, for the project's own callers only. A caller of another owner never runs on the owner's
   key: provider licences forbid passing it on (Exa's terms, https://exa.ai/terms, 1.1 and 4.2(e)).
3. **The request** — this element's own input, as the card's `input` example shows.

Always also: the cost of the call in every answer; history and memory belong to the caller and another caller never reads them; one
line of the node's ledger per paid call (`lib/usage-ledger.cjs`) — for whom and whose key paid, never the key. Optional: the caller's own
settings (not secret) through a door of yours. How to build it — the skill `serve-callers` and `lib/callers/callers.mjs` (`paidCall`); the core checks the card on
`describe:publish` (`npm run check:passport`), and `npm run check:callers` (in the prebuild) checks the code: the key has one reader,
the card and the code agree, a door's outside call is paid through `paidCall` or marked `@owner-call` / `@free-call` with its reason. The code that calls a provider holds the key it calls with: advise a separate key for
every native element.

