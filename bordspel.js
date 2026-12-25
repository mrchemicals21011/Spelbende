// Spelbende – bordspel-tracker. Scores bijhouden op de telefoon, de stand live op de tv (?tv=CODE).
{
const SB_URL = "https://uzcgzxbojidnntktkcqo.supabase.co";
const SB_KEY = "sb_publishable_xxTjwOzmP_ln5noprMhNvQ_1h3r5wMG";
const TVCODE = (new URLSearchParams(location.search).get("tv") || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 8);
const PREFCODE = (new URLSearchParams(location.search).get("code") || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 8);
const NAAM = (new URLSearchParams(location.search).get("naam") || "").trim().slice(0, 16);
const app = document.getElementById("app");
const $ = s => document.querySelector(s);
const fmt = n => Number(n).toLocaleString("nl-NL");
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const uid = () => Math.random().toString(36).slice(2, 10);

const TYPES = {
  velden: "Punten uit de velden",
  punten: "Hoogste score wint",
  laagste: "Laagste score wint",
  uno: "Uno: punten per ronde",
  rummikub: "Resttegels: winnaar krijgt de rest",
  samen: "Samen winnen of verliezen",
  winnaar: "Alleen de winnaar"
};
// Spelen met punten (en dus een stand)
const hasPts = t => ["punten", "laagste", "velden", "uno", "rummikub"].includes(t);
// Spelen met rondes die de spelers zelf invullen
const hasRounds = t => ["punten", "laagste", "uno"].includes(t);
const HINT = {
  velden: "De score komt uit de gegevens per speler (onderaan). Elk veld telt mee met het aantal punten dat erbij staat.",
  uno: "Vul per ronde de kaartwaarde in hand in; 0 = uitgespeeld. Wie uitging krijgt de waarde van de kaarten van de anderen. Cijfers tellen op hun waarde, Draw Two, Skip en Reverse 20, Wild en Wild Draw Four 50. Eerste op 500 punten wint.",
  rummikub: "Kies de winnaar. Die krijgt de totale waarde van de tegels van de anderen. Ieder ander krijgt de waarde van de eigen tegels als min. Vul de tegels per speler in onderaan.",
  winnaar: "Kies wie er gewonnen heeft.",
  samen: "Kies of jullie samen gewonnen hebben."
};

// Voorbeeldlijst: zes gangbare spellen, met een samenvatting van de gangbare scoretelling (geen officiële tekst van de fabrikant). Velden: "Label | soort | toelichting | w=gewicht".
// Het gewicht telt mee in de score (w=-1 wordt afgetrokken). Zonder w telt het veld niet mee.
const PRESETS = [
  ["Monopoly", "winnaar",
    "Uitgegeven | geld | Huur, belasting, kopen en bouwen samen; Ontvangen | geld | Salaris, huur en verkoop samen; Saldo | geld | Geld dat je aan het eind nog hebt; Straten | getal | Straten met eigenaar; Huizen | getal | Totaal aantal huizen; Hotels | getal | Totaal aantal hotels; Waaraan uitgegeven | optel | Per regel wat je kocht en hoeveel het kostte",
    "Winnaar is de laatste speler die niet failliet is. Monopoly kent geen puntentelling."],
  ["Catan", "velden",
    "Nederzettingen | getal | 1 punt per nederzetting | w=1; Steden | getal | 2 punten per stad | w=2; Langste weg | keuze: Ja/Nee | Minimaal 5 wegen en de langste van iedereen, 2 punten | w=2; Grootste ridderleger | keuze: Ja/Nee | Minimaal 3 ridders en de meeste van iedereen, 2 punten | w=2; Overwinningspunt-kaarten | getal | 1 punt per kaart | w=1; Grondstoffen | getal | Alleen ter info; Ridders | getal | Alleen ter info",
    "Standaardspel. Wie als eerste 10 punten haalt, wint."],
  ["Ticket to Ride", "velden",
    "Routes van lengte 1 | getal | 1 punt | w=1; Routes van lengte 2 | getal | 2 punten | w=2; Routes van lengte 3 | getal | 4 punten | w=4; Routes van lengte 4 | getal | 7 punten | w=7; Routes van lengte 5 | getal | 10 punten | w=10; Routes van lengte 6 | getal | 15 punten | w=15; Gehaalde bestemmingskaarten | getal | Som van de waarden die je haalde | w=1; Niet gehaalde bestemmingskaarten | getal | Som van de waarden die je niet haalde, wordt afgetrokken | w=-1; Langste doorlopende route | keuze: Ja/Nee | 10 punten voor de langste | w=10",
    "Standaardspel (Amerika). Winnaar is de hoogste score."],
  ["Carcassonne", "velden",
    "Wegen voltooid, tegels | getal | 1 punt per tegel | w=1; Steden voltooid, tegels | getal | 2 punten per tegel | w=2; Steden voltooid, wapens | getal | 2 extra punten per wapen | w=2; Kloosters voltooid | getal | 9 punten per voltooid klooster | w=9; Wegen niet voltooid, tegels | getal | 1 punt per tegel, bij het eind | w=1; Steden niet voltooid, tegels | getal | 1 punt per tegel, bij het eind | w=1; Steden niet voltooid, wapens | getal | 1 extra punt per wapen, bij het eind | w=1; Kloosters niet voltooid, punten | getal | 1 punt plus 1 per aangrenzende tegel, bij het eind | w=1; Boeren, punten | getal | 3 punten per voltooide stad die aan je veld grenst | w=1",
    "Basisspel. Winnaar is de hoogste score."],
  ["Rummikub", "rummikub",
    "Tegels over in hand | getal | Waarde van je overgebleven tegels, joker telt 30",
    "Eén spel. Winnaar is wie de meeste punten heeft."],
  ["Uno", "uno", "",
    "Eerste op 500 punten wint."]
];
const OUD = ["Azul", "Wingspan", "Pandemic", "Scrabble", "Qwirkle", "Dixit", "7 Wonders", "Stratego", "Mens-erger-je-niet", "Catan"];

// Alles staat in deze browser (localStorage). Tv-weergave krijgt de stand via Supabase Broadcast.
let D = { games: [], matches: [], names: [], active: null, tv: "", seeded: false };
try { Object.assign(D, JSON.parse(localStorage.getItem("sb_bord")) || {}); } catch (e) {}
if (!D.seeded) { D.games = PRESETS.map(([name, type, f, gh]) => ({ id: uid(), name, type, fields: parseFieldDefs(f), ghint: gh || "" })); D.seeded = true; }
// Eenmalig: voorbeeldspellen bijwerken naar de kloppende versie. Ongebruikte oude voorbeelden gaan weg.
if (!D.fv3) {
  const NEW = Object.fromEntries(PRESETS.map(([n, t, f, gh]) => [n, { t, f, gh: gh || "" }]));
  D.games = D.games.filter(g => !(OUD.includes(g.name) && !NEW[g.name] && !D.matches.some(m => m.gid === g.id)));
  D.games.forEach(g => { if (NEW[g.name]) { g.type = NEW[g.name].t; g.fields = parseFieldDefs(NEW[g.name].f); g.ghint = NEW[g.name].gh; } });
  D.games = D.games.filter(g => !(OUD.includes(g.name) && !NEW[g.name]) || D.matches.some(m => m.gid === g.id));
  D.fv3 = true;
}

let TAB = "partij", FILTER = "alle", chan = null, roomChan = null, toastT;
// Velden per bordspel. "Label | soort | toelichting | w=gewicht", gescheiden door ; of nieuwe regel.
// Soorten: getal, geld, tekst, keuze: A/B/C, optel (omschrijving | bedrag).
function parseFieldDefs(text) {
  return String(text || "").split(/[;\n]/).map(s => s.trim()).filter(Boolean).slice(0, 12).map((s, i) => {
    const parts = s.split("|").map(x => x.trim());
    const l = parts[0] || "";
    let [t, o] = (parts[1] || "").split(":").map(x => (x || "").trim());
    t = (t || "").toLowerCase();
    if (!["getal", "geld", "tekst", "keuze", "optel"].includes(t)) t = "getal";
    const opts = o ? o.split("/").map(x => x.trim()).filter(Boolean) : [];
    let w = 0, hint = "";
    parts.slice(2).forEach(x => { const mm = x.match(/^w=(-?\d+)$/); if (mm) w = Number(mm[1]); else if (x) hint = x; });
    return { k: "f" + i, l: (l || "Veld").slice(0, 40), t, o: opts, w, h: hint.slice(0, 140) };
  });
}
const gf = m => (m && m.gfields) || [];
const stOf = (m, pid) => ((m && m.stats) || {})[pid] || {};
function parseOptel(text) {
  return String(text || "").split("\n").map(l => l.trim()).filter(Boolean).slice(0, 20).map(l => {
    const mm = l.match(/^(.*?)\s*[|:]\s*(-?\d+(?:[.,]\d+)?)$/);
    return mm ? { t: mm[1].trim().slice(0, 40), b: Number(mm[2].replace(",", ".")) } : { t: l.slice(0, 40), b: 0 };
  });
}
const optelRaw = arr => (arr || []).map(x => `${x.t} | ${x.b}`).join("\n");
function fieldVal(f, raw) {
  if (f.t === "getal" || f.t === "geld") return raw === "" || raw == null ? null : (Number(raw) || 0);
  if (f.t === "optel") return Array.isArray(raw) ? raw : parseOptel(raw);
  return String(raw || "").slice(0, 60);
}
function fieldShow(f, v) {
  if (f.t === "optel") { const a = Array.isArray(v) ? v : []; return a.length ? `${f.l} ${a.length}× (€${fmt(a.reduce((s, x) => s + (Number(x.b) || 0), 0))})` : ""; }
  if (v === "" || v == null) return "";
  if (f.t === "geld") return `${f.l} €${fmt(v)}`;
  return `${f.l} ${v}`;
}
function statLine(m, pid) {
  const s = stOf(m, pid);
  return gf(m).map(f => fieldShow(f, s[f.k])).filter(Boolean).join(" · ");
}
function fieldInput(f, val, extra) {
  const lab = `<div class="mute" style="margin-top:8px">${esc(f.l)}${f.t === "geld" ? " (€)" : ""}${f.h ? `<br><small>${esc(f.h)}</small>` : ""}</div>`;
  if (f.t === "keuze") return lab + `<select data-fk="${f.k}" ${extra}><option value="">—</option>${f.o.map(o => `<option ${val === o ? "selected" : ""}>${esc(o)}</option>`).join("")}</select>`;
  if (f.t === "optel") return lab + `<textarea rows="3" data-fk="${f.k}" ${extra} placeholder="Omschrijving | bedrag">${esc(optelRaw(val))}</textarea>`;
  if (f.t === "tekst") return lab + `<input type="text" data-fk="${f.k}" ${extra} value="${esc(val ?? "")}">`;
  return lab + `<input type="number" inputmode="numeric" data-fk="${f.k}" ${extra} value="${esc(val ?? "")}" placeholder="0">`;
}
function collectFields(sel, F) {
  const out = {};
  F.forEach(f => { const el = document.querySelector(`${sel}[data-fk="${f.k}"]`); if (el) out[f.k] = fieldVal(f, el.value); });
  return out;
}
function fieldsHtml(m) {
  const F = gf(m);
  if (!F.length) return "";
  return `<h2 style="margin-top:14px">Gegevens per speler</h2>` + m.players.map(p => `<details class="card" style="margin:8px 0;padding:8px 12px"><summary><b>${esc(p.n)}</b> <span class="mute">${esc(statLine(m, p.id))}</span></summary>${F.map(f => fieldInput(f, stOf(m, p.id)[f.k], `data-fp="${p.id}"`)).join("")}<button class="ghost" style="margin-top:8px" data-act="savefields" data-pid="${p.id}">Gegevens opslaan</button></details>`).join("");
}
function statTable(F, fin) {
  const num = F.filter(f => f.t === "getal" || f.t === "geld");
  if (!num.length || !fin.length) return "";
  const S = {};
  fin.forEach(m => m.players.forEach(p => {
    const k = p.n.trim().toLowerCase();
    S[k] = S[k] || { n: p.n, p: 0, sum: {} };
    S[k].p++;
    const s = stOf(m, p.id);
    num.forEach(f => { if (s[f.k] != null) S[k].sum[f.k] = (S[k].sum[f.k] || 0) + Number(s[f.k]); });
  }));
  return `<div class="card"><h2>Gemiddeld per partij</h2><div style="overflow-x:auto"><table><tr><th>Speler</th>${num.map(f => `<th class="num">${esc(f.l)}</th>`).join("")}</tr>${Object.values(S).map(s => `<tr><td>${esc(s.n)}</td>${num.map(f => `<td class="num">${f.t === "geld" ? "€" : ""}${fmt(Math.round((s.sum[f.k] || 0) / s.p))}</td>`).join("")}</tr>`).join("")}</table></div></div>`;
}
// Spelers uit de kamer (lobby van het partyspel): gekoppelde telefoons. OFF = namen die de host heeft uitgevinkt.
let ROOM = [], OFF = new Set();
function onRoom(m) {
  if (!m || m.t !== "st" || !Array.isArray(m.pl)) return;
  const next = [...new Set(m.pl.filter(p => p.ph !== false && p.n).map(p => String(p.n).slice(0, 16)))];
  if (next.join("|") === ROOM.join("|")) return;
  ROOM = next;
  const el = document.getElementById("roomList");
  if (el) el.innerHTML = roomHtml();
}
function roomHtml() {
  if (!ROOM.length) return `<p class="mute">Nog geen gekoppelde telefoons in de kamer.</p>`;
  return `<p class="mute">Uit de kamer. Vink aan wie meedoet:</p>` + ROOM.map(n => `<label class="pl"><span>${esc(n)}</span><input type="checkbox" class="rp" data-n="${esc(n)}" ${OFF.has(n) ? "" : "checked"} style="width:auto"></label>`).join("");
}
let R = { active: null, last: null, got: false };

function toast(t) { const el = $("#toast"); el.textContent = t; el.classList.add("show"); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove("show"), 2400); }
function save() { try { localStorage.setItem("sb_bord", JSON.stringify(D)); } catch (e) {} sendState(); }
const game = id => D.games.find(g => g.id === id);

