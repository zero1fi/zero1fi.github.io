// Accès discret au challenge BREAK INTO ZERO + bannière de 24 h gagnée par le premier à finir.
// Aucun autre comportement du portfolio n'est modifié : sans bannière active, ce fichier n'ajoute rien à la page.
(() => {
  const local = ["localhost", "127.0.0.1"].includes(location.hostname);
  const API = local ? "" : "https://break-into-zero.A_REMPLACER.workers.dev"; // adresse de l'API une fois déployée
  const GAME = "break-into-zero/";

  // Entrée secrète : taper « break » (hors champ de saisie), ou suivre le message de la console.
  const word = "break"; let typed = "";
  addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test((e.target.tagName || ""))) return;
    if (e.key.length !== 1) return;
    typed = (typed + e.key.toLowerCase()).slice(-word.length);
    if (typed === word) location.href = GAME;
  });
  try {
    console.log("%cZERO1FI", "background:#d3141c;color:#fff;font:700 18px monospace;padding:2px 8px", "\nCurieux ? Il existe une porte dérobée : " + new URL(GAME, location.href).href);
  } catch {}

  if (API.includes("A_REMPLACER")) return; // backend non déployé : pas de bannière
  const esc = (s, n) => String(s || "").slice(0, n);
  fetch(API + "/api/banner", { credentials: "omit" }).then((r) => r.json()).then((d) => {
    const b = d && d.ok && d.banner;
    if (!b || !/^https?:\/\//.test(b.image)) return;
    const skew = (d.server_now || Date.now()) - Date.now();
    const live = () => b.expires_at > Date.now() + skew;
    if (!live()) return;

    const strip = document.createElement("aside");
    strip.className = "biz-banner";
    strip.setAttribute("aria-label", "Publicité : bannière gagnée au challenge BREAK INTO ZERO");
    const body = document.createElement("div");
    const img = new Image();
    img.src = b.image; img.alt = esc(b.title, 60); img.loading = "eager"; img.decoding = "async";
    img.width = b.width; img.height = b.height;
    const frame = b.link && /^https:\/\//.test(b.link) ? Object.assign(document.createElement("a"), { href: b.link, target: "_blank", rel: "sponsored noopener noreferrer nofollow" }) : document.createElement("span");
    frame.className = "biz-art"; frame.append(img);
    const info = document.createElement("p");
    const tag = document.createElement("b"); tag.textContent = "Publicité · BREAK INTO ZERO";
    info.append(tag, " — ", esc(b.title, 60), " · ", esc(b.description, 140), " (par ", esc(b.username, 20), ")");
    body.append(frame, info); strip.append(body);

    const style = document.createElement("style");
    style.textContent = `.biz-banner{position:relative;z-index:25;background:#0d0b0c;color:#ebe5d8;border-bottom:3px solid #d3141c;padding:10px 0 8px;text-align:center;font:12px/1.4 "Space Mono",ui-monospace,monospace}
.biz-banner .biz-art{display:block;width:min(1200px,calc(100% - 24px));margin:0 auto 6px}.biz-banner img{display:block;width:100%;height:auto;border:2px solid #ebe5d8}
.biz-banner p{margin:0 auto;width:min(1200px,calc(100% - 24px));overflow-wrap:anywhere}.biz-banner b{color:#d3141c}
.nav{top:var(--biz-h,0)!important}`;
    document.head.append(style);
    document.body.prepend(strip);

    // la barre du site est fixe : on la décale sous la bannière tant qu'elle est visible, puis elle reprend sa place
    const place = () => { document.documentElement.style.setProperty("--biz-h", Math.max(0, strip.offsetHeight - scrollY) + "px"); };
    addEventListener("scroll", place, { passive: true }); addEventListener("resize", place); img.addEventListener("load", place); place();
    // disparition automatique à l'heure d'expiration, même si la page reste ouverte
    const t = setInterval(() => { if (!live()) { strip.remove(); document.documentElement.style.removeProperty("--biz-h"); clearInterval(t); } }, 30000);
  }).catch(() => {});
})();
