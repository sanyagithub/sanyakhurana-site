# Being found, and where to show the work

Internal plan, checked 5 December 2026. Dates change: open the link before acting.

## Order of work
1. Sanya approves the words. Photos and confirmed items go in.
2. Site goes live on the domain.
3. Search Console and GA4 connected, sitemap submitted.
4. Her profiles link to the site.
5. Google Trends and keyword research, then the first articles.
6. A weekly brief (`FEED.md`) suggests what she could do. Search Console and GA4 join it once there is real data.

## What search can and cannot do
Ranking for a broad phrase such as "women coder" cannot be promised: lists, communities and large sites hold those results, and the searcher is rarely a client. A new site can realistically be found for her name, then for narrow phrases where she has proof. Links from real European pages (a talk listing, a paper, an open-source project) matter more for the UK and Germany than any tag.

Germany: people also search in German (Softwareentwicklerin, Programmiererin). An English site will rarely show for those. Sanya can write and speak German (RK, 5 December 2026), so she writes or checks the German herself: start with one German page about what she offers, written for German readers, then one German article when a phrase shows demand. No machine translation published unchecked. How to add a page: README.

### Phrases to test in Trends and Search Console (not yet validated)
| Reader | Phrases | Page |
|---|---|---|
| Founders | woman developer for MVP, fractional CTO for women founders, freelance fractional CTO India remote | Build |
| Women and students | mentor for women in tech, career mentor woman software developer | Learn |
| Poetry and research | computational scansion, poetry meter app, iambic pentameter scansion software | Research, journal |
| Her name | Sanya Khurana developer, Sanya Khurana Lean In India, Sanya Khurana TEDx | Home, Story |

