// Spelbende – sjoeltoernooi. Scores op de telefoon van de spelleider, de stand live op de tv (?tv=CODE).
{
const SB_URL = "https://uzcgzxbojidnntktkcqo.supabase.co";
const SB_KEY = "sb_publishable_xxTjwOzmP_ln5noprMhNvQ_1h3r5wMG";
const TVCODE = (new URLSearchParams(location.search).get("tv") || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 8);
const app = document.getElementById("app");
const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const STENEN = 30; // schijven per beurt
const POORTEN = 4;
const SERIE = 20; // elke complete serie (één schijf in elke poort) telt 20 punten, inclusief de bonus

// Staat: namen, beurten (rondes per speler), waarden per poort, schema met ingevulde beurten, code voor de tv.
let hostSend = null; // zet zodra de spelleider verbonden is; vóór de eerste save() nodig
let S = { code: "", namen: [], beurten: 2, waarden: [2, 3, 4, 1], sched: [] };
try { Object.assign(S, JSON.parse(localStorage.getItem("sb_sjoel")) || {}); } catch (e) {}
if (!S.code) { S.code = Array.from({ length: 4 }, () => "ABCDEFGHJKLMNPQRSTUVWXYZ"[Math.floor(Math.random() * 24)]).join(""); save(); }

function save() {
  try { localStorage.setItem("sb_sjoel", JSON.stringify(S)); } catch (e) {}
  sendState();
}
const sum = c => c.reduce((a, b) => a + b, 0);
// Punten van één beurt: complete series eerst (20 per serie), de rest per poort met de poortwaarde.
const puntenVan = (c, w) => { const s = Math.min(...c); return s * SERIE + c.reduce((a, n, i) => a + (n - s) * w[i], 0); };
const puntenBeurt = c => puntenVan(c, S.waarden);
const ranking = () => rankingOf({ namen: S.namen, waarden: S.waarden, sched: S.sched });
const current = () => S.sched.find(x => !x.c) || null;
const finished = () => S.sched.length > 0 && !current();

// ---------- Verbinding met de tv (Supabase Realtime Broadcast, zelfde aanpak als bordspel) ----------
let SB = null;
function openChan(name, onMsg) {
  SB = SB || supabase.createClient(SB_URL, SB_KEY, { realtime: { params: { eventsPerSecond: 20 } } });
  const ch = SB.channel(name, { config: { broadcast: { self: false } } });
  ch.on("broadcast", { event: "m" }, ({ payload }) => onMsg(payload));
  let ready = false; const queue = [];
  ch.subscribe(st => { if (st === "SUBSCRIBED") { ready = true; queue.splice(0).forEach(p => ch.send(p)); } });
  return m => { const p = { type: "broadcast", event: "m", payload: m }; if (ready) ch.send(p).catch(() => {}); else queue.push(p); };
}
function sendState() {
  if (hostSend) hostSend({ t: "state", S: { namen: S.namen, beurten: S.beurten, waarden: S.waarden, sched: S.sched } });
}

// ---------- Tv-weergave ----------
function tvRender(T) {
  if (!T) { app.innerHTML = `<div class="tv"><h1>Sjoeltoernooi</h1><p class="mute">Wachten op de spelleider…</p></div>`; return; }
  const cur = T.sched.find(x => !x.c);
  const done = T.sched.filter(x => x.c);
  const last = done[done.length - 1];
  const rk = rankingOf(T);
  const kop = cur
    ? `<p class="mute">Aan de beurt: <b>${esc(T.namen[cur.p])}</b> · beurt ${cur.r + 1} van ${T.beurten}</p>`
    : `<p class="big">Uitslag</p>`;
  const laatste = last ? `<p class="mute">Laatste beurt: ${esc(T.namen[last.p])}, ${puntenBeurt2(T, last.c)} punten</p>` : "";
  app.innerHTML = `<div class="tv"><h1>Sjoeltoernooi</h1>${kop}${laatste}
    <table><tr><th>#</th><th>Naam</th><th class="num">Totaal</th><th class="num">Beste</th><th class="num">Beurten</th></tr>
    ${rk.map((r, i) => `<tr><td>${i + 1}</td><td>${esc(r.n)}</td><td class="num"><b>${r.total}</b></td><td class="num">${r.best}</td><td class="num">${r.done}/${T.beurten}</td></tr>`).join("")}
    </table></div>`;
}
function puntenBeurt2(T, c) { return puntenVan(c, T.waarden); }
function rankingOf(T) {
  return T.namen.map((n, p) => {
    const pts = T.sched.filter(x => x.p === p && x.c).map(x => puntenBeurt2(T, x.c));
    return { n, total: pts.reduce((a, b) => a + b, 0), best: pts.length ? Math.max(...pts) : 0, done: pts.length };
  }).sort((a, b) => b.total - a.total || b.best - a.best || a.n.localeCompare(b.n, "nl"));
}

// ---------- Telefoon (spelleider) ----------
function hostRender() {
  if (!S.sched.length) return setupRender();
  const cur = current();
  const rk = ranking();
  let h = `<h1>Sjoeltoernooi</h1>`;
  if (cur) {
    h += `<div class="card"><p class="mute">Beurt ${cur.r + 1} van ${S.beurten} · speler ${cur.p + 1} van ${S.namen.length}</p>
      <h2>${esc(S.namen[cur.p])} is aan de beurt</h2>
      <p class="mute">Vul per poort in hoeveel schijven er na de drie worpen in liggen. Totaal max. ${STENEN} schijven. Elke complete serie telt ${SERIE} punten.</p>
      <div class="poorten">${S.waarden.map((w, i) => `<label>Poort ${i + 1}<small>${w} pt per schijf</small><input type="number" inputmode="numeric" min="0" max="${STENEN}" value="0" data-k="${i}"></label>`).join("")}</div>
      <p id="telling" class="mute">Schijven: 0 · punten: 0</p>
      <div class="row"><button id="bSave" style="flex:2">Sla beurt op ▶</button><button class="ghost" id="bUndo" ${S.sched.some(x => x.c) ? "" : "disabled"}>Vorige ongedaan maken</button></div>
    </div>`;
  } else {
    h += `<div class="card"><h2>Het toernooi is klaar</h2><p class="mute">Alle beurten zijn ingevuld. Bekijk de uitslag hieronder, of begin een nieuw toernooi.</p>
      <div class="row"><button class="ghost" id="bUndo" ${S.sched.some(x => x.c) ? "" : "disabled"}>Laatste beurt ongedaan maken</button></div></div>`;
  }
  h += `<div class="card"><h2>Stand</h2><table><tr><th>#</th><th>Naam</th><th class="num">Totaal</th><th class="num">Beste</th><th class="num">Beurten</th></tr>
    ${rk.map((r, i) => `<tr><td>${i + 1}</td><td>${esc(r.n)}</td><td class="num"><b>${r.total}</b></td><td class="num">${r.best}</td><td class="num">${r.done}/${S.beurten}</td></tr>`).join("")}
    </table></div>`;
  h += `<div class="card"><p class="mute">Tv-scherm: open <b>sjoel.html?tv=${esc(S.code)}</b> op de tv, of zet de code <b>${esc(S.code)}</b> op de tv.</p>
    <div class="row"><button class="ghost" id="bNew">Nieuw toernooi</button></div></div>`;
  app.innerHTML = h;
}
function setupRender() {
  app.innerHTML = `<h1>Sjoeltoernooi</h1>
    <div class="card"><h2>Deelnemers</h2>
      <p class="mute">Eén naam per regel (2 tot 16 spelers).</p>
      <textarea id="sNamen" rows="6" maxlength="400" placeholder="Sven&#10;Anne&#10;Tom&#10;Lisa"></textarea>
    </div>
    <div class="card"><h2>Opzet</h2>
      <label class="mute">Beurten per speler</label>
      <select id="sBeurten" style="margin:6px 0 12px">${[1, 2, 3, 4].map(n => `<option value="${n}" ${n === S.beurten ? "selected" : ""}>${n}</option>`).join("")}</select>
      <p class="mute">Punten per schijf in elke poort (poort 1 t/m 4):</p>
      <div class="poorten">${S.waarden.map((w, i) => `<label>Poort ${i + 1}<input type="number" inputmode="numeric" min="0" max="50" value="${w}" data-w="${i}"></label>`).join("")}</div>
      <p class="mute">Controleer de waarden voor het spel. Wijzig ze als jullie andere regels gebruiken.</p>
    </div>
    <div class="row"><button id="bStart">Start toernooi ▶</button></div>
    <p class="status">Code voor de tv: <b>${esc(S.code)}</b></p>`;
  const n = S.namen.join("\n");
  if (n) $("#sNamen").value = n;
}

function toast(msg) {
  const t = $("#toast"); t.textContent = msg; t.classList.add("show");
  clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove("show"), 2200);
}

