# zero, le portfolio

Mon site : mes apps, mes sites et mon jeu, façon manga.

**En ligne : https://zero1fi.github.io/**

HTML, CSS et JavaScript, sans étape de build.

```
python -m http.server 5188
```

Les réglages (identifiant Discord, compte GitHub) sont dans `config.js`.

`repos.json` est la liste de secours affichée quand l'API GitHub refuse (60 demandes par heure). Pour la rafraîchir :

```
gh api "users/zero1fi/repos?per_page=100&sort=pushed" --jq '[.[] | select(.fork==false and .name!="zero1fi.github.io") | {name,html_url,description,language,stargazers_count}]' > repos.json
```

La page est en français ou en anglais selon la langue du navigateur (`?lang=en` ou `?lang=fr` pour forcer). Les textes anglais sont dans `i18n.js` : à mettre à jour quand un texte français change.

Les captures des projets sont dans `assets/shots/` (une grande image et une vignette `-mini` par vue) : ce sont de vraies captures des applications.

Les animations font partie de la direction artistique : elles sont toujours actives, sans bouton pour les couper.

## Droits

Tous droits réservés, voir `LICENSE`. Les pages juridiques sont à mettre à jour dès qu'un service externe, un stockage ou une ressource tierce change.

## Thème

Clair par défaut ; le bouton en bas à droite passe en sombre (`theme.js`, `theme.css`).

## Bande-son

« in the pool » (The Dreamer Piano) est lue par le lecteur officiel YouTube, chargé seulement après l'accord du visiteur (`audio.js`). `track.js` est le relevé du rythme utilisé pour les animations : à refaire si le morceau change. Aucun fichier audio n'est publié.
