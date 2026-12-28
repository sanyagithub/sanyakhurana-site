// Handles the enquiry form and the assistant (agent.js). Everything else is served from dist/ as static files.
// Bindings (set up in wrangler.jsonc / the Cloudflare dashboard):
//   ENQUIRIES  KV namespace that keeps each note for 12 months
//   EMAIL      send_email binding, with MAIL_FROM and MAIL_TO variables
//   TURNSTILE_SECRET  optional spam check
//   AI, ASK_LIMIT  the assistant's model, and its limit on questions per visitor
import { ask } from "./agent.js";

const ABOUT = ["build", "learn", "speak", "research", "creative"];
const LIMITS = { name: 100, email: 200, organisation: 150, message: 4000, budget: 200 };

export function validate(form) {
  const f = {};
  for (const [k, max] of Object.entries(LIMITS)) {
    f[k] = String(form.get(k) || "").trim();
    if (f[k].length > max) return { error: `The ${k} field is too long.` };
  }
  f.about = String(form.get("about") || "");
  for (const k of ["name", "organisation", "message"]) if (!f[k]) return { error: `Please fill in the ${k} field.` };
  if (!/^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/.test(f.email)) return { error: "Please check the email address." };
  if (!ABOUT.includes(f.about)) return { error: "Please choose what this is about." };
  if (f.message.length < 60) return { error: "Please say a little more: at least 60 characters." };
  if (form.get("consent") !== "yes") return { error: "Please tick the consent box." };
  // header-bound fields must stay on one line
  for (const k of ["name", "email", "organisation", "budget"]) f[k] = f[k].replace(/[\r\n]+/g, " ");
  return { fields: f };
}

function reply(request, status, body) {
  if ((request.headers.get("Accept") || "").includes("application/json")) return Response.json(body, { status });
  const text = body.error || "Note sent. Sanya replies when there is a fit.";
  return new Response(`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Your note</title><p>${text}</p><p><a href="/work-with-me/">Back</a></p>`, { status, headers: { "Content-Type": "text/html; charset=utf-8" } });
}

async function enquiry(request, env) {
  const origin = request.headers.get("Origin");
  if (origin && new URL(origin).host !== new URL(request.url).host) return reply(request, 403, { error: "This form only works on the site itself." });
  if (Number(request.headers.get("Content-Length") || 0) > 20000) return reply(request, 413, { error: "That note is too long." });

  let form;
  try { form = await request.formData(); } catch { return reply(request, 400, { error: "The form could not be read." }); }
  if (form.get("website")) return reply(request, 200, { ok: true }); // spam trap

  const { error, fields } = validate(form);
  if (error) return reply(request, 400, { error });

  if (env.TURNSTILE_SECRET) {
    const check = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body: new URLSearchParams({ secret: env.TURNSTILE_SECRET, response: String(form.get("cf-turnstile-response") || "") }),
      signal: AbortSignal.timeout(8000),
    }).then((r) => r.json()).catch(() => ({ success: false }));
    if (!check.success) return reply(request, 400, { error: "The spam check did not pass." });
  }

  let saved = false;
  if (env.ENQUIRIES) {
    try {
      const at = new Date().toISOString();
      await env.ENQUIRIES.put(`${at}-${crypto.randomUUID()}`, JSON.stringify({ at, ...fields }), { expirationTtl: 60 * 60 * 24 * 365 });
      saved = true;
    } catch (e) { console.error("store failed", e.message); }
  }

  let mailed = false;
  if (env.EMAIL && env.MAIL_TO && env.MAIL_FROM) {
    try {
      await env.EMAIL.send({
        from: env.MAIL_FROM,
        to: env.MAIL_TO,
        replyTo: fields.email,
        subject: `Website note (${fields.about}) from ${fields.name}`,
        text: Object.entries(fields).map(([k, v]) => `${k}: ${v}`).join("\n"),
      });
      mailed = true;
    } catch (e) { console.error("email failed", e.code, e.message); }
  }

  // Never tell someone their note arrived if it went nowhere.
  if (!saved && !mailed) return reply(request, 503, { error: "Your note was not sent." });
  return reply(request, 200, { ok: true });
}

export default {
  async fetch(request, env) {
    if (new URL(request.url).pathname === "/api/enquiry") {
      if (request.method !== "POST") return new Response("Method not allowed", { status: 405, headers: { Allow: "POST" } });
      return enquiry(request, env);
    }
    if (new URL(request.url).pathname === "/api/ask") {
      if (request.method !== "POST") return new Response("Method not allowed", { status: 405, headers: { Allow: "POST" } });
      return ask(request, env);
    }
    return env.ASSETS.fetch(request);
  },
};