// ---------- Scoretelling per spelsoort ----------
// Velden: som van gewicht x waarde. Ja/Nee-velden tellen alleen bij "Ja".
function calcScore(m, pid) {
  const s = stOf(m, pid);
  return gf(m).reduce((sum, f) => {
    const w = Number(f.w) || 0;
    if (!w) return sum;
    if (f.t === "keuze") return sum + (s[f.k] === "Ja" ? w : 0);
    return sum + (Number(s[f.k]) || 0) * w;
  }, 0);
}
// Uno: wie uitging (kaartwaarde 0) krijgt de waarde van de kaarten van de anderen in die ronde.
const unoWinner = (m, r) => { const p = m.players.find(x => Number(r[x.id]) === 0); return p ? p.id : null; };
function unoPts(m, r, pid) {
  if (unoWinner(m, r) !== pid) return 0;
  return m.players.filter(p => p.id !== pid).reduce((s, p) => s + (Number(r[p.id]) || 0), 0);
}
// Resttegels: de winnaar krijgt de som van de anderen, ieder ander minus de eigen tegels.
function rummiPts(m, pid) {
  const f0 = (gf(m)[0] || {}).k || "f0";
  const val = id => Number(stOf(m, id)[f0]) || 0;
  if (m.win && m.win === pid) return m.players.filter(p => p.id !== pid).reduce((s, p) => s + val(p.id), 0);
  return -val(pid);
}
function total(m, pid) {
  if (m.gtype === "velden") return calcScore(m, pid);
  if (m.gtype === "rummikub") return rummiPts(m, pid);
  if (m.gtype === "uno") return m.rounds.reduce((s, r) => s + unoPts(m, r, pid), 0);
  return m.rounds.reduce((s, r) => s + (Number(r[pid]) || 0), 0);
}
function standing(m) {
  if (hasPts(m.gtype)) return m.players.map(p => ({ n: p.n, id: p.id, v: total(m, p.id) })).sort((a, b) => m.gtype === "laagste" ? a.v - b.v : b.v - a.v);
  return m.players.map(p => ({ n: p.n, id: p.id, v: "" }));
}
function winnersOf(m) {
  if (m.gtype === "winnaar" || m.gtype === "rummikub") return m.win ? [m.win] : [];
  if (m.gtype === "samen") return m.res === "gewonnen" ? m.players.map(p => p.id) : [];
  if (m.gtype !== "velden" && !m.rounds.length) return [];
  const s = standing(m);
  const best = s[0].v;
  return s.filter(r => r.v === best).map(r => r.id);
}
const canFinish = m => {
  if (m.gtype === "velden") return true;
  if (m.gtype === "winnaar" || m.gtype === "rummikub") return !!m.win;
  if (m.gtype === "samen") return !!m.res;
  return m.rounds.length > 0;
};
function rememberNames(list) { D.names = [...new Set([...list, ...D.names])].slice(0, 30); }

