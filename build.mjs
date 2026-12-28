// Builds the site into dist/. No dependencies: run `node build.mjs`.
// `node build.mjs --preview` builds dist-preview/ with unconfirmed items and draft posts, marked.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const PREVIEW = process.argv.includes("--preview");
const OUT = path.join(ROOT, PREVIEW ? "dist-preview" : "dist");
const read = (p) => fs.readFileSync(path.join(ROOT, p), "utf8");
const site = JSON.parse(read("content/site.json"));
const c = JSON.parse(read("content/content.json"));
// launch: RK put the site online with sourced items only, before Sanya's approval. approved: she has approved it.
const indexable = (site.approved || site.launch === true) && !PREVIEW;

const esc = (s) => String(s).replace(/[&<>"]/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[m]);
const live = (items) => items.filter((i) => PREVIEW || i.status !== "pending");
const tag = (i) => (i.status === "pending" ? ' <span class="pending">Needs Sanya\'s confirmation</span>' : "");
const ext = (key, text) => `<a href="${esc(site.links[key])}" rel="noopener">${esc(text)}</a>`;
const abs = (p) => site.url + p;

/* ---------- posts ---------- */
const inline = (s) =>
  esc(s)
    .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+|\/[^)\s]*)\)/g, '<a href="$2">$1</a>')
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/\*([^*]+)\*/g, "<em>$1</em>");

// Width and height from a PNG's header, so the page does not jump while the picture loads.
function pngSize(src) {
  const file = path.join(ROOT, src);
  if (!src.startsWith("/assets/") || !fs.existsSync(file)) throw new Error(`image ${src}: put the file in assets/ and write its path as /assets/name.png`);
  if (!src.endsWith(".png")) return "";
  const b = fs.readFileSync(file);
  return ` width="${b.readUInt32BE(16)}" height="${b.readUInt32BE(20)}"`;
}

function markdown(src) {
  return src.trim().split(/\n{2,}/).map((block) => {
    const img = block.match(/^!\[([^\]]+)\]\(([^)\s]+)\)$/);
    // The picture links to itself, so a phone reader can open it full size.
    if (img) return `<figure><a href="${esc(img[2])}"><img src="${esc(img[2])}" alt="${esc(img[1])}"${pngSize(img[2])}></a></figure>`;
    if (block === "---") return "<hr>";
    if (block.startsWith("### ")) return `<h3>${inline(block.slice(4))}</h3>`;
    if (block.startsWith("## ")) return `<h2>${inline(block.slice(3))}</h2>`;
    if (block.startsWith("- ")) return `<ul>${block.split("\n").map((l) => `<li>${inline(l.replace(/^- /, ""))}</li>`).join("")}</ul>`;
    if (/^1\. /.test(block)) return `<ol>${block.split("\n").map((l) => `<li>${inline(l.replace(/^\d+\. /, ""))}</li>`).join("")}</ol>`;
    if (block.startsWith("> ")) return `<blockquote><p>${inline(block.replace(/^> ?/gm, "").replace(/\n/g, " "))}</p></blockquote>`;
    return `<p>${inline(block.replace(/\n/g, " "))}</p>`;
  }).join("\n");
}

