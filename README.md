<div align="center">

<a href="https://zero1fi.github.io/"><img src="assets/readme-banner.svg" width="100%" alt="ZERO, VOL.01 — le portfolio, façon manga" /></a>

[![Lire le volume](https://img.shields.io/badge/lire_le_volume-zero1fi.github.io-d3141c?style=for-the-badge&labelColor=0d0b0c)](https://zero1fi.github.io/)
[![HTML CSS JS](https://img.shields.io/badge/HTML_CSS_JS-pas_de_build-ebe5d8?style=for-the-badge&labelColor=0d0b0c)](#目次--pour-my-retrouver)
[![Cloudflare Workers](https://img.shields.io/badge/API-Cloudflare_Workers-ebe5d8?style=for-the-badge&labelColor=0d0b0c&logo=cloudflareworkers&logoColor=ebe5d8)](#開発記録--vues-likes-messages)

<br />

<a href="https://zero1fi.github.io/"><img src="assets/og.png" width="820" alt="Aperçu du site zero1fi.github.io" /></a>

</div>

<br />

> [!NOTE]
> **Mon site, en volume relié.** Mes applis, mes sites et mon jeu, présentés comme les chapitres d'un manga : trames, bulles, onomatopées et un mode nuit.
> *My portfolio, drawn like a manga volume. French first, English with `?lang=en`.*

<p align="center"><img src="assets/readme-divider.svg" width="100%" alt="" /></p>

## 第一話 — Ce qu'il y a dedans

| | |
|---|---|
| 📖 **Les chapitres** | Épure, Mégapole, Tapis, Aoze, Windows Ultimate, Gramtele, Zero Client, Cadence… avec captures et avant / après. |
| 💬 **Le courrier des lecteurs** | Vues, likes et messages, via un petit worker Cloudflare. |
| 🎧 **La bande-son** | Musique optionnelle (lecteur YouTube chargé seulement si tu acceptes), synchronisée sur le beat. |
| 🌗 **Mode nuit** | Le papier devient nuit, l'encre devient claire. |
| 🇬🇧 **FR / EN** | Français par défaut, anglais avec `?lang=en`. |

<p align="center"><img src="assets/readme-divider.svg" width="100%" alt="" /></p>

## 第二話 — Lancer en local

HTML, CSS, JS, pas de build.

```
python -m http.server 5188
```

<p align="center"><img src="assets/readme-divider.svg" width="100%" alt="" /></p>

## 第三話 — Notes de dev

### 目次 — Pour m'y retrouver

- `config.js` : id Discord et compte GitHub
- textes anglais : attributs `data-en` dans la page (`?lang=en` pour voir)
- `assets/shots/` : captures des projets, une grande et une `-mini` par vue
- `theme.js` / `theme.css` : mode sombre
- `audio.js` : la musique (lecteur YouTube, chargé seulement si on accepte). `track.js` = le beat, à refaire si je change de morceau
- les animations restent toujours actives, c'est voulu

### 開発記録 — Vues, likes, messages

Tester en local (base en mémoire, rien à installer, Node 22+) :

```
node api/dev.mjs
npm test --prefix api
```

Mettre en ligne, une seule fois, depuis `api/` :

```
npx wrangler login
npx wrangler d1 create zero1fi
npx wrangler d1 execute zero1fi --remote --file=schema.sql
npx wrangler secret put SALT
npx wrangler secret put ADMIN_TOKEN
npx wrangler deploy
```

L'id donné par `d1 create` va dans `wrangler.toml`. `SALT` et `ADMIN_TOKEN` : deux longues chaînes au hasard (24 caractères minimum), jamais dans le dépôt. Ensuite mettre l'adresse du worker dans `api` (`config.js`) et dans `connect-src` (`index.html`).

Supprimer un message ou bloquer quelqu'un : `adresse-du-worker/admin`.

Si j'ajoute un service externe : l'autoriser dans la CSP d'`index.html` et mettre à jour les pages juridiques.

`repos.json` sert de secours quand l'API GitHub bloque. Pour le rafraîchir :

```
gh api "users/zero1fi/repos?per_page=100&sort=pushed" --jq '[.[] | select(.fork==false and .name!="zero1fi.github.io") | {name,html_url,description,language,stargazers_count}]' > repos.json
```

<p align="center"><img src="assets/readme-divider.svg" width="100%" alt="" /></p>

<a href="https://zero1fi.github.io/"><img src="assets/readme-end.svg" width="100%" alt="To be continued" /></a>

<div align="center">

<sub>Tous droits réservés, voir <a href="LICENSE">LICENSE</a>. Fait par <a href="https://github.com/zero1fi">zero</a>.</sub>

</div>