// ---------- Verbinding met de tv ----------
// Supabase Broadcast (zoals de spelbende-app); zonder internet valt het terug op BroadcastChannel in dezelfde browser.
let SB = null;
function openChan(name, onMsg) {
  if (!window.supabase) {
    const bc = new BroadcastChannel(name);
    bc.onmessage = e => onMsg(e.data);
    return { send: m => bc.postMessage(m) };
  }
  SB = SB || supabase.createClient(SB_URL, SB_KEY, { realtime: { params: { eventsPerSecond: 20 } } });
  const ch = SB.channel(name, { config: { broadcast: { self: false } } });
  let ready = false; const queue = [];
  ch.on("broadcast", { event: "m" }, ({ payload }) => onMsg(payload));
  ch.subscribe(s => { if (s === "SUBSCRIBED") { ready = true; queue.splice(0).forEach(p => ch.send(p).catch(() => {})); } });
  const send = m => { const p = { type: "broadcast", event: "m", payload: m }; if (ready) ch.send(p).catch(() => {}); else queue.push(p); };
  return { send };
}
function snapshot() {
  const l = D.matches[0];
  return { t: "state", active: D.active, last: l ? { gname: l.gname, outcome: l.outcome } : null };
}
function sendState() { if (chan) chan.send(snapshot()); }
// Deelnemers (telefoons met ?code=CODE&naam=NAAM) sturen hun score, gegevens of een voorstel naar de spelleider.
function onHostMsg(m) {
  if (!m) return;
  if (m.t === "hi") return sendState();
  if (m.t === "score" && D.active && hasRounds(D.active.gtype)) {
    const p = D.active.players.find(x => x.n.toLowerCase() === String(m.n || "").trim().toLowerCase());
    if (!p) return;
    D.active.pending = D.active.pending || {};
    D.active.pending[p.id] = Number(m.v) || 0;
    save();
    const el = document.getElementById("pendBox");
    if (el) el.innerHTML = pendHtml(D.active);
    return;
  }
  if (m.t === "fields" && D.active) {
    const p = D.active.players.find(x => x.n.toLowerCase() === String(m.n || "").trim().toLowerCase());
    if (!p) return;
    const ok = {};
    gf(D.active).forEach(f => { if (m.vals && m.vals[f.k] !== undefined) ok[f.k] = m.vals[f.k]; });
    D.active.stats = D.active.stats || {};
    D.active.stats[p.id] = Object.assign({}, D.active.stats[p.id] || {}, ok);
    save();
    toast(p.n + " heeft de gegevens ingevuld");
    return;
  }
  if (m.t === "addgame") {
    const name = String(m.name || "").trim().slice(0, 40);
    if (!name || !TYPES[m.type] || D.games.some(g => g.name.toLowerCase() === name.toLowerCase())) return;
    D.games.push({ id: uid(), name, type: m.type, fields: [] });
    save();
    toast("Voorstel: " + name + " staat nu in je spellen");
  }
}
function pendHtml(m) {
  const ps = m.players.filter(p => m.pending && m.pending[p.id] != null);
  return ps.length ? `<p class="mute">Ingevuld door spelers: ${ps.map(p => esc(p.n) + " " + m.pending[p.id]).join(", ")}</p>` : "";
}
function connectTv(code) {
  chan = code ? openChan("spelbende-bord-" + code, onHostMsg) : null;
  roomChan = code ? openChan("spelbende-" + code, onRoom) : null;
  D.tv = code;
  save();
}

