# Putting sanyakhurana.com online

Decided 5 December 2026 (RK): go online before Sanya's approval, showing sourced items only. She changes or approves afterwards. Nothing below has been run.

## Checked on 5 December 2026
- Name servers at the registry and public resolvers: george and kiki.ns.cloudflare.com.
- The address still shows GoDaddy's parking page.
- Mail records: aspmx.l.google.com (1), alt1.aspmx.l.google.com (5). They stay as they are.
- Build and tests pass. Public build: 8 pages; drafts, German pages, archive, journal and company page are left out.

## Steps (a person signs in; no password goes into a file or chat)
1. Sign in to Cloudflare as Sanya's account. A browser opens: check it is her account, not another one already signed in. The first run downloads Cloudflare's tool, wrangler.
   `npx --yes wrangler@4 login`
2. Publish to Cloudflare's own address (the domain is not touched).
   `bash tools/deploy.sh`
   If asked to choose a workers.dev name for the account, choose one. Note the address printed.
3. Check that address, then open it on a phone.
   `bash tools/check-live.sh https://sanyakhurana-site.<name>.workers.dev`
4. In Cloudflare, domain sanyakhurana.com:
   - DNS: note, then remove the two parking records `A @ 15.197.148.33` and `A @ 3.33.130.190`. Leave `www`, `_domainconnect` and both MX records.
   - Workers & Pages, sanyakhurana-site, Settings, Domains & Routes, Add, Custom domain: `sanyakhurana.com`. Between these two actions the address shows an error for a minute or so.
   - Rules, Redirect Rules: use the template "Redirect from WWW to root".
   - SSL/TLS, Edge Certificates: turn on Always Use HTTPS.
5. Check the real address (this also tells Bing and others the pages exist).
   `bash tools/check-live.sh https://sanyakhurana.com`
6. Afterwards: add `"workers_dev": false` to `wrangler.jsonc` and deploy again; add Search Console and GA4 (`GROWTH.md`); Caching, Configuration, Crawler Hints if wanted.

## Done on 5 December 2026 (this replaces step 4)
- Published to https://sanyakhurana-site.sanyakhurana-site.workers.dev
- Workers Routes: `sanyakhurana.com/*` to sanyakhurana-site. **No DNS record was removed or changed**; the two parking records stay and the route answers in front of them.
- Redirect rule: www to the main address, query string kept.
- Always Use HTTPS: on.
- Undo the domain: delete the route (the parking page returns).
- Before the next deploy, add to `wrangler.jsonc`: `"workers_dev": true` and `"routes": [{ "pattern": "sanyakhurana.com/*", "zone_name": "sanyakhurana.com" }]`.

## Undo
- A bad later version: `npx --yes wrangler@4 rollback`.
- Hide from search engines: set `"launch": false` in `content/site.json` and deploy.

## Not set up yet
- No contact form (needs Cloudflare storage or email). The page offers email and LinkedIn instead.
- No analytics, Search Console, Google Business Profile or uptime check.
- No Git history or off-Mac backup of this folder.

## Going out without her having read it
Sourced from public pages, not confirmed by her. Easy to change in `content/content.json` and `content/site.json`:
- All wording written in her voice, including the headline and "I take on a small number of things at a time".
- The "A good fit" and "Not for me" lists.
- "Five years a software developer" (from her 2022 article).
- Fractional CTO, mentoring services, Poetry Witch, singing, the song, the books.
- Her email, sanya@monica.in, on the contact and privacy pages.
- The privacy page's promise to delete notes within 12 months unless work follows.

## Redesign published, 5 December 2026
- RK said publish. Worker `sanyakhurana-site`, version `4fd72797-9a18-42e4-98b6-034dd68430ab`; signed out of Cloudflare afterwards.
- `tools/check-live.sh` passed on https://sanyakhurana.com; phone and desktop screenshots checked on the temporary link.
- Undo: files from before the redesign are in `archive/2026-12-05/before-redesign/`; or roll back to the previous Worker version in her Cloudflare dashboard (Workers, Deployments).
- Still for Sanya to confirm: the "poet, singer" wording, the photo (send the original), the email shown openly, the new archive entries.

## Google measurement, 6 December 2026
- GA4 (in RK's Google account for now; add sanya@monica.in as Administrator): account "Sanya Khurana website" (id 418632294), property sanyakhurana.com (id 567528159), web stream, measurement ID G-BN36LCH13T. Data sharing: only "Technical support" on. Enhanced measurement on (default).
- The ID is in `content/site.json` (`ga4Id`) and in the local `dist/` build. NOT yet deployed: needs the next `tools/deploy.sh` (RK signs in as Sanya with wrangler). The tag loads only after a visitor allows analytics.
- After deploy: in GA4 mark `generate_lead` (and contact/LinkedIn clicks) as key events once they appear; link Search Console to GA4.
- Search Console: Domain property sanyakhurana.com verified by a TXT record in her Cloudflare DNS (name @, `google-site-verification=...`). Do not remove it. Sitemap https://sanyakhurana.com/sitemap.xml submitted. Verified in RK's Google account; add sanya@monica.in as Owner too.
- Undo: delete the TXT record in Cloudflare DNS; delete the property in GA4 Admin.
- 6 Dec 2026 (later): sanya@monica.in added as Administrator in GA4 (no notification email sent) and as Owner in Search Console (delegated; RK stays verified owner). Sanya has not been told yet.
- 6 Dec 2026: deployed with the GA4 ID, Worker version 05f5345f-89c7-445f-8130-4dedd711b035; check-live passed; no Google request before consent; Cloudflare signed out. Doc 'Sanya: your website, in one page' shared with her as commenter.

- 7 Dec 2026: Search Console domain property sanyakhurana.com linked to GA4 property 567528159 (web stream sanyakhurana.com). Undo: GA4 Admin > Product links > Search Console links > delete link.
- 7 Dec 2026: GA4 event data retention changed from 2 to 14 months (RK). Undo: Admin > Data collection and modification > Data retention.
- 16 Dec 2026: source committed and pushed to the private repo https://github.com/oldyor/sanyakhurana-site. sanyagithub (her account) invited with write access; admin is not possible on a personal-account repo.
- 16 Dec 2026: transfer of the repository to sanyagithub requested (RK). Pending until she accepts the GitHub email, which lapses after 1 day. After it, set the remote: git remote set-url origin https://github.com/sanyagithub/sanyakhurana-site.git
- 16 Dec 2026: transfer accepted. Owner is sanyagithub; RK (oldyor) has write access. This Mac's remote updated.