// Markdown files with front matter. Used for journal posts and for pages Sanya adds herself.
function load(dir, required) {
  if (!fs.existsSync(path.join(ROOT, dir))) return [];
  return fs.readdirSync(path.join(ROOT, dir))
    .filter((f) => f.endsWith(".md"))
    .map((f) => {
      const m = read(`${dir}/${f}`).replace(/\r\n/g, "\n").match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
      if (!m) throw new Error(`${f}: front matter missing`);
      const meta = Object.fromEntries(m[1].split("\n").map((l) => {
        const i = l.indexOf(":");
        return [l.slice(0, i).trim(), l.slice(i + 1).trim()];
      }));
      for (const k of required) if (!meta[k]) throw new Error(`${f}: "${k}" missing`);
      const slug = f.slice(0, -3);
      if (!/^[a-z0-9-]+$/.test(slug)) throw new Error(`${f}: file names use only a-z, 0-9 and hyphens (they become the web address)`);
      const lang = meta.lang || "en";
      if (!["en", "de"].includes(lang)) throw new Error(`${f}: lang must be en or de`);
      const draft = meta.draft !== "false";
      if (!draft && /\[Sanya:/.test(m[2])) throw new Error(`${f}: still has a [Sanya: ...] note, so it cannot be published`);
      return { ...meta, lang, draft, slug, html: markdown(m[2]) };
    })
    .filter((p) => PREVIEW || !p.draft);
}

const posts = load("content/posts", ["title", "date", "summary"]).sort((a, b) => b.date.localeCompare(a.date));
for (const p of posts) if (p.image && pngSize(p.image) !== ' width="1200" height="630"') throw new Error(`${p.slug}.md: "image" (the share picture) must be a 1200 x 630 PNG`);

/* ---------- her own pages (content/pages), in English or German ---------- */
const MAIN = ["/", "/build/", "/learn/", "/story/", "/words/", "/research/", "/work-with-me/", "/privacy/"];
const RESERVED = ["build", "learn", "story", "words", "research", "journal", "archive", "work-with-me", "privacy", "assets", "de", "api", "desk", "404"];
const own = load("content/pages", ["title", "summary"]).map((p) => {
  if (RESERVED.includes(p.slug)) throw new Error(`${p.slug}.md: that address is already used by the site`);
  if (p.translates && (p.lang !== "de" || !MAIN.includes(p.translates))) throw new Error(`${p.slug}.md: "translates" is for a German page and one of: ${MAIN.join(" ")}`);
  return { ...p, path: p.lang === "de" ? `/de/${p.slug}/` : `/${p.slug}/` };
});
// hreflang pairs, only where a published (or previewed) translation really exists
const alternates = {};
for (const p of own.filter((x) => x.translates)) {
  if (alternates[p.translates]) throw new Error(`two German pages translate ${p.translates}`);
  alternates[p.translates] = alternates[p.path] = [["en", p.translates], ["de", p.path], ["x-default", p.translates]];
}
const germanPage = own.find((p) => p.lang === "de" && p.translates === "/") || own.find((p) => p.lang === "de");

// Fixed words around a page. The section links stay English because they lead to English pages.
const UI = {
  en: { skip: "Skip to content", menu: "Menu", write: "Write to me", footAsk: "Have something worthwhile in mind?", footLink: "Write to Sanya", topmate: "Book on Topmate", tedx: "TEDx talk", privacy: "Privacy", home: "Home", locale: "en_GB", date: "en-IN" },
  de: { skip: "Zum Inhalt springen", menu: "Menü", write: "Schreiben Sie mir", footAsk: "Haben Sie ein lohnendes Vorhaben?", footLink: "Schreiben Sie Sanya", topmate: "Auf Topmate buchen", tedx: "TEDx-Vortrag (Englisch)", privacy: "Datenschutz (Englisch)", home: "Startseite", locale: "de_DE", date: "de-DE" },
};
const postDate = (p) => new Date(p.date + "T00:00:00Z").toLocaleDateString(UI[p.lang].date, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

/* ---------- the record: every dated event, newest year first ---------- */
const archive = JSON.parse(read("content/archive.json"));
for (const e of archive.entries) {
  if (e.status === "pending") continue;
  if (e.check) throw new Error(`record "${e.title}": answer and empty "check" before confirming it`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(e.added)) throw new Error(`record "${e.title}": set "added" to the date it goes on the site`);
  if (!/\b(19|20)\d\d\b/.test(e.when)) throw new Error(`record "${e.title}": "when" needs a year`);
}
const MONTHS = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];
// Sort key from "when": its last year, then its month if it names one. No year sorts last.
const whenKey = (when) => {
  const years = when.match(/\b(19|20)\d\d\b/g);
  const month = MONTHS.findIndex((m) => when.toLowerCase().includes(m));
  return years ? +years[years.length - 1] * 100 + (month + 1) : -1;
};
const recordYears = [];
for (const e of live(archive.entries).sort((a, b) => whenKey(b.when) - whenKey(a.when))) {
  const year = whenKey(e.when) < 0 ? "Year to confirm" : String(Math.floor(whenKey(e.when) / 100));
  if (recordYears.at(-1)?.year !== year) recordYears.push({ year, entries: [] });
  recordYears.at(-1).entries.push(e);
}

/* ---------- layout ---------- */
const nav = [
  ["/build/", "Build"], ["/learn/", "Learn"], ["/story/", "Story"], ["/words/", "Books"], ["/research/", "Research"],
  ...(posts.length ? [["/journal/", "Journal"]] : []),
];

const person = {
  "@type": "Person",
  "@id": abs("/#sanya"),
  name: site.name,
  url: abs("/"),
  jobTitle: ["Software developer", "Author", "Fractional CTO"],
  address: { "@type": "PostalAddress", addressLocality: site.city, addressCountry: site.country },
  description: "Woman software developer, author and mentor in Delhi NCR. Former Adobe engineer.",
  sameAs: ["linkedin", "topmate", "goodreads", "amazon", "github", "substack"].map((k) => site.links[k]).filter(Boolean),
  knowsAbout: ["Software development", "Technical leadership", "Poetry meter and scansion", "Computational poetics", "Women in technology", "Mentoring"],
  alumniOf: { "@type": "CollegeOrUniversity", name: "Indira Gandhi Delhi Technical University for Women" },
  ...(site.languages.length ? { knowsLanguage: site.languages } : {}),
};

const pages = [];

/* ---------- what the assistant knows (src/agent.js): the text of every public page, cut at its headings ---------- */
const knowledge = [];
function remember(url, title, body) {
  const plain = (h) => h
    .replace(/<\/(p|li|h[1-6]|figure|details|summary|label|blockquote)>/g, "\n").replace(/<[^>]+>/g, "")
    .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&amp;/g, "&")
    .replace(/[^\S\n]+/g, " ").replace(/\s*\n\s*/g, "\n").trim();
  // Leave out the assistant's own box and the scanned line, which are not facts about her work.
  const text = body.replace(/<section[^>]*id="ask"[\s\S]*?<\/section>/, "").replace(/<p class="verse">[\s\S]*?<\/p>/, "")
    .replace(/<summary>([\s\S]*?)<\/summary>/g, "<h3>$1</h3>"); // each question is its own entry
  const trail = [];
  for (const part of text.split(/(?=<h[1-4][ >])/)) {
    const [, level, heading, rest] = part.match(/^<h([1-4])[^>]*>([\s\S]*?)<\/h\1>([\s\S]*)$/) || [0, 1, "", part];
    trail.length = level - 1;
    trail[level - 1] = plain(heading); // so an entry keeps the headings above it, such as its year
    if (plain(rest)) knowledge.push({ url, page: title, heading: trail.filter(Boolean).join(" > "), text: plain(rest) });
  }
}