// ---------- Telefoon ----------
function tab(id, label) { return `<button class="${TAB === id ? "on" : ""}" data-act="tab" data-t="${id}">${label}</button>`; }

function renderPhone() {
  app.className = "wrap";
  app.innerHTML = `<h1>Bordspellen</h1>
    <div class="row"><input id="tvcode" placeholder="Tv-code, bijv. KDMT" value="${esc(D.tv)}" maxlength="8" autocapitalize="characters"><button class="ghost" data-act="tvcode">Verbind</button></div>
    <div class="status">${D.tv ? `Tv-stand: <a href="?tv=${esc(D.tv)}">open de tv-weergave</a>` : "Vul de code van de tv in om de stand daar live te tonen."}</div>
    <div class="tabs">${tab("partij", "Partij")}${tab("spellen", "Spellen")}${tab("hist", "Geschiedenis")}</div>
    ${TAB === "partij" ? viewPartij() : TAB === "spellen" ? viewSpellen() : viewHist()}`;
}

function standingRows(m) {
  return standing(m).map(r => `<div class="pl"><span>${esc(r.n)}${statLine(m, r.id) ? `<br><small class="mute">${esc(statLine(m, r.id))}</small>` : ""}</span><span class="big">${r.v}</span></div>`).join("");
}

function viewPartij() {
  const m = D.active;
  if (!m) {
    const opts = D.games.map(g => `<option value="${g.id}">${esc(g.name)}</option>`).join("");
    const chips = D.names.map(n => `<button class="chip" data-act="chip" data-n="${esc(n)}">${esc(n)}</button>`).join("");
    return `<div class="card"><h2>Nieuwe partij</h2>
      ${D.games.length ? "" : `<p class="mute">Voeg eerst een spel toe op het tabblad Spellen.</p>`}
      <label class="mute" for="gsel">Spel</label><select id="gsel">${opts}</select>
      <div id="roomList">${roomHtml()}</div>
      <label class="mute" style="display:block;margin-top:10px">Extra spelers zonder telefoon (komma-gescheiden)</label>
      <input id="pnames" placeholder="Opa, Oma">
      <div class="chips">${chips}</div>
      <button data-act="start" style="width:100%;margin-top:6px">Start partij</button></div>`;
  }
  const hint = [HINT[m.gtype], m.ghint].filter(Boolean).map(h => `<p class="small" style="margin:6px 0 0">${esc(h)}</p>`).join("");
  const head = `<div class="card"><div class="row"><div><div class="mute">${esc(TYPES[m.gtype])}</div><h2>${esc(m.gname)}</h2></div><button class="ghost" data-act="cancel">Weggooien</button></div>${hint}`;
  let body;
  if (m.gtype === "velden") {
    body = `<h2 style="margin-top:12px">Stand</h2><div id="standBox">${standingRows(m)}</div>`;
  } else if (m.gtype === "rummikub" || m.gtype === "winnaar") {
    body = `<h2>Wie wint?</h2>` + m.players.map(p => `<button class="${m.win === p.id ? "" : "ghost"}" style="width:100%;margin:4px 0" data-act="win" data-pid="${p.id}">${esc(p.n)}</button>`).join("");
    if (m.gtype === "rummikub") body += `<h2 style="margin-top:12px">Stand</h2><div id="standBox">${standingRows(m)}</div>`;
  } else if (m.gtype === "samen") {
    body = `<h2>Hoe ging het?</h2><div class="row"><button class="${m.res === "gewonnen" ? "" : "ghost"}" data-act="res" data-v="gewonnen">Gewonnen</button><button class="${m.res === "verloren" ? "" : "ghost"}" data-act="res" data-v="verloren">Verloren</button></div>`;
  } else {
    const head1 = `<tr><th>Ronde</th>${m.players.map(p => `<th class="num">${esc(p.n)}</th>`).join("")}</tr>`;
    const rows = m.rounds.map((r, i) => `<tr><td>${i + 1}</td>${m.players.map(p => `<td class="num">${Number(r[p.id]) || 0}</td>`).join("")}</tr>`).join("");
    const tot = `<tr><th>Totaal</th>${m.players.map(p => `<th class="num">${total(m, p.id)}</th>`).join("")}</tr>`;
    body = `<div style="overflow-x:auto"><table>${head1}${rows}${tot}</table></div>
      <h2 style="margin-top:14px">Ronde ${m.rounds.length + 1}${m.gtype === "uno" ? " · kaartwaarde in hand" : ""}</h2>
      ${m.players.map(p => `<div class="pl"><span>${esc(p.n)}</span><input type="number" inputmode="numeric" data-pid="${p.id}" placeholder="0" value="${m.pending && m.pending[p.id] != null ? m.pending[p.id] : ""}" style="width:40%"></div>`).join("")}
      <div id="pendBox">${pendHtml(m)}</div><div class="row" style="margin-top:10px"><button data-act="round">Ronde opslaan</button>${m.rounds.length ? `<button class="ghost" data-act="undo">Ronde ongedaan</button>` : ""}</div>`;
  }
  return head + body + `${fieldsHtml(m)}</div><button ${canFinish(m) ? "" : "disabled"} data-act="finish" style="width:100%">Partij afronden</button>`;
}

