// visites, likes et messages. tout passe par le worker (dossier api/)
(() => {
  const api = window.CONFIG.api;
  if (!api) return;
  const $ = (id) => document.getElementById(id);
  const section = $("courrier"), wall = $("wall"), form = $("write"), note = $("write-note");
  const ticker = $("ticker"), roll = $("t-roll");
  const hearted = [$("love"), $("t-love")];
  let latest = [], shown = 9, width = 0;

  const ERRORS = {
    forbidden_words: tr("Y'a des mots interdits dans ton message.", "Your message has forbidden words."),
    no_links: tr("Pas de liens.", "No links."),
    bad_name: tr("Pseudo : 2 à 20 caractères (lettres, chiffres, _ . -).", "Nickname: 2 to 20 characters (letters, digits, _ . -)."),
    reserved_name: tr("Ce pseudo est pris.", "That nickname is taken."),
    bad_text: tr("Message : 2 à 240 caractères.", "Message: 2 to 240 characters."),
    spam: tr("Ça ressemble à du spam.", "That looks like spam."),
    duplicate: tr("Ce message est déjà là.", "That message is already there."),
    slow_down: tr("Doucement, réessaie dans un moment.", "Slow down, try again in a bit."),
    banned: tr("Tu peux plus écrire ici.", "You can't post here anymore."),
  };

  async function call(path, body) {
    // content-type texte : pas de requête OPTIONS en plus
    const res = await fetch(api + path, body ? { method: "POST", body: JSON.stringify(body), credentials: "omit" } : { credentials: "omit" });
    return res.json();
  }

  function digits(n) {
    const box = $("views");
    box.setAttribute("aria-label", String(n));
    box.replaceChildren(...String(n).padStart(6, "0").split("").map((d, i) => {
      const cell = document.createElement("i");
      cell.textContent = d;
      cell.style.animationDelay = i * 70 + "ms";
      return cell;
    }));
  }

  function hearts({ likes, liked }) {
    $("likes").textContent = likes;
    $("t-likes").textContent = likes;
    hearted.forEach((b) => b.setAttribute("aria-pressed", String(liked)));
    $("love-label").textContent = liked ? tr("Merci !", "Thanks!") : tr("J'aime", "Like");
  }

  const when = (at) => new Date(at).toLocaleDateString(document.documentElement.lang, { day: "numeric", month: "short" });

  function make(tag, text, cls) {
    const el = document.createElement(tag);
    el.textContent = text;
    if (cls) el.className = cls;
    return el;
  }

  // le mur : les plus récents d'abord
  function wallUp() {
    wall.replaceChildren(...latest.slice(0, shown).map((c) => {
      const li = document.createElement("li");
      li.append(make("b", c.name), make("p", c.text), make("time", when(c.at)));
      return li;
    }));
    $("more").hidden = latest.length <= shown;
    $("wall-empty").hidden = latest.length > 0;
  }

  // le bandeau en bas d'écran : on répète jusqu'à remplir la largeur, puis une copie pour boucler
  function tick() {
    const items = latest.slice(0, 30).map((c) => {
      const li = document.createElement("li");
      li.append(make("b", c.name), make("span", c.text));
      return li;
    });
    if (!items.length) items.push(make("li", tr("Pas encore de message, lance le premier", "No messages yet, start it off")));
    const list = document.createElement("ul");
    list.append(...items);
    roll.replaceChildren(list);
    for (let i = 0; i < 20 && list.offsetWidth < roll.clientWidth; i++) {
      list.append(...items.map((li) => {
        const again = li.cloneNode(true);
        again.setAttribute("aria-hidden", "true");
        return again;
      }));
    }
    const copy = list.cloneNode(true);
    copy.setAttribute("aria-hidden", "true");
    roll.append(copy);
    roll.style.setProperty("--time", list.offsetWidth / 60 + "s"); // 60 px par seconde
    width = roll.clientWidth;
  }

  function show(comments) {
    latest = comments;
    wallUp();
    tick();
  }

  $("more").addEventListener("click", () => {
    shown += 9;
    wallUp();
    dispatchEvent(new Event("resize"));
  });

  addEventListener("resize", () => { if (!ticker.hidden && roll.clientWidth !== width) tick(); });

  hearted.forEach((button) => button.addEventListener("click", async () => {
    const liked = button.getAttribute("aria-pressed") !== "true";
    hearted.forEach((b) => { b.disabled = true; });
    try {
      const data = await call("/like", { liked });
      if (data.ok) {
        hearts(data);
        button.classList.remove("hit-it");
        void button.offsetWidth;
        if (liked) button.classList.add("hit-it");
      } else $("love-label").textContent = tr("Doucement !", "Slow down!");
    } catch {}
    hearted.forEach((b) => { b.disabled = false; });
  }));

  form.elements.text.addEventListener("input", () => { $("count").textContent = `${form.elements.text.value.length} / 240`; });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const button = form.querySelector("button");
    const { name, text, website } = form.elements;
    button.disabled = true;
    note.className = "write-note";
    note.textContent = "";
    try {
      const data = await call("/comments", { name: name.value, text: text.value, website: website.value });
      if (data.ok) {
        show(data.comments);
        text.value = "";
        $("count").textContent = "0 / 240";
        note.classList.add("ok");
        note.textContent = tr("Envoyé, merci !", "Sent, thanks!");
      } else {
        note.classList.add("bad");
        note.textContent = ERRORS[data.error] || tr("Ça a pas marché, réessaie.", "That didn't work, try again.");
      }
    } catch {
      note.classList.add("bad");
      note.textContent = tr("Serveur injoignable.", "Server unreachable.");
    }
    button.disabled = false;
  });

  async function start() {
    document.body.classList.add("has-ticker"); // la place est réservée tout de suite
    try {
      const [stats, mail] = await Promise.all([call("/visit", {}), call("/comments")]);
      if (!stats.ok || !mail.ok) throw new Error();
      section.hidden = false;
      ticker.hidden = false;
      digits(stats.views);
      hearts(stats);
      show(mail.comments);
      document.fonts.ready.then(tick); // les largeurs changent quand les polices arrivent
      dispatchEvent(new Event("resize")); // pour que main.js voie les nouvelles cases
    } catch {
      document.body.classList.remove("has-ticker"); // api en panne : rien ne s'affiche
    }
  }
  start();
})();
