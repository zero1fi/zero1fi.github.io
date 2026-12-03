// petite page pour supprimer les commentaires : <adresse de l'api>/admin
const headers = (type) => ({
  "content-type": `${type}; charset=utf-8`,
  "cache-control": "no-store",
  "x-content-type-options": "nosniff",
  "referrer-policy": "no-referrer",
  "content-security-policy": "default-src 'none'; script-src 'self'; connect-src 'self'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
});

const PAGE = `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>modération</title>
<style>body{font:15px/1.5 system-ui;background:#0d0b0c;color:#ebe5d8;max-width:720px;margin:30px auto;padding:0 16px}input,button{font:inherit;padding:8px 12px;border:2px solid #ebe5d8;background:none;color:inherit}button{cursor:pointer}li{list-style:none;border-bottom:1px solid #333;padding:12px 0;overflow-wrap:anywhere}li button{margin:6px 8px 0 0}ul{padding:0}</style>
<h1>Modération</h1><form id="f"><input id="t" type="password" placeholder="token admin" autocomplete="off"> <button>Voir</button></form><p id="m"></p><ul id="l"></ul><script src="/admin/app.js"></script>`;

const SCRIPT = `const $ = (id) => document.getElementById(id);
let token = "";
const call = (path, body) => fetch(path, { method: body ? "POST" : "GET", headers: { authorization: "Bearer " + token }, body: body && JSON.stringify(body) }).then((r) => r.json());
async function load() {
  const d = await call("/admin/comments");
  $("m").textContent = d.ok ? d.comments.length + " commentaire(s)" : "refusé : " + d.error;
  $("l").replaceChildren(...(d.comments || []).map((c) => {
    const li = document.createElement("li");
    const text = document.createElement("div");
    text.textContent = c.name + " · " + new Date(c.at).toLocaleString("fr-FR") + " : " + c.text;
    li.append(text);
    for (const [label, ban] of [["Supprimer", false], ["Supprimer et bannir", true]]) {
      const b = document.createElement("button");
      b.textContent = label;
      b.onclick = async () => { if (confirm(label + " ?")) { await call("/admin/delete", { id: c.id, ban }); load(); } };
      li.append(b);
    }
    return li;
  }));
}
$("f").onsubmit = (e) => { e.preventDefault(); token = $("t").value; load(); };`;

export const adminPage = () => new Response(PAGE, { headers: headers("text/html") });
export const adminScript = () => new Response(SCRIPT, { headers: headers("application/javascript") });