function viewSpellen() {
  const list = D.games.slice().sort((a, b) => a.name.localeCompare(b.name, "nl")).map(g => {
    const n = D.matches.filter(m => m.gid === g.id).length;
    return `<div class="pl"><div><b>${esc(g.name)}</b><div class="mute">${esc(TYPES[g.type])} · ${n} partij${n === 1 ? "" : "en"}</div></div><button class="ghost" data-act="delgame" data-id="${g.id}">Verwijder</button></div>`;
  }).join("");
  const types = Object.entries(TYPES).map(([k, v]) => `<option value="${k}">${v}</option>`).join("");
  return `<div class="card"><h2>Nieuw spel toevoegen</h2>
      <input id="gname" placeholder="Naam van het spel" maxlength="40">
      <select id="gtype" style="margin-top:8px">${types}</select>
      <textarea id="gfields" rows="3" style="margin-top:8px" placeholder="Velden per speler (optioneel), bijv. Uitgegeven | geld; Straten | getal"></textarea><button data-act="addgame" style="width:100%;margin-top:10px">Toevoegen</button></div>
    <div class="card"><h2>Mijn spellen</h2>${list || `<p class="mute">Nog geen spellen.</p>`}</div>`;
}

function viewHist() {
  const fin = D.matches.filter(m => FILTER === "alle" || m.gid === FILTER);
  const opts = `<option value="alle">Alle spellen</option>` + D.games.map(g => `<option value="${g.id}" ${FILTER === g.id ? "selected" : ""}>${esc(g.name)}</option>`).join("");
  const S = {};
  fin.forEach(m => m.players.forEach(p => {
    const k = p.n.trim().toLowerCase();
    S[k] = S[k] || { n: p.n, p: 0, w: 0 };
    S[k].p++;
    if ((m.winners || []).includes(p.id)) S[k].w++;
  }));
  const rank = Object.values(S).sort((a, b) => b.w - a.w || a.p - b.p).map(s => `<tr><td>${esc(s.n)}</td><td class="num">${s.p}</td><td class="num">${s.w}</td><td class="num">${Math.round(100 * s.w / s.p)}%</td></tr>`).join("");
  const hist = fin.slice(0, 30).map(m => `<div class="pl"><div><b>${esc(m.gname)}</b><div class="mute">${new Date(m.endAt).toLocaleDateString("nl-NL")} · ${esc(m.players.map(p => p.n).join(", "))}</div></div><div style="text-align:right">🏆 ${esc(m.outcome)}${hasPts(m.gtype) ? `<div class="mute">${standing(m).map(r => `${esc(r.n)} ${r.v}`).join(" · ")}</div>` : ""}</div></div>`).join("");
  return `<div class="card"><label class="mute">Spel</label><select id="hfilter">${opts}</select></div>
    ${FILTER !== "alle" ? statTable((D.games.find(g => g.id === FILTER) || {}).fields || [], fin) : ""}
    <div class="card"><h2>Ranglijst</h2>${rank ? `<table><tr><th>Speler</th><th class="num">Partijen</th><th class="num">Winst</th><th class="num">%</th></tr>${rank}</table>` : `<p class="mute">Nog geen afgeronde partijen.</p>`}</div>
    <div class="card"><h2>Partijen</h2>${hist || `<p class="mute">Nog geen partijen.</p>`}</div>
    <div class="row"><button class="ghost" data-act="export">Exporteer alle gegevens</button></div>`;
}