function page({ path: p, title, seo, description, body, ld = [], crumb, noindex = false, type = "website", lang = "en", image = "/assets/og.png", imageAlt = "", published = "" }) {
  const ui = UI[lang];
  const navLang = lang === "en" ? "" : ' lang="en" hreflang="en"';
  const graph = [person, ...ld];
  if (crumb) graph.push({
    "@type": "BreadcrumbList",
    itemListElement: [[ui.home, "/"], [crumb, p]].map(([name, u], i) => ({ "@type": "ListItem", position: i + 1, name, item: abs(u) })),
  });
  const full = p === "/" ? `${site.name}: ${site.tagline}` : `${seo || title} | ${site.name}`;
  const html = `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(full)}</title>
<meta name="description" content="${esc(description)}">
${!indexable || noindex ? '<meta name="robots" content="noindex, nofollow">' : ""}
<link rel="canonical" href="${abs(p)}">
${site.searchConsoleToken ? `<meta name="google-site-verification" content="${esc(site.searchConsoleToken)}">` : ""}
<meta property="og:type" content="${type}">
<meta property="og:title" content="${esc(full)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${abs(p)}">
<meta property="og:image" content="${abs(image)}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
${imageAlt ? `<meta property="og:image:alt" content="${esc(imageAlt)}">` : ""}
${published ? `<meta property="article:published_time" content="${published}">` : ""}
<meta property="og:site_name" content="${esc(site.name)}">
<meta property="og:locale" content="${ui.locale}">
${(alternates[p] || []).map(([l, u]) => `<link rel="alternate" hreflang="${l}" href="${abs(u)}">`).join("\n")}
${posts.length ? `<link rel="alternate" type="application/rss+xml" title="${esc(site.name)}: Journal" href="${abs("/feed.xml")}">` : ""}
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#ffffff">
<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
<link rel="preload" href="/assets/fonts/alegreya.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/alegreya-sans-400.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/styles.css">
<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c")}</script>
<script src="/assets/main.js" defer></script>
</head>
<body${site.ga4Id && !PREVIEW ? ` data-ga4="${esc(site.ga4Id)}"` : ""}>
<a class="skip" href="#main">${ui.skip}</a>
${PREVIEW ? '<p class="preview-bar">Preview: includes unconfirmed items and drafts. Not the public site.</p>' : ""}
<header class="top">
  <a class="name" href="/">${esc(site.shortName || site.name)}</a>
  <button class="menu-button" type="button" aria-expanded="false" aria-controls="menu">${ui.menu}</button>
  <nav id="menu" aria-label="Main">
    ${nav.map(([h, t]) => `<a href="${h}"${navLang}${p.startsWith(h) ? ' aria-current="page"' : ""}>${t}</a>`).join("")}
    <a class="cta" href="/work-with-me/"${p === "/work-with-me/" ? ' aria-current="page"' : ""}>${ui.write}</a>
  </nav>
</header>
<main id="main">
${body}
</main>
<footer>
  <p class="foot-line">${ui.footAsk} ${site.contactEmail ? `<a href="mailto:${esc(site.contactEmail)}">${esc(site.contactEmail)}</a>` : `<a href="/work-with-me/">${ui.footLink}</a>`}</p>
  <ul>
    <li>${ext("linkedin", "LinkedIn")}</li>
    <li>${ext("topmate", ui.topmate)}</li>
    <li>${ext("tedx", ui.tedx)}</li>
    ${own.filter((x) => x.lang === "en").map((x) => `<li><a href="${x.path}"${navLang}>${esc(x.title)}</a></li>`).join("")}
    ${germanPage && lang === "en" ? `<li><a href="${germanPage.path}" lang="de" hreflang="de">Auf Deutsch</a></li>` : ""}
    <li><a href="/privacy/">${ui.privacy}</a></li>
  </ul>
  <p class="foot-name">${esc(site.name)}, ${esc(site.city)}</p>
</footer>
</body>
</html>
`;
  const file = path.join(OUT, p === "/404/" ? "404.html" : path.join(p, "index.html"));
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html.replace(/\n{2,}/g, "\n"));
  if (!noindex) { pages.push(p); remember(p, title, body); }
}

