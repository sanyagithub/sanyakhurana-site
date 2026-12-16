# Growth engine that runs without this Mac

Design only. Nothing here is built, switched on or spending money. Facts checked 5 December 2026.

## Decision (RK, 5 December 2026): this Mac first
A weekly scheduled task in the Claude app on RK's Mac (`sanya-weekly-brief`, Mondays 09:30), on the existing Claude plan: no API key, no GitHub account, no separate bill (it uses the plan's usage). It runs only while the Mac is on and the app is open. It researches and writes one brief following `FEED.md`; there is no desk and no approval step. Add Search Console and GA4 numbers once the site is live and access is given.

Move to the setup below only if missed runs, effort or growth make it worth it, or keep just a monthly reading. The pull-request approval described below is no longer wanted: if it moves, only the brief moves.

# Later, if it moves off this Mac

## Shape
| Part | Where | Why |
|---|---|---|
| The site | Cloudflare (her account) | Already there |
| The files | A private GitHub repository she owns | She can edit pages from her phone |
| Publishing | Cloudflare rebuilds when the main branch changes | No Mac needed |
| Weekly thinking | A scheduled GitHub Actions job | No server to keep alive; secrets stay in GitHub's secret store |
| Her approval | One pull request a week: Merge means yes, Close means no | Nothing new to build or learn at the start |

Not a Cloudflare Cron Trigger: the free plan allows only 10 ms of compute per run ([limits](https://developers.cloudflare.com/workers/platform/limits/)). The `/desk` page in `APPROVALS.md` can come later if pull requests feel too technical for her.

## The weekly run
1. Read the last 28 days from Search Console (queries, pages, countries) and GA4 (visits, `generate_lead`).
2. Pick low-hanging fruit, in this order, for the UK, Germany and the rest of Europe:
   - a page already shown for a query at position 8 to 30: improve that page;
   - a query with views but no good page: propose one article;
   - a talk, paper or grant call with a deadline she can still meet;
   - a real site that might link to her work, with the reason.
3. Ask Claude to look up what changed this week (web search) and draft at most three items.
4. Check the drafts by rule, then open the pull request with a plain summary.

For the first two or three months there is little search data. The run then offers only deadlines and one writing idea, and says so.

## What it never does
Publish by itself, post or comment on social sites, send email, write German for publishing, state a fact about her without a source, or touch the pages that carry her claims (home, story, privacy). A week with no merge changes nothing.

## Claude: model, cost, failure
- Model `claude-opus-5-5`, through the official SDK, one run a week. This is where ideas are made, so not a small model.
- Two calls: research with web search, then a second that returns a fixed structure.
- Estimate, not measured: about US$0.70 a run, about US$3 a month. Prices: [US$4 / 20 per million tokens in / out, web search US$10 per 1,000](https://platform.claude.com/docs/en/about-claude/pricing). The first run logs real usage.
- Limits: a separate Console workspace and key for this site with a monthly spend limit of US$10; at most 10 searches a run; request timeout and the SDK's two retries; a refusal fallback turned on.
- If anything fails, no pull request opens and the live site is unaffected. GitHub emails the failure.
- Output is untrusted: only new files under `content/posts/` (as drafts) and a note are accepted; no scripts or HTML; every link must resolve; a draft with an unproven claim is dropped. Text from web pages is data, never instructions.
- Privacy: only aggregate search and visit numbers go to Anthropic. Contact-form notes never do. Add this to `EUROPE.md` processor list when switched on.
- Test before trusting: five saved weeks of sample data; each must give at most three items, no invented facts, working links.

## Google Trends
The official API is still an [invite-only alpha](https://developers.google.com/search/apis/trends). Apply; until accepted, use Search Console by country plus web search. No scraping of the Trends site.

## Whose key
RK's Anthropic key, billed to RK. RK types it into the repository's secret field; it is never in a file or chat. Anyone who controls that repository can spend on that key, which is why it gets its own workspace and spend limit. She can swap in her own at any time by replacing the secret.

## Access needed (each given by its owner, no passwords shared)
1. Her free GitHub account and a private repository.
2. Cloudflare: connect that repository to the Worker (Workers Builds).
3. Google: a read-only service account added to Search Console (Restricted) and GA4 (Viewer). Prefer keyless sign-in from GitHub over a stored key file.
4. Anthropic: a workspace key with the spend limit.

## Build order
1. Now: repository and automatic publishing.
2. After launch: Search Console and GA4 connected.
3. Then the weekly job, run by hand twice and reviewed, before it is scheduled.
