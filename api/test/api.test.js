import test from "node:test";
import assert from "node:assert/strict";
import worker, { network } from "../worker.js";
import { check, forbidden } from "../filter.js";
import { createDb } from "./db.js";

const SITE = "https://zero1fi.github.io";
function setup() {
  let t = Date.UTC(2026, 11, 4, 12);
  const env = { DB: createDb(), SITE_ORIGIN: SITE, SALT: "s".repeat(40), ADMIN_TOKEN: "a".repeat(40), __now: () => t };
  env.wait = (ms) => { t += ms; };
  return env;
}
async function call(env, path, { body, ip = "203.0.113.1", origin = SITE, method, auth } = {}) {
  const headers = { "cf-connecting-ip": ip };
  if (origin) headers.origin = origin;
  if (auth) headers.authorization = `Bearer ${auth}`;
  const res = await worker.fetch(new Request(`https://api.test${path}`, { method: method || (body ? "POST" : "GET"), headers, body: body && JSON.stringify(body) }), env);
  return { status: res.status, headers: res.headers, data: res.headers.get("content-type")?.includes("json") ? await res.json() : null };
}
const post = (env, text, ip, name = "Naruto") => call(env, "/comments", { body: { name, text }, ip });

test("une visite par réseau et par jour", async () => {
  const env = setup();
  for (let i = 0; i < 20; i++) await call(env, "/visit", { body: {} });
  await call(env, "/visit", { body: {}, ip: "203.0.113.2" });
  assert.equal((await call(env, "/stats")).data.views, 2);
  env.wait(86400e3);
  await call(env, "/visit", { body: {} });
  assert.equal((await call(env, "/stats")).data.views, 3);
});

test("visites en parallèle : comptées une fois", async () => {
  const env = setup();
  await Promise.all(Array.from({ length: 25 }, () => call(env, "/visit", { body: {} })));
  assert.equal((await call(env, "/stats")).data.views, 1);
});

test("un like par réseau, retirable, sans spam", async () => {
  const env = setup();
  for (let i = 0; i < 5; i++) await call(env, "/like", { body: { liked: true } });
  let s = (await call(env, "/stats")).data;
  assert.equal(s.likes, 1);
  assert.equal(s.liked, true);
  await call(env, "/like", { body: { liked: false } });
  assert.equal((await call(env, "/stats")).data.likes, 0);
  let last;
  for (let i = 0; i < 12; i++) last = await call(env, "/like", { body: { liked: true } });
  assert.equal(last.status, 429);
});

test("ipv6 : changer d'adresse dans le même /64 ne change rien", async () => {
  assert.equal(network("2001:db8:aa:bb::1"), network("2001:0db8:00aa:00bb:ffff:ffff:ffff:ffff"));
  assert.notEqual(network("2001:db8:aa:bb::1"), network("2001:db8:aa:cc::1"));
  assert.equal(network("::ffff:203.0.113.9"), "203.0.113.9");
  const env = setup();
  for (let i = 1; i < 6; i++) await call(env, "/like", { body: {}, ip: `2001:db8:1:2::${i}` });
  assert.equal((await call(env, "/stats")).data.likes, 1);
});

test("l'ip n'est jamais enregistrée en clair", async () => {
  const env = setup();
  await call(env, "/visit", { body: {} });
  await call(env, "/like", { body: {} });
  await post(env, "super site", "203.0.113.1");
  for (const table of ["visits", "likes", "comments", "hits"]) {
    assert.ok(!JSON.stringify(env.DB.raw.prepare(`SELECT * FROM ${table}`).all()).includes("203.0.113.1"), table);
  }
});

test("écritures refusées hors du site, lecture sans cors pour les autres", async () => {
  const env = setup();
  assert.equal((await call(env, "/like", { body: {}, origin: "https://mechant.test" })).status, 403);
  assert.equal((await call(env, "/visit", { body: {}, origin: null })).status, 403);
  assert.equal((await call(env, "/stats", { origin: "https://mechant.test" })).headers.get("access-control-allow-origin"), null);
  assert.equal((await call(env, "/stats")).headers.get("access-control-allow-origin"), SITE);
});

test("commentaires : publication, ordre, limites", async () => {
  const env = setup();
  const first = await post(env, "trop propre le site", "10.0.0.1");
  assert.equal(first.status, 200);
  assert.equal(first.data.comments[0].name, "Naruto");
  assert.equal(first.data.comments[0].who, undefined);
  assert.equal((await post(env, "encore moi", "10.0.0.1")).status, 429);
  assert.equal((await post(env, "TROP propre le site", "10.0.0.2")).data.error, "duplicate");
  for (let i = 0; i < 4; i++) {
    env.wait(61e3);
    assert.equal((await post(env, `message ${i}`, "10.0.0.1")).status, 200);
  }
  env.wait(61e3);
  assert.equal((await post(env, "le sixième", "10.0.0.1")).status, 429);
});

