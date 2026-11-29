const { discordId, github } = window.CONFIG;
const $ = (id) => document.getElementById(id);
const el = (tag, text) => Object.assign(document.createElement(tag), { textContent: text });

// GitHub limite à 60 demandes par heure et par connexion : les réponses sont gardées 1 h,
// et une ancienne réponse vaut mieux qu'une erreur.
async function gh(path) {
  const key = "gh:" + path;
  let hit;
  try { hit = JSON.parse(localStorage.getItem(key)); } catch {}
  if (hit && Date.now() - hit.at < 3600000) return hit.data;
  try {
    const res = await fetch("https://api.github.com/" + path);
    if (!res.ok) throw new Error(res.status);
    const data = await res.json();
    try { localStorage.setItem(key, JSON.stringify({ at: Date.now(), data })); } catch {}
    return data;
  } catch (error) {
    if (hit) return hit.data;
    throw error;
  }
}

// Version et liens de téléchargement direct (sinon le lien vers la page des releases reste).
async function releaseInfo(repo) {
  try {
    const release = await gh(`repos/${repo}/releases/latest`);
    document.querySelectorAll(`[data-download="${repo}"]`).forEach((a) => {
      const asset = release.assets.find((x) => new RegExp(a.dataset.match, "i").test(x.name));
      if (asset) a.href = asset.browser_download_url;
    });
    const meta = document.querySelector(`.meta[data-repo="${repo}"]`);
    if (meta) meta.textContent = tr("Dernière version : ", "Latest version: ") + release.tag_name;
  } catch {}
}

[...new Set([...document.querySelectorAll("[data-repo], [data-download]")].map((n) => n.dataset.repo || n.dataset.download))]
  .forEach(releaseInfo);

async function loadRepos() {
  const list = $("repos");
  try {
    // Si GitHub refuse, on affiche la copie enregistrée avec le site (repos.json).
    const repos = await gh(`users/${github}/repos?per_page=100&sort=pushed`)
      .catch(async () => (await fetch("repos.json")).json());
    list.replaceChildren(...repos.filter((r) => !r.fork && r.name !== `${github}.github.io`).map((r) => {
      const a = document.createElement("a");
      Object.assign(a, { href: r.html_url, target: "_blank", rel: "noopener" });
      const info = document.createElement("div");
      info.append(...[r.language, r.stargazers_count ? `★ ${r.stargazers_count}` : ""].filter(Boolean).map((t) => el("small", t)));
      a.append(el("strong", r.name), el("p", r.description || ""), info);
      const li = document.createElement("li");
      li.append(a);
      return li;
    }));
  } catch {
    list.replaceChildren(el("li", tr("Impossible de charger la liste. Le lien juste en dessous marche toujours.", "Couldn't load the list. The link below still works.")));
  }
}
loadRepos();

// Discord en direct via Lanyard.
const STATUS = tr(
  { online: "En ligne", idle: "Absent", dnd: "Ne pas déranger", offline: "Hors ligne" },
  { online: "Online", idle: "Idle", dnd: "Do not disturb", offline: "Offline" },
);

function activityImage(a) {
  const img = a.assets?.large_image;
  if (!img) return "";
  if (img.startsWith("mp:external/")) return "https://media.discordapp.net/" + img.slice(3);
  return a.application_id ? `https://cdn.discordapp.com/app-assets/${a.application_id}/${img}.png` : "";
}

function render(d) {
  const user = d.discord_user;
  $("d-name").textContent = user.global_name || user.username;
  $("d-status").dataset.status = d.discord_status;
  $("d-status").title = STATUS[d.discord_status] || "";
  $("d-tag").textContent = user.username;
  $("d-sub").textContent = STATUS[d.discord_status] || "";
  if (user.avatar) {
    const src = `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.png?size=512`;
    document.querySelectorAll(".js-avatar").forEach((i) => { if (i.src !== src) i.src = src; });
  }

  const custom = d.activities.find((a) => a.type === 4);
  $("d-custom").textContent = custom?.state || "";
  $("d-custom").hidden = !custom?.state;

  const game = d.activities.find((a) => a.type !== 4 && a.name !== "Spotify");
  const activity = d.listening_to_spotify
    ? { kind: tr("Écoute Spotify", "Listening on Spotify"), title: d.spotify.song, text: d.spotify.artist, img: d.spotify.album_art_url }
    : game && { kind: tr("En ce moment", "Right now"), title: game.name, text: [game.details, game.state].filter(Boolean).join(", "), img: activityImage(game) };
  $("d-activity").hidden = !activity;
  if (!activity) return;
  $("d-act-kind").textContent = activity.kind;
  $("d-act-title").textContent = activity.title;
  $("d-act-text").textContent = activity.text || "";
  $("d-act-img").hidden = !activity.img;
  if (activity.img) $("d-act-img").src = activity.img;
}

async function loadDiscord() {
  if (document.hidden) return;
  try {
    const { success, data } = await (await fetch(`https://api.lanyard.rest/v1/users/${discordId}`)).json();
    if (success) render(data);
  } catch {}
}

if (/^\d{17,20}$/.test(discordId)) {
  $("d-link").href = `https://discord.com/users/${discordId}`;
  $("d-link").hidden = false;
  loadDiscord();
  setInterval(loadDiscord, 15000);
}

