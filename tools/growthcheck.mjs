#!/usr/bin/env node
// Weekly growth check for the LIVE site. Read-only: it only fetches public pages.
//   node tools/growthcheck.mjs            (checks https://sanyakhurana.com)
//   node tools/growthcheck.mjs --json     (machine-readable)
// It checks what we control: titles, descriptions, headings, canonical, schema, FAQ,
// llms.txt, robots, sitemap, internal links, images. It cannot see rankings or AI answers:
// those come from Search Console and GA4 (read by hand, see GROWTH.md, "Weekly read").
// Asks Cloudflare's resolver directly, so an old cached address on this Mac cannot fool it.
import https from "node:https";
import dns from "node:dns";

const HOST = "sanyakhurana.com";
const BASE = `https://${HOST}`;
const JSON_OUT = process.argv.includes("--json");
const resolver = new dns.Resolver();
resolver.setServers(["1.1.1.1"]);
const lookup = (name, opts, cb) => {
  resolver.resolve4(name, (err, addrs) => {
    if (err) return cb(err);
    if (opts && opts.all) return cb(null, addrs.map((address) => ({ address, family: 4 })));
    cb(null, addrs[0], 4);
  });
};

function get(url, { redirect = false } = {}) {
  return new Promise((resolve) => {
    const req = https.get(url, { lookup, timeout: 20000, headers: { "user-agent": "growthcheck/1 (own-site check)" } }, (res) => {
      let body = "";
      res.setEncoding("utf8");
      res.on("data", (d) => (body += d));
      res.on("end", () => resolve({ status: res.statusCode, headers: res.headers, body }));
    });
    req.on("timeout", () => { req.destroy(); resolve({ status: 0, headers: {}, body: "" }); });
    req.on("error", () => resolve({ status: 0, headers: {}, body: "" }));
  });
}

const results = []; // { level: "FAIL"|"WARN"|"OK", where, msg }
const add = (level, where, msg) => results.push({ level, where, msg });

const sm = await get(`${BASE}/sitemap.xml`);
if (sm.status !== 200) { add("FAIL", "sitemap.xml", `status ${sm.status}`); finish(); }
const urls = [...sm.body.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
add(urls.length ? "OK" : "FAIL", "sitemap.xml", `${urls.length} pages listed`);

const robots = await get(`${BASE}/robots.txt`);
add(/^Allow: \//m.test(robots.body) && /Sitemap:/i.test(robots.body) ? "OK" : "FAIL", "robots.txt", "allows crawling and names the sitemap");
for (const bot of ["GPTBot", "ClaudeBot", "PerplexityBot", "Google-Extended"]) {
  if (new RegExp(`User-agent:\\s*${bot}[\\s\\S]*?Disallow:\\s*/\\s*$`, "mi").test(robots.body)) add("WARN", "robots.txt", `${bot} is blocked (AI answers cannot use the site)`);
}

const llms = await get(`${BASE}/llms.txt`);
if (llms.status !== 200) add("FAIL", "llms.txt", `status ${llms.status}`);
else {
  const links = [...llms.body.matchAll(/\]\((https:\/\/sanyakhurana\.com[^)]*)\)/g)].map((m) => m[1]);
  let dead = 0;
  for (const l of links) if ((await get(l)).status !== 200) { dead++; add("FAIL", "llms.txt", `dead link ${l}`); }
  add(dead ? "FAIL" : "OK", "llms.txt", `present, ${links.length} links, ${dead} dead`);
}