test("flood depuis plein d'adresses : plafond global", async () => {
  const env = setup();
  let ok = 0;
  for (let i = 0; i < 80; i++) if ((await post(env, `salut ${i}`, `10.1.${i}.1`)).status === 200) ok++;
  assert.equal(ok, 60);
});

test("champ piège et gros envois", async () => {
  const env = setup();
  await call(env, "/comments", { body: { name: "bot", text: "achetez", website: "x" } });
  assert.equal((await call(env, "/comments")).data.comments.length, 0);
  assert.equal((await post(env, "a".repeat(5000), "10.0.0.3")).status, 413);
});

test("filtre : insultes et contournements refusés", () => {
  const bad = ["nigger", "N1GG3R", "n i g g e r", "n.i.g.g.a", "niiiggga", "négro", "sale pute", "va te faire enculer", "nique ta mère", "f d p", "fdp", "connard", "t'es con", "ferme ta gueule", "fuck you", "FUUUCK", "kys", "bougnoule", "p.u.t.e", "salope", "heil hitler", "fils de pute", "suicide toi", "t'es con!", "n!que ta mère"];
  for (const s of bad) assert.ok(forbidden(s), `devrait refuser : ${s}`);
});

test("filtre : les phrases normales passent", () => {
  const good = ["trop bien ton portfolio", "le contenu est propre", "j'adore la DA Chainsaw Man", "je viens du Niger", "ton pdf est là", "conseil : continue", "Aoze est une dinguerie", "du bitume", "computer science", "dispute amicale", "réputation au top", "escalope", "il négocie bien", "technique de fou", "analyse du code", "Scunthorpe", "un grand bravo à toi", "je kiffe, vraiment", "violet et rouge", "monique et dominique", "montenegro", "ma salopette", "désolé du retard", "fromage râpé", "unique en son genre", "bravo!", "trop fort!!", "theillard", "un pdf"];
  for (const s of good) assert.ok(!forbidden(s), `ne devrait pas refuser : ${s}`);
});

test("pseudos, liens, caractères invisibles", () => {
  assert.equal(check("zero1fi", "salut").error, "reserved_name");
  assert.equal(check("Z3R0", "salut").error, "reserved_name");
  assert.equal(check("<img>", "salut").error, "bad_name");
  assert.equal(check("x", "salut").error, "bad_name");
  assert.equal(check("Levi", "va sur http://piege.test").error, "no_links");
  assert.equal(check("Levi", "discord.gg/abc").error, "no_links");
  assert.equal(check("Levi", "aaaaaaaaaaaaaaaaaaaa").error, "spam");
  assert.equal(check("Levi", "​​").error, "bad_text");
  assert.equal(check("Le‮vi", "ok‮ ça").name, "Levi");
  assert.equal(check("Levi", "<script>alert(1)</script>").ok, true); // affiché en texte, jamais exécuté
});

test("modération : token obligatoire, suppression, ban", async () => {
  const env = setup();
  await post(env, "premier", "10.0.0.9");
  assert.equal((await call(env, "/admin/comments", { auth: "faux" })).status, 403);
  const id = (await call(env, "/admin/comments", { auth: env.ADMIN_TOKEN })).data.comments[0].id;
  assert.equal((await call(env, "/admin/delete", { body: { id, ban: true }, auth: env.ADMIN_TOKEN })).status, 200);
  assert.equal((await call(env, "/comments")).data.comments.length, 0);
  env.wait(120e3);
  assert.equal((await post(env, "je reviens", "10.0.0.9")).data.error, "banned");
  for (let i = 0; i < 12; i++) await call(env, "/admin/comments", { auth: "faux", ip: "10.9.9.9" });
  assert.equal((await call(env, "/admin/comments", { auth: env.ADMIN_TOKEN, ip: "10.9.9.9" })).status, 429);
});

test("purge : visites et empreintes effacées avec le temps, total conservé", async () => {
  const env = setup();
  await call(env, "/visit", { body: {} });
  await post(env, "vieux message", "10.0.0.4");
  env.wait(31 * 86400e3);
  await worker.scheduled({}, env);
  assert.equal(env.DB.raw.prepare("SELECT COUNT(*) AS n FROM visits").get().n, 0);
  assert.equal(env.DB.raw.prepare("SELECT who FROM comments").get().who, null);
  assert.equal((await call(env, "/stats")).data.views, 1);
});

test("sans secret configuré, rien ne marche", async () => {
  const env = setup();
  delete env.SALT;
  assert.equal((await call(env, "/stats")).status, 500);
});