// Copier le tag Discord.
$("d-copy").addEventListener("click", async () => {
  const button = $("d-copy");
  try {
    await navigator.clipboard.writeText($("d-tag").textContent);
    button.textContent = tr("Copié !", "Copied!");
  } catch {
    button.textContent = tr("Mon tag : ", "My tag: ") + $("d-tag").textContent;
  }
  setTimeout(() => { button.textContent = tr("Copier mon tag", "Copy my tag"); }, 2000);
});

const animated = document.documentElement.classList.contains("js");

// Défilement fluide (absent si la bibliothèque ne charge pas).
if (animated && window.Lenis) {
  const lenis = new Lenis({ lerp: 0.09, anchors: { offset: -84 } });
  const frame = (time) => { lenis.raf(time); requestAnimationFrame(frame); };
  requestAnimationFrame(frame);
}

// Barre de lecture, parallaxe de la couverture, grands titres qui glissent et numéro de page.
const progress = document.querySelector(".progress");
const nav = document.querySelector(".nav");
const folio = $("folio");
const layers = animated ? [...document.querySelectorAll("[data-speed]")] : [];
const drifting = animated ? [...document.querySelectorAll("[data-drift]")] : [];
const pages = [...document.querySelectorAll("[data-page]")];
let waiting = false;
function paint() {
  waiting = false;
  nav.classList.toggle("scrolled", scrollY > 30);
  $("player").classList.toggle("on-cover", scrollY < innerHeight * 0.6);
  const max = document.documentElement.scrollHeight - innerHeight;
  progress.style.clipPath = `inset(0 ${100 - (max > 0 ? (scrollY / max) * 100 : 0)}% 0 0)`;
  const current = pages.filter((p) => p.getBoundingClientRect().top < innerHeight / 2).pop();
  if (current) folio.textContent = current.dataset.page;
  if (scrollY < innerHeight * 1.5) layers.forEach((n) => { n.style.transform = `translateY(${scrollY * n.dataset.speed}px)`; });
  if (innerWidth <= 760) return; // sur téléphone, les titres restent calés
  drifting.forEach((n) => {
    const r = n.parentElement.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) return;
    n.style.translate = `${(r.top - innerHeight * 0.4) * n.dataset.drift}px 0`;
  });
}
function onScroll() {
  if (waiting) return;
  waiting = true;
  requestAnimationFrame(paint);
}
addEventListener("scroll", onScroll, { passive: true });
paint();

// Les cases entrent en scène quand on arrive dessus. Si la bande-son joue, elles tombent sur le temps.
// On mesure leur position : un IntersectionObserver ignore les éléments encore masqués par clip-path.
if (animated) {
  let pending = [...document.querySelectorAll(".anim")];
  const show = (node) => {
    if (!window.zbeat?.playing) return node.classList.add("in");
    const go = () => node.classList.add("in");
    window.zbeat.queue.push(go);
    setTimeout(go, 600); // jamais d'attente longue, même dans un passage calme
  };
  let queued = false;
  const reveal = () => {
    queued = false;
    const limit = innerHeight * 0.93;
    pending = pending.filter((node) => {
      const r = node.getBoundingClientRect();
      if (r.top > limit || (!r.width && !r.height)) return true;
      show(node);
      return false;
    });
  };
  const check = () => { if (!queued) { queued = true; requestAnimationFrame(reveal); } };
  addEventListener("scroll", check, { passive: true });
  addEventListener("resize", check);
  addEventListener("load", check);
  reveal();
}

// Vignettes : changent la vue affichée dans la grande case du projet.
document.querySelectorAll(".media").forEach((media) => {
  const views = media.querySelectorAll(".view");
  const buttons = media.querySelectorAll(".thumbs button");
  buttons.forEach((button, i) => button.addEventListener("click", () => {
    buttons.forEach((b) => b.setAttribute("aria-pressed", String(b === button)));
    views.forEach((v, j) => {
      v.hidden = i !== j;
      v.classList.toggle("turn", i === j);
    });
  }));
});

// Le cordon de démarrage : une accélération de moteur, une seule fois par traction.
let revving;
$("cord").addEventListener("click", () => {
  clearTimeout(revving);
  const parts = [[$("cord"), "pulled"], [document.querySelector(".vroom"), "on"], [document.body, "revving"]];
  parts.forEach(([node, name]) => node.classList.remove(name));
  void document.body.offsetWidth; // relance les animations si on tire à nouveau
  parts.forEach(([node, name]) => node.classList.add(name));
  revving = setTimeout(() => parts.forEach(([node, name]) => node.classList.remove(name)), 950);
});

// Aoze : comparaison avant / après.
document.querySelectorAll(".compare input").forEach((range) =>
  range.addEventListener("input", () => range.parentElement.style.setProperty("--cut", range.value + "%")));

// Cadence : le compteur de clics.
let clicks = 0;
$("ball").addEventListener("click", () => {
  $("clicks").textContent = ++clicks;
  if (!animated) return;
  const arena = $("ball").parentElement;
  const hit = el("span", ["カチ", "パン!", "ドン"][clicks % 3]);
  hit.className = "hit";
  hit.style.left = 15 + Math.random() * 65 + "%";
  hit.style.top = 15 + Math.random() * 55 + "%";
  hit.addEventListener("animationend", () => hit.remove());
  arena.append(hit);
});
