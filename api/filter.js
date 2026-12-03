// mots interdits dans les pseudos et les commentaires

// racismes, insultes lgbtphobes etc : refusés même collés à autre chose
const HARD = [
  /n+[i1]+g{2,}(e+r+|a+|u+h+)/, /^n+e+g+r+o+s*$/, /n+e+g+r+e+s*s+e/, /b+o+u+g+n+o+u+l/, /^b+i+c+o+t+s*$/, /y+o+u+p+i+n/, /c+h+i+n+t+o+k/,
  /f+a+g{2,}o+t/, /t+a+r+l+o+u+z/, /e+n+c+u+l+/, /f+i+l+s+d+e+p+u+t/, /^n+i+q+u+(e+r*s*|e+z+)$/, /n+i+k+e+t+a+/, /^s+a+l+o+p+(e+s*|a+r+d+s*|e+r+i+e+s*)?$/, /c+o+n+n+a+s+s?/, /c+o+n+n+a+r+d/,
  /p+u+t+a+i*n*s*d+e+t+a+/, /p+e+t+a+s+s/, /e+n+f+o+i+r/, /m+o+t+h+e+r+f+u+c+k/, /f+u+c+k/, /h+i+t+l+e+r/, /^h+e+i+l+$/, /s+u+i+c+i+d+e+t+o+i/, /k+i+l+y+o+u+r+s+e+l+f/,
];

// mots courts : seulement s'ils sont seuls, sinon "pdf" ou "contenu" seraient bloqués
const WORDS = new Set((
  "pute putes putain pd pede pedes tapette tapettes gouine travelo negre negres nigga niga nig kys fdp ntm tg ftg con cons conne connes " +
  "debile mongol mongolien trisomique batard batards bite bites couille couilles nazi nazis porc pedophile violeur " +
  "shit bitch cunt dick pussy whore slut faggot fag " +
  "merdeux bouffon"
).split(" "));

const LEET = { 0: "o", 1: "i", 3: "e", 4: "a", 5: "s", 7: "t", 8: "b", "@": "a", $: "s", "€": "e" };

export function normalize(s) {
  return String(s)
    .normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase()
    .replace(/!(?=\p{L})/gu, "i")
    .replace(/[0134578@$€]/g, (c) => LEET[c]);
}

export function forbidden(s) {
  const words = normalize(s).split(/[^a-z]+/).filter(Boolean);
  // "n i g g e r" ou "n.i.g.g.e.r" : on recolle les lettres isolées
  const glued = [];
  let run = "";
  for (const w of words) {
    if (w.length === 1) { run += w; continue; }
    if (run) glued.push(run);
    run = "";
    glued.push(w);
  }
  if (run) glued.push(run);

  const whole = glued.join("");
  if (/f+i+l+s+d+e+p+u+t|n+i+q+u+e+t+a|f+e+r+m+e+t+a+g+u+e+u+l|s+u+i+c+i+d+e+t+o+i|k+i+l+y+o+u+r+s+e+l+f/.test(whole)) return true;
  return glued.some((w) => WORDS.has(w) || WORDS.has(w.replace(/(.)\1+/g, "$1")) && w.length > 4 || HARD.some((re) => re.test(w)));
}

const LINK = /(https?:|www\.|\b[\w-]+\.(com|fr|net|org|gg|io|me|ru|xyz|tk|link|shop|top)\b|discord\.gg|t\.me\/)/i;
const RESERVED = /^(zero|zero1fi|zeroifi|admin|administrateur|modo|moderateur|owner|staff)$/;
const INVISIBLE = /[\p{Cc}\p{Cf}ㅤᅟᅠ]/gu;

const tidy = (s) => String(s ?? "").normalize("NFC").replace(/\s+/g, " ").replace(INVISIBLE, "").replace(/(\p{M}{2})\p{M}+/gu, "$1").trim();

export function check(rawName, rawText) {
  const name = tidy(rawName);
  const text = tidy(rawText);
  if (name.length < 2 || name.length > 20 || !/^[\p{L}\p{N} _.\-]+$/u.test(name)) return { ok: false, error: "bad_name" };
  if (RESERVED.test(normalize(name).replace(/[^a-z]/g, "")) || RESERVED.test(name.toLowerCase().replace(/[^a-z0-9]/g, ""))) return { ok: false, error: "reserved_name" };
  if (text.length < 2 || text.length > 240) return { ok: false, error: "bad_text" };
  if (LINK.test(text) || LINK.test(name)) return { ok: false, error: "no_links" };
  if (forbidden(name) || forbidden(text)) return { ok: false, error: "forbidden_words" };
  if (/(.)\1{11,}/u.test(text)) return { ok: false, error: "spam" };
  return { ok: true, name, text };
}
