// clair par défaut. chargé dans le <head> pour éviter le flash
(() => {
  const root = document.documentElement;
  // pas d'affichage dans l'iframe d'un autre site
  if (window.top !== window.self) { root.style.display = "none"; return; }
  const apply = (dark) => {
    if (dark) root.dataset.theme = "dark";
    else delete root.dataset.theme;
  };
  try { apply(localStorage.getItem("theme") === "dark"); } catch {}

  const MOON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z"/></svg>';
  const SUN = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.5"/><path d="M12 1.5v3M12 19.5v3M1.5 12h3M19.5 12h3M4.6 4.6l2.1 2.1M17.3 17.3l2.1 2.1M19.4 4.6l-2.1 2.1M6.7 17.3l-2.1 2.1"/></svg>';

  addEventListener("DOMContentLoaded", () => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "theme-switch";
    const show = () => {
      const dark = root.dataset.theme === "dark";
      const english = root.lang === "en";
      button.innerHTML = dark ? SUN : MOON;
      button.setAttribute("aria-label", dark ? (english ? "Switch to light mode" : "Passer en mode clair") : (english ? "Switch to dark mode" : "Passer en mode sombre"));
      button.title = button.getAttribute("aria-label");
      document.querySelector('meta[name="theme-color"]').content = dark ? "#000000" : "#0b0b0b";
    };
    button.addEventListener("click", () => {
      const dark = root.dataset.theme !== "dark";
      const change = () => { apply(dark); show(); };
      try { localStorage.setItem("theme", dark ? "dark" : "light"); } catch {}
      // transition en balayage si le navigateur sait faire
      if (document.startViewTransition) document.startViewTransition(change);
      else change();
    });
    show();
    document.body.append(button);
  });
})();