// One small sign for each side of her: braces, scansion marks, strings, an open book, a circle of people, a heart.
const signs = {
  code: '<path d="M18 8C11 8 15 21 7 24c8 3 4 16 11 16M30 8c7 0 3 13 11 16-8 3-4 16-11 16"/>',
  metre: '<path d="M5 20q7 12 14 0M27 34L39 12"/>',
  song: '<path d="M4 14q10-8 20 0t20 0M4 24q10 8 20 0t20 0M4 34q10-8 20 0t20 0"/>',
  books: '<path d="M24 12C18 7 10 7 5 10v28c5-3 13-3 19 2 6-5 14-5 19-2V10c-5-3-13-3-19 2zm0 0v28"/>',
  leading: '<circle cx="41.0" cy="24.0" r="3.5" fill="currentColor" stroke="none"/><circle cx="36.0" cy="36.0" r="3.5" fill="currentColor" stroke="none"/><circle cx="24.0" cy="41.0" r="3.5" fill="currentColor" stroke="none"/><circle cx="12.0" cy="36.0" r="3.5" fill="currentColor" stroke="none"/><circle cx="7.0" cy="24.0" r="3.5" fill="currentColor" stroke="none"/><circle cx="12.0" cy="12.0" r="3.5" fill="currentColor" stroke="none"/><circle cx="24.0" cy="7.0" r="3.5" fill="currentColor" stroke="none"/><circle cx="36.0" cy="12.0" r="3.5" fill="currentColor" stroke="none"/>',
  mentoring: '<path d="M24 40C12 32 6 25 6 17c0-11 15-12 18-2 3-10 18-9 18 2 0 8-6 15-18 23z"/>',
};
const icon = (id) => `<svg viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${signs[id]}</svg>`;

// The "y" of her first name: a real peacock feather is its long stroke. The letter itself stays in the text.
// Units: 1000 = 1em, baseline at 0. The feather is turned about the foot of its quill, at the letter's tail.
const yMark = `<span class="y"><span class="unseen">y</span><img class="plume" src="/assets/feather-plume.webp" alt="" width="360" height="648"><svg viewBox="0 -480 500 480" aria-hidden="true"><path d="M5-480H140L300-95 252 25Z"/><path d="M375-480H505L215 105Q160 215 75 250Q35 262 20 235Q10 205 45 195Q105 185 150 90Z"/></svg></span>`;
const featherY = (word) => word.includes("y") ? word.split("y").map(esc).join(yMark) : esc(word);

const head = (title, lead) => `<div class="page-head"><h1>${esc(title)}</h1><p class="lead">${esc(lead)}</p></div>`;
const list = (items) => `<ul class="entries">${items.map((i) => `<li><h3>${esc(i.title)}${tag(i)}</h3><p>${esc(i.text)}</p></li>`).join("")}</ul>`;

/* ---------- build ---------- */
// Start from an empty folder, so a page that was removed is not deployed again.
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
fs.cpSync(path.join(ROOT, "assets"), path.join(OUT, "assets"), { recursive: true });
// Unlisted layout demos (/demo1/, /demo2/): copied as they are, not in the sitemap, noindex.
if (fs.existsSync(path.join(ROOT, "demo"))) fs.cpSync(path.join(ROOT, "demo"), OUT, { recursive: true });

const scanned = c.hero.words.map((word, w) =>
  `<span class="word">${word.map(([text, stress, footEnd]) =>
    `<span class="syl ${stress ? "up" : "down"}${footEnd && w < c.hero.words.length - 1 ? " foot" : ""}">${esc(text)}</span>`).join("")}</span>`).join(" ");

const showWhen = (e) => !/^(19|20)\d\d$/.test(e.when.trim());
const recordList = (years) => `<ol class="record">${years.map((y) =>
  `<li><h3 class="year">${esc(y.year)}</h3><ul>${y.entries.map((e) =>
    `<li><h4>${esc(e.title)}${tag(e)}</h4>${showWhen(e) ? `<p class="date">${esc(e.when)}</p>` : ""}<p>${esc(e.text)}${e.url ? ` <a href="${esc(e.url)}" rel="noopener">${esc(e.linkText)}</a>` : ""}</p>${
      PREVIEW && e.check ? `<p class="check-note">Please check: ${esc(e.check)}</p>` : ""}</li>`).join("")}</ul></li>`).join("")}</ol>`;
const record = recordList(recordYears);
// The home page shows only the entries marked "highlight", and links to the full list on the Story page.
const highlights = recordList(recordYears.map((y) => ({ ...y, entries: y.entries.filter((e) => e.highlight) })).filter((y) => y.entries.length));

