# zero, le portfolio

Mon site : mes applis, mes sites et mon jeu, façon manga.

**https://zero1fi.github.io/**

HTML, CSS, JS, pas de build. Les vues, likes et messages passent par un petit worker Cloudflare (`api/`).

```
python -m http.server 5188
```

## Pour m'y retrouver

- `config.js` : id Discord et compte GitHub
- textes anglais : attributs `data-en` dans la page (`?lang=en` pour voir)
- `assets/shots/` : captures des projets, une grande et une `-mini` par vue
- `theme.js` / `theme.css` : mode sombre
- `audio.js` : la musique (lecteur YouTube, chargé seulement si on accepte). `track.js` = le beat, à refaire si je change de morceau
- les animations restent toujours actives, c'est voulu

## Vues, likes, messages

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

Tous droits réservés, voir `LICENSE`.
