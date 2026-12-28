// Builds both versions and checks them, then exercises the enquiry handler with fake bindings.
// Sends nothing to anyone.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { NOT_FOUND, search } from "./src/agent.js";
import worker from "./src/worker.js";

const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
const step = async (name, fn) => {
  try { await fn(); console.log("PASS", name); }
  catch (e) { console.log("FAIL", name, "-", e.message); process.exit(1); }
};

await step("public and preview builds run", () => {
  execFileSync("node", ["build.mjs"]);
  execFileSync("node", ["build.mjs", "--preview"]);
});

const html = walk("dist").filter((f) => f.endsWith(".html"));
await step("no unconfirmed item or draft in the public build", () => {
  for (const f of html) assert.doesNotMatch(fs.readFileSync(f, "utf8"), /class="pending"|\[Sanya:|preview-bar/, f);
});
await step("claims without proof are absent", () => {
  const all = html.map((f) => fs.readFileSync(f, "utf8")).join(" ");
  assert.doesNotMatch(all, /Susan Cain|hackathon winner|won (a|the) hackathon|friend of|34 years|\+91/i);
});
await step("every page has one h1, a description, canonical and valid JSON-LD", () => {
  for (const f of html) {
    const s = fs.readFileSync(f, "utf8");
    assert.equal((s.match(/<h1[ >]/g) || []).length, 1, f + " h1");
    assert.match(s, /<meta name="description" content="[^"]{20,}/, f);
    assert.match(s, /rel="canonical"/, f);
    JSON.parse(s.match(/application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
  }
});
await step("internal links and assets resolve", () => {
  for (const root of ["dist", "dist-preview"]) {
    for (const f of walk(root).filter((f) => f.endsWith(".html"))) {
      for (const [, url] of fs.readFileSync(f, "utf8").matchAll(/(?:href|src)="(\/[^"?#]*)/g)) {
        const target = path.join(root, url.endsWith("/") ? url + "index.html" : url);
        assert.ok(fs.existsSync(target), `${f} -> ${url}`);
      }
    }
  }
});
await step("fonts come from this site only", () => {
  const files = [...html, "dist/assets/styles.css", "dist/_headers"].map((f) => fs.readFileSync(f, "utf8")).join(" ");
  assert.doesNotMatch(files, /fonts\.(googleapis|gstatic)/);
  for (const [, u] of fs.readFileSync("dist/assets/styles.css", "utf8").matchAll(/url\("(\/[^"]+)"\)/g)) assert.ok(fs.existsSync("dist" + u), u);
});
await step("the Story page shows every confirmed entry, the home page the highlights, newest first, and notes never go public", () => {
  const data = JSON.parse(fs.readFileSync("content/archive.json"));
  const all = html.map((f) => fs.readFileSync(f, "utf8")).join(" ");
  assert.doesNotMatch(all, /check-note|Please check:/);
  assert.ok(!all.includes('href="/archive/'));
  const home = fs.readFileSync("dist/story/index.html", "utf8");
  const shown = data.entries.filter((e) => e.status !== "pending");
  const front = fs.readFileSync("dist/index.html", "utf8");
  const h4s = (t) => [...t.matchAll(/<h4>/g)].length;
  assert.equal(h4s(front), shown.filter((e) => e.highlight).length, "home shows only the highlights");
  assert.ok(front.includes('href="/story/#record"'));
  const esc = (t) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  for (const e of shown) assert.ok(home.includes(`<h4>${esc(e.title)}`), e.title);
  const years = [...home.matchAll(/<h3 class="year">(\d{4})<\/h3>/g)].map((m) => +m[1]);
  assert.deepEqual(years, [...years].sort((a, b) => b - a));
});
await step("she can add pages and posts, in English or German", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "sanya-site-"));
  for (const f of ["build.mjs", "content", "assets"]) fs.cpSync(f, path.join(dir, f), { recursive: true });
  const md = (extra) => `---\ntitle: Testseite\nsummary: Nur ein Test der Technik.\nlang: de\n${extra}\n---\nHallo.\n`;
  fs.writeFileSync(path.join(dir, "content/pages/ueber-mich.md"), md("translates: /story/\ndraft: false"));
  fs.writeFileSync(path.join(dir, "content/pages/entwurf.md"), md("draft: true"));
  fs.writeFileSync(path.join(dir, "content/posts/test-de.md"), md("date: 2026-12-05\ndraft: false"));
  const build = () => execFileSync("node", [path.join(dir, "build.mjs")], { stdio: "pipe" });
  build();
  const out = (p) => fs.readFileSync(path.join(dir, "dist", p), "utf8");
  const de = out("de/ueber-mich/index.html");
  assert.match(de, /<html lang="de">/);
  assert.match(de, /Zum Inhalt springen/);
  assert.match(de, /hreflang="en" href="[^"]+\/story\/"/);
  assert.match(out("story/index.html"), /hreflang="de" href="[^"]+\/de\/ueber-mich\/"/);
  assert.match(out("journal/test-de/index.html"), /5\. Dezember 2026/);
  assert.ok(!fs.existsSync(path.join(dir, "dist/de/entwurf")), "draft page went public");
  assert.match(out("sitemap.xml"), /\/de\/ueber-mich\//);
  fs.writeFileSync(path.join(dir, "content/pages/story.md"), md("draft: false"));
  assert.throws(build, /already used/);
});
await step("German drafts stay private, and IndexNow waits for approval", () => {
  assert.ok(!fs.existsSync("dist/de"), "German draft is public");
  assert.ok(fs.existsSync("dist-preview/de/ueber-mich/index.html"));
  const cfg = JSON.parse(fs.readFileSync("content/site.json")); const approved = cfg.approved || cfg.launch; const { indexNowKey } = cfg;
  assert.match(indexNowKey, /^[a-zA-Z0-9-]{8,128}$/);
  if (!approved) {
    assert.ok(!fs.existsSync(`dist/${indexNowKey}.txt`));
    assert.match(execFileSync("node", ["tools/indexnow.mjs"]).toString(), /Skipped/);
  }
});
await step("page titles are unique", () => {
  const titles = html.map((f) => fs.readFileSync(f, "utf8").match(/<title>(.*?)<\/title>/)[1]);
  assert.equal(new Set(titles).size, titles.length);
});
await step("public pages carry no drafts, and the contact page matches the setup", () => {
  const cfg = JSON.parse(fs.readFileSync("content/site.json"));
  for (const f of fs.readdirSync("dist", { recursive: true }).filter((x) => x.endsWith(".html"))) {
    const html = fs.readFileSync(`dist/${f}`, "utf8");
    assert.ok(!/\[Sanya:|class="pending"|check-note|preview-bar/.test(html), f);
  }
  const write = fs.readFileSync("dist/work-with-me/index.html", "utf8");
  assert.equal(write.includes('action="/api/enquiry"'), cfg.form === true);
  if (!cfg.form) assert.ok(write.includes("linkedin.com") && write.includes(`mailto:${cfg.contactEmail}`));
});

await step("not indexable until launched or approved", () => {
  const cfg = JSON.parse(fs.readFileSync("content/site.json"));
  const approved = cfg.approved || cfg.launch;
  assert.equal(fs.readFileSync("dist/robots.txt", "utf8").includes("Disallow: /\n"), !approved);
});

const good = { name: "Test Person", email: "test@example.com", organisation: "none", about: "build", message: "x".repeat(80), consent: "yes" };
const post = (fields, env, headers = {}) => worker.fetch(new Request("https://example.test/api/enquiry", {
  method: "POST", headers: { Accept: "application/json", ...headers }, body: new URLSearchParams(fields),
}), env);
const fake = () => {
  const stored = [], sent = [];
  return { stored, sent, env: { ENQUIRIES: { put: async (k, v) => stored.push(v) }, EMAIL: { send: async (m) => sent.push(m) }, MAIL_TO: "to@example.com", MAIL_FROM: "from@example.com" } };
};

await step("a good note is stored and emailed", async () => {
  const f = fake();
  assert.equal((await post(good, f.env)).status, 200);
  assert.equal(f.stored.length, 1);
  assert.equal(f.sent[0].replyTo, good.email);
});
await step("bad notes are refused", async () => {
  for (const bad of [{ email: "nope" }, { message: "short" }, { about: "x" }, { consent: "" }, { name: "" }, { organisation: "a".repeat(151) }]) {
    const f = fake();
    assert.equal((await post({ ...good, ...bad }, f.env)).status, 400, JSON.stringify(bad));
    assert.equal(f.stored.length + f.sent.length, 0);
  }
});
await step("spam trap and other sites get nothing through", async () => {
  const f = fake();
  await post({ ...good, website: "http://spam.example" }, f.env);
  assert.equal((await post(good, f.env, { Origin: "https://evil.example" })).status, 403);
  assert.equal(f.stored.length + f.sent.length, 0);
});
await step("no false success when nothing is set up or both fail", async () => {
  assert.equal((await post(good, {})).status, 503);
  const broken = async () => { throw new Error("down"); };
  const log = console.error; console.error = () => {};
  assert.equal((await post(good, { ENQUIRIES: { put: broken }, EMAIL: { send: broken }, MAIL_TO: "a@b.co", MAIL_FROM: "c@d.co" })).status, 503);
  console.error = log;
});
await step("line breaks cannot reach the subject", async () => {
  const f = fake();
  await post({ ...good, name: "A\r\nBcc: x@y.z" }, f.env);
  assert.doesNotMatch(f.sent[0].subject, /[\r\n]/);
});

/* ---------- the assistant, with a stand-in for the model ---------- */
const knowledge = JSON.parse(fs.readFileSync("dist/knowledge.json"));
const says = (content) => ({ choices: [{ message: { content } }] });
const looksUp = (query) => ({ choices: [{ message: { content: "", tool_calls: [{ id: "1", function: { name: "search_website", arguments: JSON.stringify({ query }) } }] } }] });
const askWith = async (replies, body = { question: "What is Poetcraft?" }, extra = {}, headers = {}) => {
  const calls = [];
  const env = { ASSETS: { fetch: async () => Response.json(knowledge) }, AI: { run: async (_m, input) => { calls.push(structuredClone(input)); return replies.shift(); } }, ...extra };
  const res = await worker.fetch(new Request("https://example.test/api/ask", { method: "POST", headers, body: JSON.stringify(body) }), env);
  return { status: res.status, data: await res.json(), calls };
};

await step("the assistant knows every public page, and no unconfirmed item", () => {
  const known = new Set(knowledge.map((k) => k.url));
  for (const [, u] of fs.readFileSync("dist/sitemap.xml", "utf8").matchAll(/<loc>https?:\/\/[^/]+([^<]*)<\/loc>/g)) assert.ok(known.has(u), u);
  const text = JSON.stringify(knowledge);
  const content = JSON.parse(fs.readFileSync("content/content.json"));
  for (const i of Object.values(content).filter(Array.isArray).flat().filter((x) => x.status === "pending")) assert.ok(!text.includes(i.text || i.a), i.title || i.q);
  assert.doesNotMatch(text, /Ask about my work|<\/?[a-z]+>|&amp;/);
});
await step("its search finds the right page", () => {
  for (const [q, url] of [["Poetcraft", "/research/"], ["breathing app Apple Watch", "/build/"], ["books", "/words/"], ["apps", "/build/"], ["mentoring for women", "/learn/"], ["ReAct loop agent", "/journal/inside-an-ai-agents-head/"]])
    assert.ok(search(knowledge, q).some((k) => k.url === url), q);
  assert.deepEqual(search(knowledge, "zebra xylophone"), []);
});
await step("it searches, answers, and shows the search and the pages", async () => {
  const { data, calls } = await askWith([looksUp("Poetcraft app"), says("An app in development.")]);
  assert.deepEqual(data.searches, ["Poetcraft app"]);
  assert.equal(data.answer, "An app in development.");
  assert.ok(data.sources.length);
  assert.match(calls[1].messages.at(-1).content, /Annie Finch/);
});
await step("it cannot answer without searching, or when nothing is found", async () => {
  const skipped = await askWith([says("I just know this."), says("Answer from the search.")]);
  assert.deepEqual([skipped.data.searches, skipped.data.answer], [["What is Poetcraft?"], "Answer from the search."]);
  for (const replies of [[looksUp("zebra"), says("She loves zebras.")], [looksUp("Poetcraft"), says("NOT_FOUND")], [looksUp("a"), looksUp("b"), looksUp("c")]])
    assert.equal((await askWith(replies)).data.answer, NOT_FOUND);
});
await step("bad, foreign and too many questions never reach the model, and a failure is admitted", async () => {
  for (const [status, ...args] of [[400, { question: "" }], [400, { question: "x".repeat(301) }], [400, null], [403, undefined, {}, { Origin: "https://evil.example" }], [429, undefined, { ASK_LIMIT: { limit: async () => ({ success: false }) } }]]) {
    const r = await askWith([], ...args);
    assert.deepEqual([r.status, r.calls.length], [status, 0]);
  }
  const log = console.error; console.error = () => {};
  assert.equal((await askWith([], undefined, { AI: undefined })).status, 503);
  console.error = log;
});
console.log("All checks passed.");
