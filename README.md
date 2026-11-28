# zero, le portfolio

Mon site : mes apps, mes sites et mon jeu, façon manga.

**En ligne : https://lololyeye.github.io/**

HTML, CSS et JavaScript, sans étape de build.

```
python -m http.server 5188
```

Les réglages (identifiant Discord, compte GitHub) sont dans `config.js`.

`repos.json` est la liste de secours affichée quand l'API GitHub refuse (60 demandes par heure). Pour la rafraîchir :

```
gh api "users/lololyeye/repos?per_page=100&sort=pushed" --jq '[.[] | select(.fork==false and .name!="lololyeye.github.io") | {name,html_url,description,language,stargazers_count}]' > repos.json
```

La page est en français ou en anglais selon la langue du navigateur (`?lang=en` ou `?lang=fr` pour forcer). Les textes anglais sont dans `i18n.js` : à mettre à jour quand un texte français change.