// ---------- Klikken en invoer ----------
app.addEventListener("input", e => {
  if (!e.target.dataset.k) return;
  const v = [...document.querySelectorAll("[data-k]")].map(el => Math.max(0, Math.min(STENEN, Math.floor(Number(el.value) || 0))));
  const el = $("#telling");
  if (el) {
    const s = sum(v), p = puntenBeurt(v);
    el.innerHTML = s > STENEN ? `<span class="warn">Schijven: ${s}. Dat is meer dan ${STENEN}, controleer de invoer.</span>` : `Schijven: ${s} · punten: ${p}`;
  }
});
app.addEventListener("click", e => {
  const id = e.target.id;
  if (id === "bStart") {
    const namen = [...new Set($("#sNamen").value.split("\n").map(x => x.trim().slice(0, 16)).filter(Boolean))];
    if (namen.length < 2) return toast("Vul minstens 2 namen in");
    if (namen.length > 16) return toast("Maximaal 16 spelers");
    const beurten = Number($("#sBeurten").value) || 2;
    const waarden = [...document.querySelectorAll("[data-w]")].map(el => Math.max(0, Math.min(50, Math.floor(Number(el.value) || 0))));
    S.namen = namen; S.beurten = beurten; S.waarden = waarden;
    S.sched = [];
    for (let r = 0; r < beurten; r++) namen.forEach((_, p) => S.sched.push({ p, r, c: null }));
    save(); hostRender(); toast("Toernooi gestart");
  }
  if (id === "bSave") {
    const cur = current(); if (!cur) return;
    const v = [...document.querySelectorAll("[data-k]")].map(el => Math.max(0, Math.floor(Number(el.value) || 0)));
    if (sum(v) > STENEN) return toast(`Dat zijn ${sum(v)} schijven. Maximaal ${STENEN} per beurt.`);
    cur.c = v; save(); hostRender(); toast(`${S.namen[cur.p]}: ${puntenBeurt(v)} punten`);
  }
  if (id === "bUndo") {
    let last = -1; S.sched.forEach((x, i) => { if (x.c) last = i; });
    if (last < 0) return;
    S.sched[last].c = null; save(); hostRender(); toast("Beurt ongedaan gemaakt");
  }
  if (id === "bNew") {
    if (!app.dataset.confirmNew) { app.dataset.confirmNew = "1"; toast("Klik nog eens om een nieuw toernooi te beginnen"); return; }
    delete app.dataset.confirmNew;
    S.sched = []; S.namen = []; save(); setupRender(); toast("Nieuw toernooi");
  }
});

// ---------- Start ----------
if (TVCODE) {
  // De tv vraagt de stand op en blijft dat doen tot die er is (de spelleider kan later beginnen).
  let got = false;
  const send = openChan("spelbende-sjoel-" + TVCODE, m => { if (m && m.t === "state") { got = true; tvRender(m.S); } });
  tvRender(null);
  send({ t: "hi" });
  let n = 0;
  const iv = setInterval(() => { if (got || ++n > 30) return clearInterval(iv); send({ t: "hi" }); }, 2000);
} else {
  hostSend = openChan("spelbende-sjoel-" + S.code, m => { if (m && m.t === "hi") sendState(); });
  if (S.sched.length) hostRender(); else setupRender();
  sendState();
}
}
