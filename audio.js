// Bande-son : « in the pool » (The Dreamer Piano), lue par le lecteur officiel YouTube.
// Rien n'est demandé à YouTube avant l'accord du visiteur ; ensuite la musique démarre à chaque visite,
// jusqu'à ce qu'il la coupe. Le site suit le rythme grâce au relevé de track.js.
(() => {
  const track = window.ZERO_TRACK;
  const $ = (id) => document.getElementById(id);
  const player = $("player");
  const cards = { idle: $("sound-idle"), ask: $("sound-ask"), on: $("sound-on") };
  const start = $("sound-start");
  const volume = $("sound-volume");
  const bars = [...player.querySelectorAll(".eq i")];
  const chain = document.querySelector(".chain-zero");
  const links = chain.querySelectorAll(".links, .rivets");
  const redfield = document.querySelector(".redfield");

  // le rythme partagé avec le reste du site : les apparitions attendent le prochain temps fort
  const beat = (window.zbeat = { playing: false, queue: [] });
  const release = () => { beat.queue.splice(0).forEach((show) => show()); };

  let yt, ready = false, wanted = false, frame, travelled = 0, pulse = 0, level = 0, next = 0, last = 0, clock = 0, stamp = 0;

  const choice = () => { try { return localStorage.getItem("sound"); } catch { return null; } };
  const remember = (value) => { try { localStorage.setItem("sound", value); } catch {} };

  function show(name) {
    Object.entries(cards).forEach(([key, node]) => { node.hidden = key !== name; });
    player.dataset.state = name;
  }

  function reflect(playing) {
    beat.playing = playing;
    player.classList.toggle("playing", playing);
    start.textContent = playing ? tr("❚❚ Couper le son", "❚❚ Sound off") : tr("▶ Mettre le son", "▶ Sound on");
    cancelAnimationFrame(frame);
    if (playing) {
      stopWaiting();
      frame = requestAnimationFrame(tick);
    } else {
      bars.forEach((bar) => { bar.style.transform = ""; });
      chain.style.removeProperty("--beat-scale");
      redfield.style.removeProperty("--drive");
      release();
    }
  }

  // position dans le morceau : YouTube la rafraîchit par à-coups, on complète entre deux
  function position(now) {
    const t = yt.getCurrentTime();
    if (t !== clock) { clock = t; stamp = now; }
    return clock + Math.min(0.4, (now - stamp) / 1000);
  }

  function tick(now) {
    const t = position(now);
    const target = (track.level[Math.floor(t / track.step)] || 0) / 99;
    level += (target - level) * 0.12;
    if (t < last - 1) next = 0; // le morceau a recommencé
    while (next < track.beats.length && track.beats[next] <= t) {
      if (t - track.beats[next] < 0.3) { pulse = 1; release(); }
      next++;
    }
    last = t;
    pulse *= 0.9;

    // la chaîne tourne plus vite quand le morceau monte ; elle se gonfle sur les temps forts
    travelled -= 0.4 + level * 4.5;
    links.forEach((l) => { l.style.strokeDashoffset = travelled; });
    chain.style.setProperty("--beat-scale", (1 + pulse * 0.035 + level * 0.015).toFixed(4));
    redfield.style.setProperty("--drive", (0.45 + level * 0.55).toFixed(3));
    bars.forEach((bar, i) => {
      const wave = 0.55 + 0.45 * Math.sin(now / (90 + i * 23) + i);
      bar.style.transform = `scaleY(${Math.max(0.12, Math.min(1, level * wave + pulse * 0.4))})`;
    });
    frame = requestAnimationFrame(tick);
  }

  // si le navigateur refuse le son automatique, la musique part au premier geste
  const GESTURES = ["pointerup", "keydown", "touchend"];
  function onGesture(event) {
    if (event.target.closest?.("#player, #sound-start")) return;
    stopWaiting();
    if (wanted && ready && !beat.playing) yt.playVideo();
  }
  function stopWaiting() { GESTURES.forEach((type) => removeEventListener(type, onGesture, true)); }
  function waitForGesture() { GESTURES.forEach((type) => addEventListener(type, onGesture, true)); }

  function loadApi() {
    return new Promise((resolve, reject) => {
      if (window.YT?.Player) return resolve();
      window.onYouTubeIframeAPIReady = resolve;
      const script = document.createElement("script");
      script.src = "https://www.youtube.com/iframe_api";
      script.onerror = reject;
      document.head.append(script);
    });
  }

  async function open() {
    wanted = true;
    show("on");
    waitForGesture();
    if (yt) { if (ready) yt.playVideo(); return; }
    try { await loadApi(); } catch { close(); return; }
    if (yt || !wanted) return;
    yt = new YT.Player("yt-player", {
      width: 200,
      height: 200,
      videoId: track.video,
      host: "https://www.youtube-nocookie.com",
      playerVars: { autoplay: 1, controls: 1, playsinline: 1, rel: 0, origin: location.origin },
      events: {
        onReady: () => { ready = true; yt.setVolume(Number(volume.value)); if (wanted) yt.playVideo(); },
        onStateChange: ({ data }) => {
          if (data === YT.PlayerState.ENDED) { yt.seekTo(0); yt.playVideo(); return; }
          if (data === YT.PlayerState.BUFFERING) return;
          reflect(data === YT.PlayerState.PLAYING);
        },
      },
    });
  }

  // couper ferme le lecteur : YouTube n'autorise pas la lecture d'un lecteur caché
  function close() {
    wanted = false;
    stopWaiting();
    if (ready) yt.pauseVideo();
    reflect(false);
    show("idle");
  }

  const accept = () => { remember("on"); open(); };
  const refuse = () => { remember("off"); close(); };
  $("sound-accept").addEventListener("click", accept);
  $("sound-refuse").addEventListener("click", refuse);
  $("sound-close").addEventListener("click", refuse);
  cards.idle.addEventListener("click", accept);
  start.addEventListener("click", () => (beat.playing ? refuse() : accept()));
  volume.addEventListener("input", () => { if (ready) yt.setVolume(Number(volume.value)); });

  // en arrière-plan le son s'arrête, puis reprend au retour
  let interrupted = false;
  document.addEventListener("visibilitychange", () => {
    if (!ready) return;
    if (document.hidden && beat.playing) { interrupted = true; yt.pauseVideo(); }
    else if (!document.hidden && interrupted) { interrupted = false; if (wanted) yt.playVideo(); }
  });

  player.hidden = false;
  start.hidden = false;
  reflect(false);
  if (choice() === "on") open();
  else show(choice() === "off" ? "idle" : "ask");
})();
