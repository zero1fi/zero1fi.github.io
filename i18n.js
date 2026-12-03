// fr si le navigateur est en fr, sinon en. ?lang=fr / ?lang=en pour forcer
// les textes anglais sont dans les attributs data-en*
(() => {
  const forced = new URLSearchParams(location.search).get("lang");
  const preferred = forced || (navigator.languages && navigator.languages[0]) || navigator.language || "fr";
  const english = !preferred.toLowerCase().startsWith("fr");
  window.tr = (fr, en) => (english ? en : fr);
  if (!english) return;

  document.documentElement.lang = "en";
  document.title = "ZERO1FI, volume 01";
  document.querySelector('meta[name="description"]').content = "Hey, I'm zero. I've made some apps, some sites and a game, and it's all free.";
  document.querySelectorAll("[data-en]").forEach((n) => { n.innerHTML = n.dataset.en; });
  document.querySelectorAll("[data-en-alt]").forEach((n) => { n.alt = n.dataset.enAlt; });
  document.querySelectorAll("[data-en-label]").forEach((n) => { n.setAttribute("aria-label", n.dataset.enLabel); });
})();