function finishMatch() {
  const m = D.active;
  if (!m || !canFinish(m)) return;
  const w = winnersOf(m);
  const names = w.map(id => m.players.find(p => p.id === id).n);
  let outcome;
  if (m.gtype === "samen") outcome = m.res === "gewonnen" ? "Samen gewonnen" : "Samen verloren";
  else if (!names.length) outcome = "Gelijkspel";
  else outcome = (w.length > 1 ? "Gelijk: " : "") + names.join(" & ");
  rememberNames(m.players.map(p => p.n));
  D.matches.unshift({ ...m, done: true, winners: w, winNames: names, outcome, endAt: Date.now() });
  D.active = null;
  save();
  toast("Partij opgeslagen");
  renderPhone();
}

function exportData() {
  const blob = new Blob([JSON.stringify({ games: D.games, matches: D.matches }, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "spelbende-bordspellen.json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

app.addEventListener("click", e => {
  const b = e.target.closest("[data-act]");
  if (!b) return;
  const act = b.dataset.act;
  if (act === "tab") { TAB = b.dataset.t; return renderPhone(); }
  if (act === "tvcode") {
    const code = ($("#tvcode").value || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 8);
    connectTv(code); toast(code ? "Verbonden met tv-code " + code : "Tv-verbinding uit");
    return renderPhone();
  }
  if (act === "chip") {
    const i = $("#pnames"); const n = b.dataset.n;
    i.value = i.value.trim() ? i.value.trim() + ", " + n : n;
    return;
  }
  if (act === "start") {
    const g = game($("#gsel")?.value);
    if (!g) return toast("Voeg eerst een spel toe");
    const room = [...document.querySelectorAll("input.rp:checked")].map(i => i.dataset.n);
    const names = [...new Set([...room, ...$("#pnames").value.split(/[,;\n]/).map(s => s.trim()).filter(Boolean)])];
    if (!names.length) return toast("Vul minstens één speler in");
    D.active = { id: uid(), gid: g.id, gname: g.name, gtype: g.type, ghint: g.ghint || "", players: names.map(n => ({ id: uid(), n })), rounds: [], win: null, res: null, at: Date.now(), gfields: g.fields || [], stats: {} };
    save(); return renderPhone();
  }
  if (act === "round") {
    const vals = {};
    document.querySelectorAll("input[data-pid]").forEach(i => { vals[i.dataset.pid] = Number(i.value) || 0; });
    D.active.rounds.push(vals); D.active.pending = {}; save(); return renderPhone();
  }
  if (act === "undo") { D.active.rounds.pop(); save(); return renderPhone(); }
  if (act === "win") { D.active.win = b.dataset.pid; save(); return renderPhone(); }
  if (act === "res") { D.active.res = b.dataset.v; save(); return renderPhone(); }
  if (act === "cancel") { if (confirm("Deze partij weggooien?")) { D.active = null; save(); renderPhone(); } return; }
  if (act === "finish") return finishMatch();
  if (act === "savefields") { const pid = b.dataset.pid; D.active.stats = D.active.stats || {}; D.active.stats[pid] = collectFields(`[data-fp="${pid}"]`, gf(D.active)); save(); const det = b.closest("details"); if (det) det.querySelector("summary .mute").textContent = statLine(D.active, pid); const sb = document.getElementById("standBox"); if (sb) sb.innerHTML = standingRows(D.active); return toast("Gegevens opgeslagen"); }
  if (act === "addgame") {
    const name = $("#gname").value.trim();
    if (!name) return toast("Geef het spel een naam");
    D.games.push({ id: uid(), name, type: $("#gtype").value, fields: parseFieldDefs($("#gfields").value) }); save(); toast("Spel toegevoegd"); return renderPhone();
  }
  if (act === "delgame") {
    if (!confirm("Dit spel verwijderen? Eerdere partijen blijven staan.")) return;
    D.games = D.games.filter(g => g.id !== b.dataset.id); save(); return renderPhone();
  }
  if (act === "export") return exportData();
});
app.addEventListener("change", e => {
  if (e.target.id === "hfilter") { FILTER = e.target.value; renderPhone(); }
  if (e.target.classList.contains("rp")) { const n = e.target.dataset.n; e.target.checked ? OFF.delete(n) : OFF.add(n); }
});

// ---------- Tv-weergave (?tv=CODE) ----------
function renderTv() {
  const a = R.active, l = R.last;
  let h = `<div class="tv">`;
  if (a) {
    h += `<div class="mute">Nu aan het spelen · ${esc(TYPES[a.gtype])}</div><h1>${esc(a.gname)}</h1>`;
    if (hasPts(a.gtype)) {
      h += (hasRounds(a.gtype) ? `<div class="mute">Ronde ${a.rounds.length + 1}</div>` : "") + standingRows(a) + (hasRounds(a.gtype) ? pendHtml(a) : "");
    } else {
      const who = a.gtype === "winnaar"
        ? (a.win ? "Winnaar: " + esc((a.players.find(p => p.id === a.win) || {}).n) : "Wie wint er?")
        : (a.res ? (a.res === "gewonnen" ? "Gewonnen!" : "Verloren") : "Hoe gaat het?");
      h += `<div class="big">${who}</div>` + a.players.map(p => `<div class="pl"><span>${esc(p.n)}</span></div>`).join("");
    }
  } else if (!R.got) h += `<h1>Spelbende</h1><p class="mute">Wacht op de telefoon…</p>`;
  else h += `<h1>Geen partij bezig</h1>`;
  if (l) h += `<div class="card"><div class="mute">Laatste partij: ${esc(l.gname)}</div><div class="big">${esc(l.outcome)}</div></div>`;
  app.className = "";
  app.innerHTML = h + `</div>`;
}
function tvStart() {
  chan = openChan("spelbende-bord-" + TVCODE, m => { if (m && m.t === "state") { R = { active: m.active, last: m.last, got: true }; renderTv(); } });
  const hi = () => chan.send({ t: "hi" });
  hi();
  setInterval(hi, 15000);
  renderTv();
}

let PS = { active: null, got: false }, PSEND = null, DRAFT = null, PKEY = "";
function playerStart(code, naam) {
  const ch = openChan("spelbende-bord-" + code, m => {
    if (!m || m.t !== "state") return;
    PS = { active: m.active, last: m.last, got: true };
    const key = m.active ? m.active.id + ":" + m.active.rounds.length : "geen";
    if (key !== PKEY) { PKEY = key; renderPlayer(); }
  });
  PSEND = ch.send;
  const hi = () => ch.send({ t: "hi" });
  hi(); setInterval(hi, 15000);
  renderPlayer();
}
function renderPlayer() {
  const a = PS.active;
  let h = `<h1>Bordspellen</h1><p class="mute">Je speelt mee als <b>${esc(NAAM)}</b>. Vul je score of gegevens in; de spelleider ziet ze meteen.</p>`;
  if (!a) h += `<div class="card"><h2>Geen partij bezig</h2><p class="mute">Wacht tot de spelleider een partij start.</p></div>`;
  else {
    const me = a.players.find(p => p.n.toLowerCase() === NAAM.toLowerCase());
    h += `<div class="card"><div class="mute">${esc(TYPES[a.gtype])}</div><h2>${esc(a.gname)}</h2>`;
    if (hasPts(a.gtype)) {
      h += (hasRounds(a.gtype) ? `<div class="mute">Ronde ${a.rounds.length + 1}</div>` : "") + standingRows(a) + (hasRounds(a.gtype) ? pendHtml(a) : "");
      if (hasRounds(a.gtype)) {
        if (me) {
          const mine = a.pending && a.pending[me.id] != null ? a.pending[me.id] : "";
          h += `<h2 style="margin-top:14px">Jouw ${a.gtype === "uno" ? "kaartwaarde in hand (0 = uitgespeeld)" : "score voor deze ronde"}</h2><div class="row"><input id="myv" type="number" inputmode="numeric" placeholder="0" value="${esc(DRAFT != null ? DRAFT : mine)}"><button data-p="send">Stuur mijn score</button></div>`;
        } else h += `<p class="mute">Je staat niet in deze partij.</p>`;
      }
    } else {
      h += `<p class="mute">Bij dit spel kiest de spelleider de winnaar.</p>`;
    }
    if (me && gf(a).length) h += `<h2 style="margin-top:14px">Jouw gegevens</h2>` + gf(a).map(f => fieldInput(f, stOf(a, me.id)[f.k], 'data-pf="1"')).join("") + `<button data-p="fields" style="width:100%;margin-top:8px">Sla mijn gegevens op</button>`;
    h += `</div>`;
  }
  h += `<div class="card"><h2>Bordspel voorstellen</h2><input id="pgn" placeholder="Naam van het spel" maxlength="40"><select id="pgt" style="margin-top:8px">${Object.entries(TYPES).map(([k, v]) => `<option value="${k}">${v}</option>`).join("")}</select><button data-p="addgame" style="width:100%;margin-top:10px">Stuur voorstel naar de spelleider</button></div>`;
  app.className = "wrap";
  app.innerHTML = h;
}
app.addEventListener("click", e => {
  const b = e.target.closest("[data-p]");
  if (!b || !PSEND) return;
  if (b.dataset.p === "send") {
    const v = Number($("#myv").value) || 0;
    PSEND({ t: "score", n: NAAM, v });
    DRAFT = null; PKEY = ""; toast("Score verstuurd");
  }
  if (b.dataset.p === "fields") {
    PSEND({ t: "fields", n: NAAM, vals: collectFields("[data-pf]", gf(PS.active)) });
    PKEY = ""; toast("Gegevens verstuurd");
  }
  if (b.dataset.p === "addgame") {
    const name = $("#pgn").value.trim();
    if (!name) return toast("Geef het spel een naam");
    PSEND({ t: "addgame", name, type: $("#pgt").value });
    $("#pgn").value = ""; toast("Voorstel verstuurd");
  }
});
app.addEventListener("input", e => { if (e.target.id === "myv") DRAFT = e.target.value; });
if (TVCODE) tvStart();
else if (PREFCODE && NAAM) playerStart(PREFCODE, NAAM);
else { connectTv(PREFCODE || D.tv || ""); renderPhone(); }
}
