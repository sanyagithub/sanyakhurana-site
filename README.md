# sanyakhurana.com

A small static site with one Cloudflare Worker for the enquiry form and the assistant. No packages to install.

```bash
node build.mjs
```

builds the public site into `dist/`.

```bash
node build.mjs --preview
```

builds `dist-preview/` with unconfirmed items and draft posts, clearly marked.

```bash
node test.mjs
```

runs the checks. Run it before every deploy.

## Changing things

| To change | Edit |
|---|---|
| Any wording, services, books, questions | `content/content.json` |
| The "On the record" list | `content/archive.json` |
| Links, photo, analytics, domain, launch switch | `content/site.json` |
| Blog posts | `content/posts/*.md` |
| Colours and type | the variables at the top of `assets/styles.css` |
| Feather and flowers | `tools/art.mjs`, then run it with `node` |

- Contact: `form: false` shows email and LinkedIn buttons (`contactEmail`; empty it to show LinkedIn only). Set `form: true` only after storage or email is set up.
- `launch: false` and `approved: false` hide the site from search engines.
- An item marked `"status": "pending"` is hidden from the public site. Change it to `"confirmed"` when it is true and you are happy to say it publicly.
- A post is public only with `draft: false`. The build refuses to publish a post that still has a `[Sanya: ...]` note.
- Posts can also use numbered lists (`1. `, one item per line) and highlighted quotes (`> `).
- Pictures in a post: put the file in `assets/`, then write `![what it shows](/assets/name.png)` on its own line. Optional front matter: `series`, and `image` with `imageAlt` for the picture shown when the link is shared (a 1200 x 630 PNG in `assets/`; without it the site's own is used).
- Photo: put the file in `assets/`, then set `"photo": "/assets/your-file.jpg"`.
- Testimonials: add `{ "quote": "...", "by": "name, role" }` to `testimonials`, only with that person's written permission.
- The headline's syllables and stresses are in `hero.words`: `[text, stressed, ends a foot]`. If you change the line, scan it again, and redraw the share image with `tools/og.py`.

## Your own pages, and writing in German

Copy `content/page-template.md` into `content/pages/` and name it like the address you want: `speaking.md` becomes `/speaking/`. The footer links to it once `draft: false`.

- German: add `lang: de`. The page then lives under `/de/`, with German buttons, dates and cookie question. Journal posts take `lang: de` too.
- If a German page is the translation of an English one, add `translates: /story/` (or another main page) so search engines show each reader the right one.
- The section menu, the contact form and the privacy page are in English for now.
- Please check the German fixed words once (`UI` near the top of `build.mjs`): they use the formal "Sie".
- `languages` in `content/site.json` (for example `["en", "de", "hi"]`) tells search engines which languages you speak. Fill it only with what you want clients to use.

## On the record

`content/archive.json` holds every dated event. The Story page shows all of them in one list, "On the record": newest year first, with that year's events together. The home page shows only the entries with `"highlight": true` (six for now), and links to the full list. There are no separate archive pages. An entry is public only when `status` is `confirmed`, its `check` question is answered and emptied, `added` holds the date it went on the site (for example `2026-12-20`), and `when` contains a year. Until then it shows only in the preview.

## The assistant on the Build page

A visitor asks a question. An open source model (Gemma 4) decides what to look up, the code searches this website, and the model answers only from what was found. The visitor sees the search, the answer and links to the pages.

| Part | File |
|---|---|
| The rules, the one tool (`search_website`) and the agent's steps | `src/agent.js` |
| The chat box | `assets/agent.js`, and `askBox` in `build.mjs` |
| What it knows: the text of every public page, made fresh by each build | `dist/knowledge.json`, from `remember` in `build.mjs` |
| Running it on your own computer | `tools/local.mjs` |

- To teach it something, put it on the website and deploy. Drafts and `pending` items are never included.
- When the search finds nothing, the code answers "I couldn't find that on this website", whatever the model says. When it finds something related, the model is told to use only that. This makes invented answers unlikely, not impossible.
- Questions and answers are not saved by this site. Each visitor has 5 questions (`LIMIT` in `assets/agent.js`), then sees your email address. That count lives in their browser, so clearing it starts again. The server also allows at most about 10 questions a minute from one visitor (`ratelimits` in `wrangler.jsonc`).

Try it on your computer (needs Node 22 and [Ollama](https://ollama.com); the model is a download of several GB and needs about 16 GB of memory):

```bash
ollama pull gemma4:e4b
```

```bash
npm run local
```

Then open http://localhost:4175/build/#ask. The live site uses a larger Gemma 4 (`MODEL` in `src/agent.js`) on Cloudflare Workers AI, so try the same questions again after a deploy.

## Hosting on Cloudflare

1. Push this repository to a private GitHub repository you own.
2. In Cloudflare: Workers & Pages, create an application from that repository.
3. Build command `node build.mjs`, deploy command `npx wrangler deploy`.
4. Add the domain under the Worker's Domains & Routes.

After that, editing a file on GitHub rebuilds the site.

## Deploying from this Mac instead

Sign in to Cloudflare. A browser window opens, and the email and password are typed only on Cloudflare's own page. Nothing is saved in this folder.

```bash
npx --yes wrangler@4 login
```

Then deploy (steps, checks and rollback are in `GO-LIVE.md`):

```bash
bash tools/deploy.sh
```

It refuses to run unless `launch` or `approved` is `true` in `content/site.json`, checks the sign-in is Sanya's account, tests, deploys, then signs out. To sign out by hand at any time:

```bash
npx --yes wrangler@4 logout
```

`cloudflare.env` is an optional alternative for an API token (never a password). If used, it is masked after the deploy.

## Domain and email: read before changing anything

No address at `@sanyakhurana.com` has ever been used, but RK's instruction (5 December 2026) is to keep the old Google MX records as they were. Do not turn on Cloudflare Email Routing for the root domain without a new yes: it replaces them.

Added to her Cloudflare account (Free plan) on 5 December 2026. Name servers to set at GoDaddy: `george.ns.cloudflare.com` and `kiki.ns.cloudflare.com` (replacing `ns27.domaincontrol.com` and `ns28.domaincontrol.com`; putting those two back undoes the move). Records Cloudflare imported: A `15.197.148.33`, A `3.33.130.190`, CNAME `www`, CNAME `_domainconnect`, and the two Google MX records.

## Make the form deliver

Until this is done the form tells the visitor the note was not sent. It never pretends.

1. `npx wrangler kv namespace create ENQUIRIES`, then paste the id into `wrangler.jsonc`.
2. For email: on hold, because Email Routing would replace the MX records (see above). Notes are stored in KV and read in the Cloudflare dashboard. Leave `send_email` commented.
3. Spam check (recommended): create a Turnstile widget, put the site key in `content/site.json`, and save the secret with `npx wrangler secret put TURNSTILE_SECRET`.
4. Add a rate limiting rule in Cloudflare for `/api/enquiry`.
5. Send one test note yourself.

Keep secrets out of this repository.

## Launch checklist

- [ ] Sanya has read every page in the preview and approved it.
- [ ] `approved` is `true` in `content/site.json` (until then search engines are told to stay away).
- [ ] Form delivers a test note.
- [ ] GA4 ID and Search Console token added, sitemap submitted.
- [ ] LinkedIn, Topmate and other profiles link back to the site, with the same name and description.

## Rolling back

Cloudflare keeps earlier versions of a Worker: open Deployments and roll back, or revert the commit.