const titles = new Map(), descs = new Map();
const text = (h) => h.replace(/<(script|style)[\s\S]*?<\/\1>/g, "").replace(/<[^>]+>/g, " ").replace(/&[a-z#0-9]+;/gi, " ").replace(/\s+/g, " ").trim();
const types = (o, out = []) => {
  if (Array.isArray(o)) o.forEach((v) => types(v, out));
  else if (o && typeof o === "object") { if (o["@type"]) out.push(...[].concat(o["@type"])); Object.values(o).forEach((v) => types(v, out)); }
  return out;
};
const pageInfo = [];
for (const u of urls) {
  const p = new URL(u).pathname;
  const r = await get(u);
  if (r.status !== 200) { add("FAIL", p, `status ${r.status}`); continue; }
  const h = r.body;
  const title = (h.match(/<title>([^<]*)<\/title>/) || [])[1] || "";
  const desc = (h.match(/<meta name="description" content="([^"]*)"/) || [])[1] || "";
  const h1s = (h.match(/<h1[\s>]/g) || []).length;
  const canon = (h.match(/<link rel="canonical" href="([^"]*)"/) || [])[1];
  const main = (h.match(/<main[\s\S]*<\/main>/) || [h])[0];
  const words = text(main).split(" ").filter(Boolean).length;
  if (!title) add("FAIL", p, "no title"); else if (title.length > 70) add("WARN", p, `title is ${title.length} characters`);
  if (titles.has(title)) add("FAIL", p, `same title as ${titles.get(title)}`); titles.set(title, p);
  if (!desc) add("FAIL", p, "no meta description"); else if (desc.length < 70 || desc.length > 170) add("WARN", p, `description is ${desc.length} characters`);
  if (descs.has(desc)) add("FAIL", p, `same description as ${descs.get(desc)}`); descs.set(desc, p);
  if (h1s !== 1) add("FAIL", p, `${h1s} h1 headings`);
  if (canon !== u) add("FAIL", p, `canonical is ${canon}`);
  if (!/property="og:title"/.test(h) || !/name="twitter:card"/.test(h)) add("WARN", p, "sharing tags missing");
  if (/noindex/.test(h)) add("FAIL", p, "says noindex");
  const imgs = [...h.matchAll(/<img\b[^>]*>/g)].filter((m) => !/\balt=/.test(m[0])).length;
  if (imgs) add("FAIL", p, `${imgs} image(s) without alt text`);
  const ld = [...h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  let t = [];
  if (!ld.length) add("FAIL", p, "no structured data");
  for (const m of ld) { try { t = types(JSON.parse(m[1])); } catch { add("FAIL", p, "structured data is not valid JSON"); } }
  if (t.includes("Person")) {
    const person = ld.map((m) => { try { return JSON.parse(m[1]); } catch { return null; } }).filter(Boolean).flatMap((o) => o["@graph"] || [o]).find((o) => o["@type"] === "Person");
    if (person && (person.sameAs || []).length < 2) add("WARN", p, "Person has fewer than 2 sameAs links");
  } else add("WARN", p, "no Person in structured data");
  if (u === `${BASE}/` && !t.includes("FAQPage")) add("WARN", p, "home page has no FAQ markup");
  if (words < 120 && !/archive|privacy/.test(p)) add("WARN", p, `thin page: ${words} words`);
  // internal links
  const hrefs = [...new Set([...h.matchAll(/<a [^>]*href="(\/[^"#?]*)"/g)].map((m) => m[1]))];
  for (const href of hrefs) {
    if (/\.(css|js|png|jpg|webp|svg|woff2|txt|xml)$/.test(href)) continue;
    if (!urls.includes(BASE + href) && (await get(BASE + href)).status !== 200) add("FAIL", p, `broken internal link ${href}`);
  }
  pageInfo.push({ p, words, schema: [...new Set(t)].join(",") });
}
// anything published that is not in the sitemap is invisible to search; anything draft must not be live
for (const bad of ["/journal/how-to-scan-iambic-pentameter/"]) {
  if ((await get(BASE + bad)).status === 200) add("FAIL", bad, "an unapproved draft is live");
}
add("OK", "pages", `${pageInfo.length} pages read; thinnest ${Math.min(...pageInfo.map((x) => x.words))} words`);
const hasJournal = urls.some((u) => u.includes("/journal/"));
add(hasJournal ? "OK" : "WARN", "content", hasJournal ? "articles are published" : "no articles published yet: nothing to be found for topic searches");
finish();

function finish() {
  const order = { FAIL: 0, WARN: 1, OK: 2 };
  results.sort((a, b) => order[a.level] - order[b.level]);
  if (JSON_OUT) console.log(JSON.stringify(results, null, 1));
  else {
    console.log(`Growth check, ${new Date().toISOString().slice(0, 10)}, ${BASE}`);
    for (const r of results) console.log(`${r.level.padEnd(4)}  ${r.where}  ${r.msg}`);
    const c = (l) => results.filter((r) => r.level === l).length;
    console.log(`\n${c("FAIL")} fail, ${c("WARN")} warn, ${c("OK")} ok`);
  }
  process.exit(results.some((r) => r.level === "FAIL") ? 1 : 0);
}
