// serveur de test en local : le site + l'api avec une base en mémoire
// node api/dev.mjs  ->  http://localhost:8790
import http from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import worker from "./worker.js";
import { createDb } from "./test/db.js";

const root = fileURLToPath(new URL("..", import.meta.url));
const origin = "http://localhost:8790";
const env = { DB: createDb(), SITE_ORIGIN: origin, SALT: "dev-".repeat(10), ADMIN_TOKEN: "dev-admin-token-0123456789" };
const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".json": "application/json" };

http.createServer(async (req, res) => {
  const url = new URL(req.url, origin);
  if (url.pathname.startsWith("/_api/") || url.pathname.startsWith("/admin")) {
    const chunks = [];
    for await (const c of req) chunks.push(c);
    const headers = { ...req.headers, "cf-connecting-ip": req.headers["x-test-ip"] || req.socket.remoteAddress };
    const r = await worker.fetch(new Request(origin + req.url.replace(/^\/_api/, ""), { method: req.method, headers, body: chunks.length ? Buffer.concat(chunks) : undefined }), env);
    res.writeHead(r.status, Object.fromEntries(r.headers));
    return res.end(Buffer.from(await r.arrayBuffer()));
  }
  const path = normalize(join(root, url.pathname === "/" ? "index.html" : url.pathname));
  if (!path.startsWith(normalize(root))) return res.writeHead(404).end();
  try {
    let body = await readFile(path);
    if (url.pathname === "/config.js") body = String(body).replace(/api: "[^"]*"/, `api: "${origin}/_api"`);
    res.writeHead(200, { "content-type": (types[extname(path)] || "application/octet-stream") + "; charset=utf-8", "cache-control": "no-store" });
    res.end(body);
  } catch {
    res.writeHead(404).end("404");
  }
}).listen(8790, () => console.log(origin));
