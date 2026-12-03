# zero, le portfolio

Mon site : mes applis, mes sites et mon jeu, façon manga.

**https://zero1fi.github.io/**

HTML, CSS, JS, pas de build.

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

Si j'ajoute un service externe : l'autoriser dans la CSP d'`index.html` et mettre à jour les pages juridiques.

`repos.json` sert de secours quand l'API GitHub bloque. Pour le rafraîchir :

```
gh api "users/zero1fi/repos?per_page=100&sort=pushed" --jq '[.[] | select(.fork==false and .name!="zero1fi.github.io") | {name,html_url,description,language,stargazers_count}]' > repos.json
```

Tous droits réservés, voir `LICENSE`.
