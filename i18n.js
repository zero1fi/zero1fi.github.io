// Langue : français si le navigateur est en français, anglais sinon.
// « ?lang=en » ou « ?lang=fr » dans l'adresse force une langue.
// Chaque texte porte sa version anglaise dans la page : data-en, data-en-alt, data-en-label.
(() => {
  const forced = new URLSearchParams(location.search).get("lang");
  const preferred = forced || (navigator.languages && navigator.languages[0]) || navigator.language || "fr";
  const english = !preferred.toLowerCase().startsWith("fr");
  window.tr = (fr, en) => (english ? en : fr);
  if (!english) return;

  document.documentElement.lang = "en";
  document.title = "ZERO1FI, volume 01";
  document.querySelector('meta[name="description"]').content = "Yo, I'm zero. My apps, my sites and my game: free, made in France.";
  document.querySelectorAll("[data-en]").forEach((n) => { n.innerHTML = n.dataset.en; });
  document.querySelectorAll("[data-en-alt]").forEach((n) => { n.alt = n.dataset.enAlt; });
  document.querySelectorAll("[data-en-label]").forEach((n) => { n.setAttribute("aria-label", n.dataset.enLabel); });
})();