## German: folder, not subdomain (decided 5 December 2026)
Her German pages live at `sanyakhurana.com/de/`. Google lists both as workable; a folder is the low-maintenance one on the same host, and everything stays on one domain. Only one or two pages, in her own checked words. Drafts: `content/pages/ueber-mich.md` and `zusammenarbeit.md`. Source: [Google, multilingual sites](https://developers.google.com/search/docs/specialty/international/managing-multi-regional-sites).

## Technical ideas: what to do and what to skip
| Idea | Decision |
|---|---|
| "Social subdomains" (`linkedin.sanyakhurana.com`) for ranking | Skip. A redirect sends the visitor and any link value to the social site. The SEO claim found was from GoDaddy, disputed [here](https://www.silvermine.ai/newsletter/godaddy-social-subdomains-seo-myth); no such Cloudflare claim was found. Fine only as a short address to say aloud. |
| Special files or markup for AI answers | Not needed for Google: [its guide](https://developers.google.com/search/docs/appearance/ai-features) says llms.txt and special schema are not used for AI features. `llms.txt` stays because it costs nothing. Schema stays for normal search. |
| IndexNow | Done: `tools/indexnow.mjs`, run by the deploy script. Reaches Bing, Yandex, Seznam, Naver and others, not Google. |
| Cloudflare Crawler Hints | Free, one switch under Caching, Configuration. Turn on after launch with her yes. |
| AI and search crawlers | Allowed in Cloudflare (checked when the domain was added). |
| What moves growth | Real pages about real work, links from people who know it (talk listings, papers, app, project pages), fast phone pages, and monthly reading of Search Console. |

## AI search and B2B: checked 5 December 2026
- **Measure:** Search Console now shows impressions, clicks and click rate from AI Overviews and AI Mode, with grouped queries and share ([Google, 1 Dec 2026](https://developers.google.com/search/blog/2026/12/search-generative-ai-insights)). Verify her YouTube, Instagram and X as platform properties too. LinkedIn is not among them.
- **FAQ rich results:** removed by Google in 2026 ([updates](https://developers.google.com/search/updates)). The FAQ markup stays as harmless description; expect no extra display.
- **"AI content delivery":** vendors use it for serving AI bots a separate version of a site ([example](https://scrunch.com/)). Skip: this site is already plain fast HTML, and a different version for bots risks [cloaking](https://developers.google.com/search/docs/essentials/spam-policies).
- **Cloudflare Markdown for Agents:** [Pro plan and above](https://developers.cloudflare.com/fundamentals/reference/markdown-for-agents/). Not worth paying for now.
- **Content Signals:** a free line in robots.txt saying whether AI may use her words for search, answers and training. A preference, not a lock. Her choice; not added.
- **Gaps that matter, in order:** (1) project stories: problem, her part, result; (2) a page for company buyers: what they get, how it starts, shared hours with UK and Germany, contract and data terms, each confirmed by her; (3) independent mentions: talk listings, a podcast, project pages; (4) her own articles on LinkedIn after the site version.

## Writing
Publish on the site first. After Google has indexed it, post a shorter version on Substack and LinkedIn that links back.

First candidates, each needing her own example and voice:
1. What meter teaches about building AI (draft exists).
2. Building her iPhone app: one honest decision per article, once the app can be named.
3. Starting a circle: what made the first one last (draft exists).
4. Agentic AI for first-time founders (draft exists; publish only with a real project behind it).

Social posts: check the platform's rules first, a person presses Publish, and every link carries `?utm_source=...&utm_medium=social&utm_campaign=...`.

## Her past events and posts (RK's idea, 5 December 2026)
Bring years of real activity (talks, events, circles, posts on Facebook, Instagram, LinkedIn) onto the site as an archive.
- Source: her own data downloads from each platform, plus public event and press pages. No scraping of the platforms.
- One page per event or per year, with what happened, her words, and a link to the original. Not one thin page per post.
- Show both dates honestly: when it happened, and "added to this site" when it was added. Never present a new page as published years ago.
- Only her own text and photos she may use. Ask before showing other people's faces, names or comments; nothing about children.
- She approves each page. Skip anything she no longer wants to be known for.

Dated list of her public events so far: `ARCHIVE.md`.

## App and open source
- iPhone app: give it a page on the site with a privacy policy and a support route (App Store review asks for both URLs), and link the App Store listing both ways.
- Open source: a small, well-documented tool she owns (for example a scansion helper) can earn links and conversations. Anything from Poetcraft needs Annie Finch's agreement first.

## Where to pitch
| What | Deadline | Facts checked | Fit |
|---|---|---|---|
| [SIGHUM / LaTeCH-CLfL 2027](https://sighum.wordpress.com/sighum-2027/call-for-papers/), Athens, 13 March | 15 Dec 2026 | Topics include poetry generation. Original, unpublished work, anonymous review; warns against AI-written papers | Only if results already exist. Ten days is very short |
| [PyCon DE 2027](https://pretalx.com/pyconde-2027/cfp), Heidelberg, 20-22 April | 20 Dec 2026 | Speakers must attend in person. Free ticket, travel not covered, financial aid available. Has mentorship, diversity and AI tracks; wants new material | Good if she can travel (visa, cost) and has a Python story |
| [NLnet open call](https://nlnet.nl/propose/) | 3 Jan 2027, 12:00 CET | EUR 5,000 to 50,000 for a first grant; technical work released under open licences; written by a person. India is on the [eligible country list](https://nlnet.nl/OIS/european-dimension/) | Only for an open-source piece that fits the Restack or CodeSupply fund |
| [Plotting Poetry 2027](https://plottingpoetry.org/conference/2027maribor/cfp), Maribor, 19-21 July | Not checked (page blocked) | Computational study of meter | Closest to her research. Open it first |
| [Women in Tech Global Conference](https://www.womentech.net/women-tech-conference), 18-21 May | Not checked | Virtual and in-person | Low travel cost. Read the speaker terms before applying |

No UK iOS call for 2027 was found yet. Look again in January. Do not pay to speak.

## Old address and backlinks
- The Internet Archive holds only the home page of sanyakhurana.com (2011 to 2016) plus its images and style files. No old article or page address to redirect.
- One old link found: [about.me/sanyakhurana](https://about.me/sanyakhurana) points to the domain. For others, check Search Console, Links, a few weeks after launch.
- Links she controls and should add: LinkedIn, Topmate, Goodreads author page, Amazon author page, Substack, GitHub, App Store listing, TEDx video description if she can ask, Annie Finch's essay page if Annie agrees.

## Setting up measurement (needs Sanya's or RK's own sign-in)
1. Google Analytics: create a GA4 property and web data stream for `https://sanyakhurana.com`. Put the `G-...` ID in `ga4Id` in `content/site.json`.
2. In GA4, mark `generate_lead` as a key event. Also sent: `write_click`, `topmate_click`, `linkedin_click`. All load only after a visitor allows analytics.
3. Search Console: add a Domain property and verify by a DNS record (or put the meta tag token in `searchConsoleToken`). Submit `https://sanyakhurana.com/sitemap.xml`. Link it to the GA4 property.
4. Bing Webmaster Tools: import from Search Console.

## Before aiming at the UK and EU
- Done: fonts are served from the site, not from Google (a Munich court ruled against a site on this in 2022).
- The privacy page covers consent and rights in brief. Germany may also expect a legal notice (Impressum) with a postal address; ask someone qualified before publishing any address.

## Trends exercise, 6 December 2026
Google Trends interest over the last 12 months (5 years for her name), through the Firecrawl Trends connector (35 credits). Values are relative inside each group of five, 0 to 100, not search counts. Many niche phrases fall under Trends' minimum volume: that means "too small to measure here", not "no demand".

| Group | Result (average, UK / Germany / India) |
|---|---|
| women in tech | 47 / 31 / 42: large, but held by big sites and communities |
| women who code | 16 / 13 / 15, fading in recent weeks |
| fractional CTO, MVP developer, mentor for women in tech | below Trends' minimum in all three countries (fractional CTO 2 in the UK) |
| poem analysis | 34 / 15 / 43: the biggest poetry phrase, mostly students |
| iambic pentameter | 15 UK, 4 India, under 1 Germany |
| scansion | 2 / 1 / 3: small |
| poetry meter, poetry app | under 4 |
| Sanya Khurana | 0.9 average over 5 years, 5 in the last 8 weeks. "TEDx" and "Adobe" variants unmeasurable |

What it means:
- The founders and mentor phrases cannot be judged here. Search Console, from her own pages, will show whether anyone finds her for them.
- The one measurable gap she is strongest in: reading and scanning verse. First article: how to scan a line of iambic pentameter, with the "Hear the beat" idea, for the UK and India. It ties to her research and the site already has the player.
- Do not write for "women in tech": too broad and held by large sites.
- Germany: no phrase here is large enough to justify German pages for search. Keep the one or two pages for people she brings herself; revisit with Search Console data.
- Trends is relative data. Treat this as a direction to check, not a forecast.

## Weekly growth check (from 17 December 2026)
Goal: SEO, AEO, GEO, `llms.txt` and schema keep working, and we notice the week one breaks. Her sessions now edit and merge too, so a page change can silently drop a title, a schema block or a link.

**Automatic, every Monday (no login):** `node tools/growthcheck.mjs`. It reads the live site through Cloudflare's own resolver and checks, for every page in the sitemap: status 200, one h1, unique title and description, canonical, sharing tags, image alt text, valid JSON-LD with a Person and at least two sameAs links, FAQ markup on the home page, broken internal links, plus robots.txt, sitemap, `llms.txt` links, AI crawlers not blocked, and that no unapproved draft is live. Exit code 1 means a FAIL.

**By hand, weekly (needs RK's Chrome, read-only):**
1. Search Console, Performance: last 28 days, by country and by query. Note impressions, clicks, and any query that is not her name.
2. Search Console, Pages: how many of the pages are indexed. Anything "discovered, not indexed" after 4 weeks needs a closer look.
3. Search Console, the AI Overviews and AI Mode view (new 1 December 2026).
4. GA4: users by country, first user source, and whether `write_click` appears.

**What "working" means, in order (numbers will be small; the order matters):**
- Stage 0, now: check shows 0 FAIL; all pages indexed; searching her full name shows the site.
- Stage 1, about weeks 2 to 6: impressions appear for her name and for the first article's phrase.
- Stage 2: the first clicks from UK, Germany or the Netherlands; the first referral from an event or organiser page.
Nothing here promises rankings. AI answer tools (GEO) cannot be measured directly yet: we check that she is findable and quotable, and read Search Console's AI view.

**Today's result (17 Dec):** 0 fail, 4 warn: Learn (86 words) and Books (70 words) are thin; the Privacy description is 43 characters; no article is published. The 8 live pages are right: her 16 December change replaced the year pages with one list.

## Europe traffic plan (draft, 17 December 2026)
Honest start: a new personal site has no search standing. European visitors will come first from people who already have her name (organisers, collaborators, readers of Annie Finch's Substack), then from narrow topics where she has proof. Trends (6 December) said: scansion has some UK interest, the founder and mentor phrases are too small to measure, "women in tech" is held by big sites. So the plan is narrow and patient.

**Three European readers**
1. People checking her out (event organisers, hiring teams): need a clear story page, an events record and proof. Mostly in place; thin pages need depth.
2. Learners of poetry meter, strongest in the UK: the scansion article.
3. Engineers and founders building with AI or apps in the EU (Netherlands, Germany, UK): articles on practical EU rules and reliability, and her app work once she can name it.

**Blogs: one every two to three weeks, each on the site first**
Each opens with the direct answer in two lines, has a short Q&A and one real example from her. Queue:
1. How to scan a line of iambic pentameter (written; waits for her yes and answers to its notes).
2. The EU rule on marking AI-made content, as an engineering list (needs her view; re-check every date against the Commission page before publishing).
3. What meter teaches about building software that listens (draft exists).
Hold: "starting a circle" (India-first) and the founders' AI piece (needs a real project behind it).

**Social: one main channel**
- LinkedIn is the channel for European professionals. At most one post a week, 1 to 2 days after the site version, a shorter text, the link in the first comment with `?utm_source=linkedin&utm_medium=social&utm_campaign=<article>`. She writes or edits and clicks Publish.
- Visibility without pitching: follow, comment and share on the organiser pages listed in her "Things to watch and follow" page.
- Substack: only after an article is indexed, as a shortened copy linking back (as above).
- Facebook and Instagram stay for her community; they are not part of the Europe plan.

**Other doors in:** event speaker pages and listings, Annie Finch's essay page if she agrees, Topmate, Goodreads, a GitHub README for any open code, the App Store page when it exists.

**Language:** British spelling in the English pages. German pages only when Search Console shows German impressions; her own checked German only.

**Measure (8 weeks):** pages indexed, impressions for her name, impressions and clicks for the first article's phrase, sessions from UK, Germany, Netherlands and France in GA4, the first referral from an event page. Review at 8 weeks and cut what did nothing.

**Limits:** her time (about two hours a week at most), her voice, nothing claimed that she has not confirmed, each platform's own rules, and no automated posting.
