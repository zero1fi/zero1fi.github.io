// Langue : français si le navigateur est en français, anglais sinon.
// « ?lang=en » ou « ?lang=fr » dans l'adresse force une langue.
// La page est écrite en français ; ce fichier ne contient que les versions anglaises.
(() => {
  const forced = new URLSearchParams(location.search).get("lang");
  const preferred = forced || (navigator.languages && navigator.languages[0]) || navigator.language || "fr";
  const english = !preferred.toLowerCase().startsWith("fr");
  window.tr = (fr, en) => (english ? en : fr);
  if (!english) return;

  // Clé : le texte français affiché. Valeur : le contenu anglais.
  const TEXT = {
    "Moi": "Me",
    "Projets": "Projects",
    "Les projets": "The projects",
    "Yo ! Moi c'est zero.": "Yo! I'm <strong>zero</strong>.",
    "Ici, c'est tout ce que j'ai codé.": "Here's everything I've coded.",
    "Et c'est gratos !": "<strong>And it's free!</strong>",
    "Voir les projets": "See the projects",
    "Mon GitHub ↗": "My GitHub ↗",
    "PrologueC'est qui, zero ?": "<small>Prologue</small>Who's zero?",
    "zero,dev français.": "zero,<br>French dev.",
    "Quand un outil me saoule, ou qu'il existe pas...": "When a tool annoys me, or doesn't exist...",
    "Je le code moi-même !": "<strong>I code it myself!</strong>",
    "Gratos, open source quand je peux, et tes data restent chez toi.": "Free, open source when I can, and your data stays with you.",
    "Sur Discord depuis le 9 mai 2023": "On Discord since May 9, 2023",
    "Copier mon tag": "Copy my tag",
    "Ouvrir mon profil Discord": "Open my Discord profile",
    "L'arc principalCe que j'ai ship": "<small>Main arc</small>What I shipped",
    "Chapitre 1": "Chapter 1",
    "Chapitre 2": "Chapter 2",
    "Chapitre 3": "Chapter 3",
    "Chapitre 4": "Chapter 4",
    "Chapitre 5": "Chapter 5",
    "Avant": "Before",
    "Après Aoze": "After Aoze",
    "Fais glisser pour comparer": "Drag to compare",
    "Aoze,le glow up de tes médias.": "Aoze,<br>a glow up for your media.",
    "Clip tout pixelisé ? Un clic, c'est clean.": "Pixelated clip? <strong>One click, it's clean.</strong>",
    "Upscale, nettoyage, fluidité et compression pour tes images, GIF et clips. Tout tourne en local sur ton PC : rien n'est upload.": "Upscaling, cleanup, smooth motion and compression for your images, GIFs and clips. It all runs locally on your PC: nothing gets uploaded.",
    "Windows Ultimate,le debug de ton PC.": "Windows Ultimate,<br>a debugger for your PC.",
    "Ton PC lag ? On trouve d'abord le coupable.": "PC lagging? <strong>Let's find the culprit first.</strong>",
    "Il scanne ton Windows 11, t'explique ce qui le ralentit et applique seulement des réglages documentés et annulables, après ton OK. Zéro tweak placebo, et la sécu reste ON.": "It scans your Windows 11, explains what's slowing it down and only applies documented, reversible settings, once you say OK. No placebo tweaks, and security stays ON.",
    "Voir le site ↗": "Visit the site ↗",
    "ZERO,mon client Discord.": "ZERO,<br>my Discord client.",
    "Discord, à ta sauce !": "<strong>Discord, your way!</strong>",
    "Léger et custom : thèmes, wallpapers, layouts et plugins (tous off par défaut). Il ne touche ni à ton mot de passe ni à ton token.": "Lightweight and custom: themes, wallpapers, layouts and plugins (all off by default). It never touches your password or your token.",
    "Projet indépendant, non affilié à Discord. Les clients modifiés sont une zone grise des conditions de Discord : à utiliser en connaissance de cause. Installeur non signé, Windows peut afficher un avertissement.": "Independent project, not affiliated with Discord. Modified clients are a grey area under Discord's terms: use it knowing that. The installer isn't signed, so Windows may warn you.",
    "clics à la mano": "<b id=\"clicks\">0</b> manual clicks",
    "Spamme la balle. Cadence, lui, a été testé à 300 CPS.": "Spam the ball. Cadence was tested at 300 CPS.",
    "Cadence,l'autoclick bien réglé.": "Cadence,<br>the finely tuned autoclicker.",
    "Parry ! Plus vite ! Encore !": "<strong>Parry! Faster! Again!</strong>",
    "Mon autoclicker pour Blade Ball, écrit en Rust, avec un HUD en jeu. Il envoie des clics normaux : pas de lecture mémoire, pas d'injection.": "My autoclicker for Blade Ball, written in Rust, with an in-game HUD. It sends normal clicks: no memory reading, no injection.",
    "Check les règles du jeu avant : un autoclick n'est pas autorisé partout.": "Check the game's rules first: autoclickers aren't allowed everywhere.",
    "La messagerie du jeu": "The in-game messenger",
    "Gramtele,joue au hacker.": "Gramtele,<br>play the hacker.",
    "NULL : « J'ai un petit taf pour toi. Bien payé. »": "NULL: “Got a little job for you. <strong>Pays well.</strong>”",
    "Un jeu d'enquête cyber dans ton navigateur : messagerie anonyme, vrai terminal, SQL, OSINT. 5 chapitres, 5 fins, rien à installer.": "A cyber investigation game in your browser: anonymous messenger, real terminal, SQL, OSINT. 5 chapters, 5 endings, nothing to install.",
    "Français et anglais": "French and English",
    "Jouer ↗": "Play ↗",
    "BonusMon GitHub": "<small>Bonus</small>My GitHub",
    "Tout mon code est là. Va fouiller !": "All my code is here. Go dig!",
    "GG, t'as tout lu !": "GG, you read it all!",
    "À suivre…": "To be continued…",
    "Codé en France": "Coded in France",
    "Tire !": "Pull!",
    "Chasseur de bugs": "Bug hunter",
    "Contrat avec le démon du bug": "Contract with the bug devil",
    "Je lui donne": "I give it",
    "mes nuits.": "my nights.",
    "Il me donne": "It gives me",
    "des idées de projets.": "project ideas.",
    "Clause secrète": "Secret clause",
    "ça marche toujours au deuxième essai.": "it always works on the second try.",
    "Signé : zero": "Signed: zero",
    "Mentions légales": "Legal notice (FR)",
    "Propriété intellectuelle": "Intellectual property (FR)",
    "Confidentialité": "Privacy (FR)",
    "Licences et crédits": "Licences and credits (FR)",
    "Retour en haut ↑": "Back to top ↑",
    "App Windows et site web": "Windows app and website",
    "App Windows 11 et site web": "Windows 11 app and website",
    "Client Discord pour Windows et Linux": "Discord client for Windows and Linux",
    "Autoclicker pour Blade Ball": "Autoclicker for Blade Ball",
    "Jeu dans le navigateur": "Browser game",
    "Ce qu'il y a dedans": "What's inside",
    "Les réglages d'un clip, dans l'app": "Clip settings, inside the app",
    "Le dashboard et son score de santé": "The dashboard and its health score",
    "La page Gaming": "The Gaming page",
    "Le debloat, app par app": "Debloat, app by app",
    "Les thèmes intégrés": "The built-in themes",
    "Les plugins, tous désactivés au départ": "The plugins, all off to begin with",
    "Les profils et le réglage de la cadence": "Profiles and click rate settings",
    "La page Performances": "The Performance page",
    "Le terminal, avec de vraies requêtes SQL": "The terminal, running real SQL queries",
    "Le brief d'une mission": "A mission briefing",
    "Upscale jusqu'à 8× et réduction du bruit": "Upscaling up to 8× and noise reduction",
    "Smooth Motion jusqu'à 120 FPS sur les clips": "Smooth Motion up to 120 FPS on clips",
    "Compression avec une taille max précise": "Compression to an exact maximum size",
    "Conversion entre clip, GIF et images": "Convert between clips, GIFs and images",
    "Scan rapide ou analyse complète, avec un score": "Quick scan or full analysis, with a score",
    "Chaque réglage noté dans un journal pour revenir en arrière": "Every setting is logged so you can undo it",
    "Debloat avec les apps classées par niveau de risque": "Debloat with apps ranked by risk level",
    "Réparation Windows avec DISM, SFC et chkdsk": "Windows repair with DISM, SFC and chkdsk",
    "Code public": "Public source",
    "8 thèmes de base, plus les tiens": "8 base themes, plus your own",
    "Wallpapers réglables zone par zone": "Wallpapers you can set area by area",
    "31 plugins intégrés, à activer un par un": "31 built-in plugins, enabled one by one",
    "Safe Mode avec Ctrl + Shift + Z": "Safe Mode with Ctrl + Shift + Z",
    "Profils Legit, Mid Legit et Ultra Hard": "Legit, Mid Legit and Ultra Hard profiles",
    "HUD affiché par-dessus le jeu": "HUD shown on top of the game",
    "Compte les clics vraiment reçus par le système": "Counts the clicks the system actually received",
    "Démarrage et arrêt avec F6": "Start and stop with F6",
    "Un terminal qui interprète vraiment ce que tu tapes": "A terminal that really interprets what you type",
    "SQLite qui tourne dans la page": "SQLite running inside the page",
    "Réputation et classement qui bougent selon tes actes": "Reputation and ranking that react to what you do",
    "Sauvegarde dans ton navigateur": "Saved in your browser",
  };

  const ATTRIBUTES = {
    "Photo de profil de zero": "zero's profile picture",
    "Carte Discord": "Discord card",
    "Image améliorée par Aoze": "Image enhanced by Aoze",
    "Image d'origine, petite et floue": "Original image, small and blurry",
    "Comparer avant et après": "Compare before and after",
    "Tableau de bord de Windows Ultimate": "Windows Ultimate dashboard",
    "Clique sur la balle": "Click the ball",
    "Conversation dans le jeu Gramtele": "Conversation in the Gramtele game",
    "Informations légales": "Legal information",
    "Contrat": "Contract",
    "Tire le cordon": "Pull the cord",
    "Sommaire": "Chapters",
    "Autres vues": "Other views",
    "Avant et après": "Before and after",
    "Réglages des clips": "Clip settings",
    "Thèmes": "Themes",
    "Tableau de bord": "Dashboard",
    "Messagerie": "Messenger",
    "Panneau de réglage des clips dans Aoze": "Clip settings panel in Aoze",
    "Page Gaming de Windows Ultimate": "Windows Ultimate Gaming page",
    "Page Debloat de Windows Ultimate": "Windows Ultimate Debloat page",
    "Réglages des thèmes dans ZERO": "Theme settings in ZERO",
    "Liste des plugins dans ZERO": "Plugin list in ZERO",
    "Tableau de bord de Cadence": "Cadence dashboard",
    "Page Performances de Cadence": "Cadence Performance page",
    "Terminal du jeu Gramtele": "Gramtele terminal",
    "Brief d'une mission de Gramtele": "Gramtele mission briefing",
  };

  // Les espaces (insécables comprises) sont normalisés avant la comparaison.
  const clean = (s) => s.replace(/\s+/g, " ").trim();

  document.documentElement.lang = "en";
  document.title = "zero, the portfolio";
  document.querySelector('meta[name="description"]').content = "Yo, I'm zero. My apps, my sites and my game: free, made in France.";
  document.querySelectorAll("h2, h4, p, li, a, span, small, button, figcaption, dt, dd").forEach((node) => {
    const value = TEXT[clean(node.textContent.replace(/^0(?= clics)/, ""))];
    if (node.isConnected && value !== undefined && !node.querySelector(".handle")) node.innerHTML = value;
  });
  document.querySelectorAll("[alt], [aria-label]").forEach((node) => {
    ["alt", "aria-label"].forEach((name) => {
      const value = ATTRIBUTES[node.getAttribute(name)];
      if (value) node.setAttribute(name, value);
    });
  });
})();
