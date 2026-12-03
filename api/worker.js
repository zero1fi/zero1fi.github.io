// vues, likes et commentaires du portfolio (cloudflare worker + d1)
import { check } from "./filter.js";
import { adminPage, adminScript } from "./admin.js";

const DAY = 86400e3;
const now = (env) => (env.__now ? env.__now() : Date.now());

class Refus extends Error {
  constructor(status, code, extra) { super(code); this.status = status; this.code = code; this.extra = extra; }
}

const json = (data, status = 200, headers = {}) =>
  new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", "x-content-type-options": "nosniff", ...headers } });

// en ipv6 une box a un /64 entier : on garde que le préfixe, sinon on peut changer d'adresse à l'infini
export function network(ip) {
  if (!ip.includes(":")) return ip;
  if (ip.includes(".")) return ip.slice(ip.lastIndexOf(":") + 1);
  const [head, tail] = ip.toLowerCase().split("::");
  const a = head ? head.split(":") : [];
  const b = tail ? tail.split(":") : [];
  const full = tail === undefined ? a : [...a, ...Array(8 - a.length - b.length).fill("0"), ...b];
  return full.slice(0, 4).map((x) => x.replace(/^0+(?=.)/, "")).join(":");
}

// l'ip n'est jamais stockée, juste une empreinte salée
async function who(env, request) {
  const ip = network(request.headers.get("cf-connecting-ip") || "local");
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(env.SALT), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const mac = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(ip));
  return [...new Uint8Array(mac)].slice(0, 16).map((x) => x.toString(16).padStart(2, "0")).join("");
}

async function limit(env, key, max, windowMs) {
  const t = now(env);
  const r = await env.DB.prepare("SELECT COUNT(*) AS n FROM hits WHERE key = ? AND at > ?").bind(key, t - windowMs).first();
  if (r.n >= max) throw new Refus(429, "slow_down");
  await env.DB.prepare("INSERT INTO hits (key, at) VALUES (?, ?)").bind(key, t).run();
}

async function stats(env, me) {
  const views = await env.DB.prepare("SELECT n FROM counters WHERE name = 'views'").first();
  const likes = await env.DB.prepare("SELECT COUNT(*) AS n FROM likes").first();
  const liked = await env.DB.prepare("SELECT 1 AS x FROM likes WHERE who = ?").bind(me).first();
  return { ok: true, views: views?.n || 0, likes: likes.n, liked: !!liked };
}

// une visite par réseau et par jour
async function visit(env, me) {
  const day = new Date(now(env)).toISOString().slice(0, 10);
  await env.DB.batch([
    env.DB.prepare("INSERT OR IGNORE INTO visits (who, day) VALUES (?, ?)").bind(me, day),
    env.DB.prepare("INSERT INTO counters (name, n) SELECT 'views', 1 WHERE changes() > 0 ON CONFLICT(name) DO UPDATE SET n = n + 1"),
  ]);
  return stats(env, me);
}

async function like(env, me, body) {
  await limit(env, `like:${me}`, 10, 60e3);
  if (body.liked === false) await env.DB.prepare("DELETE FROM likes WHERE who = ?").bind(me).run();
  else await env.DB.prepare("INSERT OR IGNORE INTO likes (who, at) VALUES (?, ?)").bind(me, now(env)).run();
  return stats(env, me);
}

const list = async (env) =>
  (await env.DB.prepare("SELECT id, name, text, at FROM comments ORDER BY id DESC LIMIT 60").all()).results;

async function comment(env, me, body) {
  if (body.website) return { ok: true, comments: await list(env) }; // champ piège : seuls les bots le remplissent
  if (await env.DB.prepare("SELECT 1 AS x FROM bans WHERE who = ?").bind(me).first()) throw new Refus(403, "banned");
  await limit(env, `try:${me}`, 20, 600e3);

  const r = check(body.name, body.text);
  if (!r.ok) throw new Refus(400, r.error);

  const dup = await env.DB.prepare("SELECT 1 AS x FROM comments WHERE lower(text) = lower(?) AND at > ?").bind(r.text, now(env) - DAY).first();
  if (dup) throw new Refus(409, "duplicate");
  await limit(env, `minute:${me}`, 1, 60e3);
  await limit(env, `day:${me}`, 5, DAY);
  await limit(env, "everyone", 60, 3600e3); // si plein d'ips spamment en même temps

  await env.DB.prepare("INSERT INTO comments (who, name, text, at) VALUES (?, ?, ?, ?)").bind(me, r.name, r.text, now(env)).run();
  return { ok: true, comments: await list(env) };
}

