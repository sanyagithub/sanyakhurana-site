// Runs the site and the assistant on this computer, with the model downloaded in Ollama. Nothing goes online.
//   ollama pull gemma4:e4b
//   node build.mjs && node tools/local.mjs
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import worker from "../src/worker.js";

const DIST = path.join(path.dirname(fileURLToPath(import.meta.url)), "../dist");
const MODEL = process.env.MODEL || "gemma4:e4b";
const OLLAMA = process.env.OLLAMA || "http://127.0.0.1:11434";
const PORT = 4175;
const TYPES = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".woff2": "font/woff2" };

// Stand-ins for what Cloudflare provides: the pages, and the model.
const env = {
  ASSETS: {
    fetch: async (request) => {
      const { pathname } = new URL(request.url || request);
      const file = path.join(DIST, decodeURIComponent(pathname), pathname.endsWith("/") ? "index.html" : "");
      if (!file.startsWith(DIST + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) return new Response("Not found", { status: 404 });
      return new Response(fs.readFileSync(file), { headers: { "Content-Type": TYPES[path.extname(file)] || "text/plain" } });
    },
  },
  AI: {
    run: async (_cloudModel, input) => {
      const res = await fetch(`${OLLAMA}/v1/chat/completions`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...input, model: MODEL, reasoning_effort: "none" }) });
      if (!res.ok) throw new Error(`Ollama: ${await res.text()}`);
      return res.json();
    },
  },
};

http.createServer(async (req, res) => {
  const chunks = [];
  for await (const c of req) chunks.push(c);
  const reply = await worker.fetch(new Request(`http://${req.headers.host}${req.url}`, { method: req.method, headers: req.headers, body: chunks.length ? Buffer.concat(chunks) : undefined }), env);
  res.writeHead(reply.status, Object.fromEntries(reply.headers));
  res.end(Buffer.from(await reply.arrayBuffer()));
}).listen(PORT, "127.0.0.1", () => console.log(`Open http://localhost:${PORT}/build/#ask  (model: ${MODEL})`));
