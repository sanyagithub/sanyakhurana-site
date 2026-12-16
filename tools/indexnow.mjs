// Tells search engines that take IndexNow (Bing and others, not Google) which pages exist.
// Run after the site is live: `node tools/indexnow.mjs`. Add --dry-run to see the request without sending.
import fs from "node:fs";

const root = new URL("..", import.meta.url);
const site = JSON.parse(fs.readFileSync(new URL("content/site.json", root)));
if (!(site.approved || site.launch) || !site.indexNowKey) {
  console.log("Skipped: the site is not launched or approved, or indexNowKey is empty.");
  process.exit(0);
}
const xml = fs.readFileSync(new URL("dist/sitemap.xml", root), "utf8");
const body = { host: new URL(site.url).host, key: site.indexNowKey, urlList: [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]) };
if (process.argv.includes("--dry-run")) {
  console.log(JSON.stringify(body, null, 2));
  process.exit(0);
}
const res = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST", headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify(body), signal: AbortSignal.timeout(10000),
});
console.log(res.ok ? `PASS: ${body.urlList.length} addresses received (${res.status}).` : `FAIL: IndexNow answered ${res.status}.`);
process.exit(res.ok ? 0 : 1);