async function same(a, b) {
  const [x, y] = await Promise.all([a, b].map((v) => crypto.subtle.digest("SHA-256", new TextEncoder().encode(v))));
  const u = new Uint8Array(x), v = new Uint8Array(y);
  return u.reduce((diff, n, i) => diff | (n ^ v[i]), 0) === 0;
}

async function admin(env, request, url, me) {
  if (url.pathname === "/admin") return adminPage();
  if (url.pathname === "/admin/app.js") return adminScript();

  const fails = await env.DB.prepare("SELECT COUNT(*) AS n FROM hits WHERE key = ? AND at > ?").bind(`admin:${me}`, now(env) - 3600e3).first();
  if (fails.n >= 10) throw new Refus(429, "slow_down");
  const token = (request.headers.get("authorization") || "").replace(/^Bearer /, "");
  if (!env.ADMIN_TOKEN || env.ADMIN_TOKEN.length < 24 || !(await same(token, env.ADMIN_TOKEN))) {
    await env.DB.prepare("INSERT INTO hits (key, at) VALUES (?, ?)").bind(`admin:${me}`, now(env)).run();
    throw new Refus(403, "forbidden");
  }

  if (url.pathname === "/admin/comments" && request.method === "GET") return json({ ok: true, comments: await list(env) });
  if (url.pathname === "/admin/delete" && request.method === "POST") {
    const { id, ban } = await readBody(request);
    const row = await env.DB.prepare("SELECT who FROM comments WHERE id = ?").bind(Number(id)).first();
    if (!row) throw new Refus(404, "not_found");
    if (ban && row.who) await env.DB.prepare("INSERT OR IGNORE INTO bans (who, at) VALUES (?, ?)").bind(row.who, now(env)).run();
    await env.DB.prepare("DELETE FROM comments WHERE id = ?").bind(Number(id)).run();
    return json({ ok: true });
  }
  throw new Refus(404, "not_found");
}

async function readBody(request) {
  const raw = await request.text();
  if (raw.length > 2000) throw new Refus(413, "too_big");
  try { return JSON.parse(raw || "{}") || {}; } catch { throw new Refus(400, "bad_json"); }
}

export async function purge(env) {
  const t = now(env);
  await env.DB.batch([
    env.DB.prepare("DELETE FROM visits WHERE day < ?").bind(new Date(t - 2 * DAY).toISOString().slice(0, 10)),
    env.DB.prepare("DELETE FROM hits WHERE at < ?").bind(t - 2 * DAY),
    env.DB.prepare("UPDATE comments SET who = NULL WHERE at < ?").bind(t - 30 * DAY),
  ]);
}

export default {
  async scheduled(_event, env) { await purge(env); },

  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = request.headers.get("origin");
    const cors = origin === env.SITE_ORIGIN
      ? { "access-control-allow-origin": origin, "access-control-allow-headers": "content-type", "access-control-allow-methods": "GET, POST", vary: "origin" }
      : {};
    try {
      if (!env.SALT || env.SALT.length < 24) throw new Refus(500, "not_configured");
      if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
      const me = await who(env, request);
      if (url.pathname === "/admin" || url.pathname.startsWith("/admin/")) return await admin(env, request, url, me);

      const route = `${request.method} ${url.pathname}`;
      if (route === "GET /stats") return json(await stats(env, me), 200, cors);
      if (route === "GET /comments") return json({ ok: true, comments: await list(env) }, 200, cors);
      if (request.method !== "POST") throw new Refus(404, "not_found");
      // les écritures ne sont acceptées que depuis le site
      if (origin !== env.SITE_ORIGIN) throw new Refus(403, "forbidden");
      if (route === "POST /visit") return json(await visit(env, me), 200, cors);
      if (route === "POST /like") return json(await like(env, me, await readBody(request)), 200, cors);
      if (route === "POST /comments") return json(await comment(env, me, await readBody(request)), 200, cors);
      throw new Refus(404, "not_found");
    } catch (e) {
      if (e instanceof Refus) return json({ ok: false, error: e.code, ...e.extra }, e.status, cors);
      console.error(e);
      return json({ ok: false, error: "server_error" }, 500, cors);
    }
  },
};
