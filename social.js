// visites, likes et messages. tout passe par le worker (dossier api/)
(() => {
  const api = window.CONFIG.api;
  if (!api) return;
  const $ = (id) => document.getElementById(id);
  const section = $("courrier"), wall = $("wall"), love = $("love"), form = $("write"), note = $("write-note");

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
    love.setAttribute("aria-pressed", String(liked));
    $("love-label").textContent = liked ? tr("Merci !", "Thanks!") : tr("J'aime", "Like");
  }

  const when = (at) => new Date(at).toLocaleDateString(document.documentElement.lang, { day: "numeric", month: "short" });

  function card(c) {
    const li = document.createElement("li");
    const text = document.createElement("p");
    const by = document.createElement("small");
    text.textContent = c.text;
    by.textContent = `${c.name} · ${when(c.at)}`;
    li.append(text, by);
    return li;
  }

  // une ligne qui défile ; la copie sert à boucler sans trou
  function row(items, reverse) {
    const track = document.createElement("div");
    track.className = "track-row" + (reverse ? " reverse" : "");
    const list = document.createElement("ul");
    list.append(...items.map(card));
    const copy = list.cloneNode(true);
    copy.setAttribute("aria-hidden", "true");
    track.append(list, copy);
    track.style.setProperty("--time", items.length * 7 + "s");
    return track;
  }

  function show(comments) {
    $("wall-empty").hidden = comments.length > 0;
    wall.classList.toggle("still", comments.length < 5);
    if (comments.length < 5) {
      const list = document.createElement("ul");
      list.append(...comments.map(card));
      wall.replaceChildren(list);
    } else if (comments.length < 12) {
      wall.replaceChildren(row(comments, false));
    } else {
      wall.replaceChildren(row(comments.filter((_, i) => i % 2 === 0), false), row(comments.filter((_, i) => i % 2), true));
    }
  }

  love.addEventListener("click", async () => {
    const liked = love.getAttribute("aria-pressed") !== "true";
    love.disabled = true;
    try {
      const data = await call("/like", { liked });
      if (data.ok) {
        hearts(data);
        love.classList.remove("hit-it");
        void love.offsetWidth;
        if (liked) love.classList.add("hit-it");
      } else $("love-label").textContent = tr("Doucement !", "Slow down!");
    } catch {}
    love.disabled = false;
  });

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
    try {
      const [stats, mail] = await Promise.all([call("/visit", {}), call("/comments")]);
      if (!stats.ok || !mail.ok) return;
      section.hidden = false;
      digits(stats.views);
      hearts(stats);
      show(mail.comments);
      dispatchEvent(new Event("resize")); // pour que main.js voie les nouvelles cases
    } catch {} // api en panne : la section reste cachée
  }
  start();
})();