page({
  path: "/", title: "Home",
  description: "Sanya Khurana is a woman software developer, author and mentor in Delhi NCR: former Adobe engineer, Lean In India co-founder, TEDx speaker, building Poetcraft.",
  ld: [
    { "@type": "ProfilePage", url: abs("/"), mainEntity: { "@id": abs("/#sanya") } },
    { "@type": "FAQPage", mainEntity: live(c.faq).map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
  ],
  body: `<section class="hero">
  <div class="hero-words">
    <h1><span>${featherY(site.shortName || site.name)}</span></h1>
    <p class="who">${esc(c.hero.who)}</p>
    <div class="line-block">
    <p class="verse"><span class="unseen">${esc(c.hero.line)}</span><span aria-hidden="true">${scanned}</span></p>
    <button class="hear" type="button" hidden>Hear the beat</button>
    <p class="scan-note">${esc(c.hero.note)}</p>
    </div>
    <div class="reach">
      ${site.photo ? `<img class="portrait" src="${esc(site.photo)}" alt="${esc(site.photoAlt)}" width="200" height="200">` : ""}
      ${site.contactEmail ? `<p class="mail"><span>Write to me</span><a href="mailto:${esc(site.contactEmail)}">${esc(site.contactEmail)}</a></p>` : `<p class="mail"><a href="/work-with-me/">Write to me</a></p>`}
    </div>
  </div>
</section>
<section class="band voices"><h2>${esc(c.hero.promise)}</h2>
  <ul>${c.voices.map((v) => `<li class="${v.id}">${icon(v.id)}<h3>${esc(v.title)}</h3><p>${esc(v.text)} ${ext(v.link, v.linkText)}</p></li>`).join("")}</ul>
</section>
<section class="band" id="started"><h2>What I’ve started</h2>
  <ul class="started">${live(c.started).map((x) => `<li><h3>${esc(x.title)}${tag(x)}</h3><p>${esc(x.text)} ${ext(x.link, x.linkText)}</p></li>`).join("")}</ul>
</section>
<section class="band"><h2>On the record</h2>${highlights}<p><a href="/story/#record">See the full record</a></p></section>
<section class="say">
  <blockquote><p>“Assume you’re qualified. Don’t underplay your hand.”</p><footer>Sanya, to women applying for roles, in ${ext("adobeStory", "Adobe Life, 2018")}</footer></blockquote>
</section>
<section class="paths"><h2>Three good reasons to write</h2>
  <ul>${c.paths.map((x) => `<li><h3><a href="${x.href}">${esc(x.title)}</a></h3><p>${esc(x.text)}</p></li>`).join("")}</ul>
</section>
${c.testimonials.length ? `<section class="band"><h2>What people say</h2>${c.testimonials.map((t) => `<blockquote><p>${esc(t.quote)}</p><footer>${esc(t.by)}</footer></blockquote>`).join("")}</section>` : ""}
<section class="band"><h2>Questions</h2>${live(c.faq).map((f) => `<details><summary>${esc(f.q)}${tag(f)}</summary><p>${esc(f.a)}</p></details>`).join("")}</section>`,
});

const projects = live(c.projects);
// The assistant's chat box. Hidden until assets/agent.js runs, because it needs JavaScript.
const askBox = `<section class="band" id="ask" hidden><h2>Ask about my work</h2>
<p>An AI assistant searches this website and answers from what it finds. It can make mistakes, so check the pages it links to. <a href="/privacy/">How questions are handled</a></p>
<p class="examples">${["What did Sanya do at Adobe?", "What is Poetcraft?", "How can I work with Sanya?"].map((q) => `<button class="hear" type="button">${q}</button>`).join(" ")}</p>
<div class="chat" role="log" aria-label="Conversation"></div>
<p class="limit" hidden>You have used your 5 questions. For anything more, please write me an email: <a href="mailto:${esc(site.contactEmail)}">${esc(site.contactEmail)}</a></p>
<form class="ask"><label for="question">Your question</label><input id="question" name="question" required maxlength="300" autocomplete="off"><button class="button" type="submit">Ask</button></form>
<script src="/assets/agent.js" defer></script>
</section>`;
const service = (name, description) => ({
  "@type": "Service", name, description, provider: { "@id": abs("/#sanya") },
  ...(site.areaServed.length ? { areaServed: site.areaServed } : {}),
});
page({
  path: "/build/", title: "Build", seo: "Woman developer for startup MVPs, Fractional CTO", crumb: "Build",
  description: "Product first versions and Fractional CTO work for startups with Sanya Khurana, a woman software developer and former Adobe engineer.",
  ld: live(c.services).map((s) => service(s.title, s.text)),
  body: `${head("Build with me", "Bring a real problem. We work out what is worth building, then build the smallest version that proves it.")}
<section class="band"><h2>What I take on</h2>${list(live(c.services))}</section>
${projects.length ? `<section class="band"><h2>Work</h2>${list(projects)}</section>` : ""}
${askBox}
<section class="band"><h2>Where I learned the craft</h2><p class="intro">${esc(c.adobe.intro)}</p>${list(live(c.adobe.work))}<p>${esc(c.adobe.growth)} ${ext("adobeStory", "Adobe's own account")}</p><h3>Then, product</h3><p>${esc(c.adobe.after)}</p><h3>What I build with</h3><p>${esc(c.adobe.stack)}</p><p><a class="button" href="/work-with-me/?about=build">Tell me about your project</a></p></section>`,
});

const workshops = live(c.workshops);
page({
  path: "/learn/", title: "Learn", seo: "Mentoring for women in tech", crumb: "Learn",
  ld: c.teaching.map((s) => service(s.title, s.text)),
  description: "Mentoring, career guidance and interview preparation for women, girls and students, with Sanya Khurana.",
  body: `${head("Learn with me", "Honest guidance for women and girls who want to grow in technology, work or poetry, wherever they live.")}
<section class="band"><h2>Mentoring</h2>${list(c.teaching)}<p>${ext("topmate", "See times on Topmate")}</p></section>
${workshops.length ? `<section class="band"><h2>Groups and classes</h2>${list(workshops)}</section>` : ""}
<section class="band note"><h2>If you are under 18</h2><p>Please ask a parent, guardian or school to write on your behalf, and to join any session.</p><p><a class="button" href="/work-with-me/?about=learn">Ask about mentoring</a></p></section>`,
});

page({
  path: "/story/", title: "Story", seo: "A woman coder's story: Adobe to Lean In India", crumb: "Story",
  description: "How Sanya Khurana went from a Grace Hopper India scholarship to Adobe, Lean In India, a TEDx talk and Poetcraft.",
  body: `${head("Story", "A girl who loved maths and code was told they weren't for her. She kept going, and started making room for others.")}
<section class="prose">
<p>While studying for a Master of Computer Applications at Indira Gandhi Delhi Technical University for Women, Sanya received a scholarship to GHCI, the Grace Hopper Celebration India, in 2015. A meeting there led to an internship at Adobe in Noida in 2016, and a full-time job there in 2017. Working on Adobe Sign and Document Cloud, she was promoted twice in three years, to Computer Scientist in 2020. She left Adobe in 2022, trained in product management with Upraised, and then interned as a product manager at Atlan.</p>
<p>In 2014 her father gave her Sheryl Sandberg's book <i>Lean In</i>. It led her to start a circle on campus, and then to co-found Lean In India, an independent organisation affiliated with LeanIn.Org, so that women could start circles of their own.</p>
<p>She writes, speaks and sings Hindustani classical music. Today she is building Poetcraft with the poet Annie Finch, and is co-director of the ${ext("poetryWitch", "Poetry Witch community")}.</p>
</section>
<section class="band" id="record"><h2>On the record</h2>${record}</section>`,
});

page({
  path: "/words/", title: "Books and talks", seo: "Books, poetry and TEDx talk", crumb: "Books",
  description: "Books by Sanya Khurana, One Action and Dark Clouds, and her TEDx talk.",
  ld: c.books.map((b) => ({ "@type": "Book", name: b.title, author: { "@id": abs("/#sanya") }, ...(b.year ? { datePublished: b.year } : {}) })),
  body: `${head("Books and talks", "Writing about ambition, and about the weather inside.")}
<section class="band"><h2>Books</h2><ul class="entries">${c.books.map((b) => `<li><h3>${esc(b.title)}</h3><p>${b.year ? esc(b.year) + ". " : ""}${esc(b.text)} ${ext(b.link, b.linkText)}</p></li>`).join("")}</ul></section>
<section class="band"><h2>Talk</h2><p>“Only a dead fish go with the flow”, TEDxJUET, 2018. ${ext("tedx", "Watch on YouTube")}</p></section>`,
});

page({
  path: "/research/", title: "Research", seo: "Poetry meter and computational scansion research", crumb: "Research",
  description: "Computational scansion: Sanya Khurana's research and building work on Poetcraft with poet Annie Finch.",
  ld: [{ "@type": "ResearchProject", name: "Poetcraft", description: "Computational scansion of English poetic meter. In development.", member: { "@id": abs("/#sanya") } }],
  body: `${head("Research", "Can a machine learn to hear a line of poetry well enough to help someone write one?")}
<section class="prose">
<h2>Poetcraft</h2>
<p>Poetcraft studies metrical scansion in English verse and turns it into an app for learning meter. Sanya is building it with the poet Annie Finch, whose scansion principles guide it. It is in development.</p>
<p>${ext("scansionPost", "Read Sanya's essay on what scansion taught her")}</p>
${live(c.research).map((r) => `<h2>${esc(r.title)}${tag(r)}</h2><p>${esc(r.text)}</p>`).join("")}
<h2>Collaborating</h2>
<p>Sanya is interested in research where language, learning and software meet. If you have a clear question and think she can help, <a href="/work-with-me/?about=research">tell her about it</a>.</p>
</section>`,
});

if (posts.length) {
  page({
    path: "/journal/", title: "Journal", seo: "Journal: code, poetry meter and women in tech", crumb: "Journal",
    description: "Notes by Sanya Khurana on building with AI, poetry meter, and women learning together.",
    body: `${head("Journal", "Notes on building, learning and listening.")}
<section class="band"><ul class="entries">${posts.map((p) => `<li lang="${p.lang}"><h2><a href="/journal/${p.slug}/">${esc(p.title)}</a>${p.draft ? ' <span class="pending">Draft</span>' : ""}</h2><p>${esc(p.summary)}</p></li>`).join("")}</ul></section>`,
  });
  for (const p of posts) page({
    path: `/journal/${p.slug}/`, title: p.title, crumb: p.title, type: "article", description: p.summary, lang: p.lang, image: p.image, imageAlt: p.imageAlt, published: p.date,
    ld: [{ "@type": "BlogPosting", headline: p.title, datePublished: p.date, dateModified: p.updated || p.date, image: abs(p.image || "/assets/og.png"), inLanguage: p.lang, description: p.summary, author: { "@id": abs("/#sanya") }, mainEntityOfPage: abs(`/journal/${p.slug}/`) }],
    body: `<article class="prose">${head(p.title, p.summary)}<p class="date">${postDate(p)}${p.series ? ` · ${esc(p.series)}` : ""}</p>${p.html}</article>`,
  });
}

// The form needs storage or email set up on Cloudflare first. Until then (form: false) the page offers direct ways to write.
const enquiryForm = `<form class="enquiry" action="/api/enquiry" method="post">
  <label>Your name <input name="name" autocomplete="name" required maxlength="100"></label>
  <label>Your email <input name="email" type="email" autocomplete="email" required maxlength="200"></label>
  <label><span>Organisation or school <span class="hint">or "none"</span></span> <input name="organisation" required maxlength="150"></label>
  <label>This is about
    <select name="about" required>
      <option value="">Choose one</option>
      <option value="build">Building something</option>
      <option value="learn">Mentoring or learning</option>
      <option value="speak">A talk or workshop</option>
      <option value="research">Research</option>
      <option value="creative">A creative collaboration</option>
    </select>
  </label>
  <label>What do you have in mind, and who is it for? <textarea name="message" rows="7" required minlength="60" maxlength="4000"></textarea></label>
  <label><span>Timing and budget <span class="hint">optional</span></span> <input name="budget" maxlength="200"></label>
  <label class="trap" aria-hidden="true">Leave empty <input name="website" tabindex="-1" autocomplete="off"></label>
  ${site.turnstileSiteKey ? `<div class="cf-turnstile" data-sitekey="${esc(site.turnstileSiteKey)}"></div><script src="https://challenges.cloudflare.com/turnstile/v0/api.js" async defer></script>` : ""}
  <label class="check"><input type="checkbox" name="consent" value="yes" required> <span>Sanya may use these details to reply to me. <a href="/privacy/">How they are handled</a></span></label>
  <button class="button" type="submit">Send note</button>
  <p class="status" role="status" aria-live="polite"></p>
</form>`;
const directContact = `<div class="direct">
  ${site.contactEmail ? `<p>Email me:</p><p class="address"><a href="mailto:${esc(site.contactEmail)}">${esc(site.contactEmail)}</a></p>` : ""}
  <p>It helps if you say who you are, your organisation or school, what you have in mind and who it is for.</p>
  <p>You can also ${ext("linkedin", "message me on LinkedIn")}.</p>
</div>`;

page({
  path: "/work-with-me/", title: "Write to me", crumb: "Write to me",
  description: "Write to Sanya Khurana about a project, mentoring, a talk or a research collaboration.",
  body: `${head("Write to me", "I take on a small number of things at a time, so I can do them properly. Tell me who you are and what you have in mind.")}
<div class="split">
${site.form ? enquiryForm : directContact}
<aside>
  <h2>A good fit</h2><ul>${c.fit.yes.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
  <h2>Not for me</h2><ul>${c.fit.no.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
  <p>For a short mentoring call, you can also ${ext("topmate", "book on Topmate")}.</p>
</aside>
</div>`,
});

page({
  path: "/privacy/", title: "Privacy", crumb: "Privacy",
  description: "What this site collects and how it is used.",
  body: `${head("Privacy", "What this site collects, and what it is used for.")}
<section class="prose">
<h2>When you ${site.form ? "send a note" : "write to me"}</h2>
<p>${site.form ? "The form collects your name, email, organisation, subject, message and, if you add it, timing and budget." : "This site has no form. If you email or message me, I receive your address or profile and what you write."} It is used only to read and answer your note. It is not sold or added to a mailing list.</p>
<h2>When you ask the assistant</h2>
<p>Questions typed into the AI assistant on the <a href="/build/#ask">Build page</a> are sent to Cloudflare, where an open source AI model writes the answer. This site does not save the questions or answers. Your browser remembers only how many you have asked, because each visitor has 5. Your IP address is used briefly to limit how many questions one visitor can send. Please leave out private details.</p>
<h2>Who is responsible</h2>
<p>Sanya Khurana, ${esc(site.city)}, India, decides how these details are used.${site.privacyEmail ? ` Privacy questions: <a href="mailto:${esc(site.privacyEmail)}">${esc(site.privacyEmail)}</a>.` : ""}</p>
<h2>Why it may be used</h2>
<p>Your note is used because you asked to be answered${site.form ? " and agreed to that on the form" : ""}. Analytics, where offered, is used only with your consent. You can withdraw consent at any time.</p>
<h2>Who processes it</h2>
<p>The site is hosted on Cloudflare, which processes requests${site.form ? " and delivers or stores your note" : ". Email is handled by Google, and messages and bookings by LinkedIn and Topmate under their own policies"}. These services, and Sanya in India, may handle your details outside your own country, including outside the UK and the European Union. Fonts are served from this site, so no font company sees your visit.</p>
${site.ga4Id ? '<h2>Analytics</h2><p>Google Analytics loads only if you accept it. You can decline and use the whole site.</p><p><button type="button" class="button quiet" data-reset-analytics>Change my analytics choice</button></p>' : "<h2>Analytics and cookies</h2><p>This site sets no analytics or advertising cookies.</p>"}
<h2>Your choices</h2>
<p>You can ask to see, correct, delete, restrict or receive a copy of what you sent, object to its use, or withdraw your consent, by writing ${site.form ? 'through the <a href="/work-with-me/">form</a>' : 'to the address above or through <a href="/work-with-me/">Write to me</a>'}. Notes are deleted within 12 months unless work follows.</p>
<p>If you are in the UK or the European Union, you can also complain to your data protection authority.</p>
<h2>Children</h2>
<p>If you are under 18, a parent or guardian should write for you.</p>
</section>`,
});

page({
  path: "/404/", title: "Page not found", noindex: true,
  description: "This page does not exist.",
  body: `${head("This page isn't here", "The address may have changed. Start again from the home page.")}<section class="prose"><p><a class="button" href="/">Go to the home page</a></p></section>`,
});


for (const p of own) page({
  path: p.path, title: p.title, crumb: p.title, lang: p.lang, description: p.summary,
  ld: [{ "@type": "WebPage", name: p.title, url: abs(p.path), inLanguage: p.lang, description: p.summary, about: { "@id": abs("/#sanya") }, ...(p.updated ? { dateModified: p.updated } : {}) }],
  body: `<article class="prose">${head(p.title, p.summary)}${p.draft ? '<p class="pending">Draft</p>' : ""}${p.html}</article>`,
});

/* ---------- crawler files ---------- */
const write = (f, s) => fs.writeFileSync(path.join(OUT, f), s);
write("robots.txt", indexable ? `User-agent: *\nAllow: /\nSitemap: ${abs("/sitemap.xml")}\n` : "User-agent: *\nDisallow: /\n");
if (indexable && site.indexNowKey) write(`${site.indexNowKey}.txt`, site.indexNowKey);
write("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map((p) => { const post = posts.find((x) => p === `/journal/${x.slug}/`); const mod = post ? post.updated || post.date : own.find((x) => x.path === p)?.updated; return `<url><loc>${abs(p)}</loc>${mod ? `<lastmod>${mod}</lastmod>` : ""}</url>`; }).join("\n")}\n</urlset>\n`);
write("knowledge.json", JSON.stringify(knowledge));
write("llms.txt", `# ${site.name}

> ${c.faq[0].a}

## Pages
${nav.map(([h, t]) => `- [${t}](${abs(h)})`).join("\n")}
- [Write to me](${abs("/work-with-me/")}): the way to contact her

${own.length ? `${own.map((p) => `- [${p.title}](${abs(p.path)})${p.lang === "de" ? " (German)" : ""}: ${p.summary}`).join("\n")}\n` : ""}
## Questions
${live(c.faq).map((f) => `- ${f.q} ${f.a}`).join("\n")}

${posts.length ? `## Journal\n${posts.map((p) => `- [${p.title}](${abs(`/journal/${p.slug}/`)}): ${p.summary}`).join("\n")}\n\n` : ""}## Sources
- [Adobe Life story, 2018](${site.links.adobeStory})
- [TEDx talk](${site.links.tedx})
- [Essay on scansion and Poetcraft](${site.links.scansionPost})
- [LinkedIn](${site.links.linkedin})
`);
if (posts.length) write("feed.xml", `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel><title>${esc(site.name)}: Journal</title><link>${abs("/journal/")}</link><description>Notes on code, poetry meter and women learning together.</description>
${posts.map((p) => `<item><title>${esc(p.title)}</title><link>${abs(`/journal/${p.slug}/`)}</link><guid>${abs(`/journal/${p.slug}/`)}</guid><pubDate>${new Date(p.date + "T00:00:00Z").toUTCString()}</pubDate><description>${esc(p.summary)}</description></item>`).join("\n")}
</channel></rss>
`);
write("_headers", `/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  X-Frame-Options: DENY
  Permissions-Policy: camera=(), microphone=(), geolocation=()
  Content-Security-Policy: default-src 'self'; script-src 'self' https://challenges.cloudflare.com https://www.googletagmanager.com; style-src 'self'; font-src 'self'; img-src 'self' data: https://*.google-analytics.com https://www.googletagmanager.com; connect-src 'self' https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com; frame-src https://challenges.cloudflare.com; base-uri 'self'; form-action 'self'; frame-ancestors 'none'
/demo1/*
  ! Content-Security-Policy
  Content-Security-Policy: default-src 'self'; script-src 'self' https://challenges.cloudflare.com https://www.googletagmanager.com; style-src 'self'; font-src 'self'; img-src 'self' data: https://i.ytimg.com https://*.google-analytics.com https://www.googletagmanager.com; connect-src 'self' https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com; frame-src https://www.instagram.com https://www.youtube-nocookie.com; base-uri 'self'; form-action 'self'; frame-ancestors 'none'
/demo2/*
  ! Content-Security-Policy
  Content-Security-Policy: default-src 'self'; script-src 'self' https://challenges.cloudflare.com https://www.googletagmanager.com; style-src 'self'; font-src 'self'; img-src 'self' data: https://*.google-analytics.com https://www.googletagmanager.com; connect-src 'self' https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com; frame-src https://www.instagram.com; base-uri 'self'; form-action 'self'; frame-ancestors 'none'
`);

console.log(`${PREVIEW ? "Preview" : "Public"} build: ${pages.length} pages, ${posts.length} posts, indexable: ${indexable} -> ${path.relative(ROOT, OUT)}/`);
