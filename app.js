// Spelbende – één tv-scherm, telefoons als controller. Realtime via Supabase Broadcast.
{
const SB_URL = "https://uzcgzxbojidnntktkcqo.supabase.co";
const SB_KEY = "sb_publishable_xxTjwOzmP_ln5noprMhNvQ_1h3r5wMG";
const qs = new URLSearchParams(location.search);
const LOCAL = qs.has("local");
const DEMO = qs.has("demo");
const BOT = qs.has("bot");
const app = document.getElementById("app");
const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const COLORS = ["#ff5d73","#ffe156","#4ee6b5","#5cc8ff","#ff9f43","#c79bff","#ff8fd1","#9be15d","#ffd6a5","#7ae0ff","#f6a6ff","#b8f2e6"];
const SH = ["●","▲","■","◆"];
const now = () => Date.now();
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const norm = s => String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]/g, "");
const fmt = n => Number(n).toLocaleString("nl-NL");
function lev(a, b) { const m = a.length, n = b.length; if (Math.abs(m - n) > 2) return 9; let p = Array.from({length: n + 1}, (_, i) => i); for (let i = 1; i <= m; i++) { const c = [i]; for (let j = 1; j <= n; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = c; } return p[n]; }
// In testmodus (?local) bewaart elk tabblad zijn eigen speler.
const st = k => (DEMO || (LOCAL && /^lb_(me|pid)$/.test(k))) ? sessionStorage : localStorage;
function save(k, v) { try { st(k).setItem(k, JSON.stringify(v)); } catch (e) {} }
function load(k) { try { return JSON.parse(st(k).getItem(k)); } catch (e) { return null; } }
let toastT;
function toast(t) { const el = $("#toast"); el.textContent = t; el.classList.add("show"); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove("show"), 2600); }
const av = p => `<span class="av" style="background:${esc(p.c)}">${esc((p.n || "?").slice(0, 1).toUpperCase())}</span>`;

// ---------- Verbinding ----------
async function connect(code, onMsg, onStatus) {
  if (LOCAL || !window.supabase) {
    const bc = new BroadcastChannel("spelbende-" + code);
    bc.onmessage = e => onMsg(e.data);
    setTimeout(() => onStatus("ok"), 50);
    return { send: m => bc.postMessage(m) };
  }
  const ch = sbClient().channel("spelbende-" + code, { config: { broadcast: { self: false } } });
  ch.on("broadcast", { event: "m" }, ({ payload }) => onMsg(payload));
  ch.subscribe(s => onStatus(s === "SUBSCRIBED" ? "ok" : s));
  return { send: m => ch.send({ type: "broadcast", event: "m", payload: m }).catch(() => {}) };
}

// Één Supabase-verbinding per scherm: alle kanalen (kamer en beheer) lopen daarover.
let SBC = null;
const sbClient = () => SBC || (SBC = supabase.createClient(SB_URL, SB_KEY, { realtime: { params: { eventsPerSecond: 40 } } }));

// ---------- Beheer: overzicht en logboek (zie admin.html) ----------
// Elke tv stuurt een hartslag (hb), logregels (log) en een afscheid (bye) naar het kanaal "spelbende-beheer".
// De beheerpagina kan een spel stoppen met een cmd-bericht. Dit gaat alleen om de tv-kamers, niet om de spelers.
const BEH = { send: () => {}, on: false, gid: 0, gname: "", tid: 0 };
async function beheerConnect() {
  const onMsg = m => {
    if (!(m && m.t === "cmd" && H && m.code === H.code)) return;
    const pub = window.LB_BEHEER_PUB, ok = window.LBBeheer && pub ? LBBeheer.verifyCmd(pub, m, Date.now()) : Promise.resolve(false);
    ok.then(geldig => { if (geldig && m.k === "stop" && H && m.code === H.code) { logEv("beheer", "Spel gestopt vanaf de beheerpagina"); stopAll(); } });
  };
  if (LOCAL || !window.supabase) {
    const bc = new BroadcastChannel("spelbende-beheer");
    bc.onmessage = e => onMsg(e.data);
    BEH.send = m => bc.postMessage(m);
    return;
  }
  const ch = sbClient().channel("spelbende-beheer", { config: { broadcast: { self: false } } });
  ch.on("broadcast", { event: "m" }, ({ payload }) => onMsg(payload));
  ch.subscribe();
  BEH.send = m => ch.send({ type: "broadcast", event: "m", payload: m }).catch(() => {});
}
function logEv(k, d) { if (!BEH.on) return; BEH.send({ t: "log", code: H ? H.code : "", k, d: String(d || "").slice(0, 160), at: now() }); }
function beheerHb() {
  if (!H || !BEH.on) return;
  BEH.send({ t: "hb", code: H.code, n: activePl().length, tot: phonePl().length, spel: H.g ? GAMES[H.g.type].n : "", tour: H.t ? (H.t.final ? "klaar" : (H.t.idx + 1) + " van " + H.t.list.length) : "", since: H.since, at: now() });
}
// Houdt bij wanneer een spel of toernooi begint en eindigt, op één plek (change() wordt bij elke wijziging aangeroepen)
function beheerTrack() {
  if (!BEH.on || !H) return;
  const gid = H.g ? H.g.gid : 0, tid = H.t ? H.t.id : 0;
  if (gid !== BEH.gid) {
    if (BEH.gid) logEv("spel", BEH.gname + " is afgelopen");
    if (H.g) logEv("spel", "Gestart: " + GAMES[H.g.type].n);
    BEH.gid = gid; BEH.gname = H.g ? GAMES[H.g.type].n : "";
  }
  if (tid !== BEH.tid) { logEv("toernooi", tid ? "Toernooi gestart" : "Toernooi afgelopen"); BEH.tid = tid; }
}
addEventListener("pagehide", () => { if (H && BEH.on) BEH.send({ t: "bye", code: H.code, at: now() }); });
addEventListener("error", e => logEv("fout", e.message || "Onbekende fout"));
addEventListener("unhandledrejection", e => logEv("fout", (e.reason && e.reason.message) || String(e.reason)));

// ---------- Spellen ----------
const GAMES = {
  quiz:  { cat: "party", n: "Weetjesrace", ic: "?", d: "Kies snel het goede antwoord. Hoe sneller, hoe meer punten.", min: 1, how: "Je ziet een vraag met vier antwoorden. Tik op je telefoon het goede antwoord. Hoe sneller, hoe meer punten." },
  draw:  { cat: "party", n: "Krabbelkoning", ic: "✎", d: "Eén speler tekent op de telefoon, de rest raadt wat het is.", min: 2, how: "Eén speler krijgt een woord en tekent het op de telefoon. De anderen typen wat ze denken dat het is." },
  bluff: { cat: "party", n: "Bluffen", ic: "!", d: "Verzin een nep-antwoord en laat de anderen erin trappen.", min: 2, how: "Je ziet een zin met een gat. Verzin een nep-antwoord dat echt lijkt. Daarna kies je welk antwoord echt is." },
  who:   { cat: "party", n: "Wie van ons?", ic: "☞", d: "Stem op wie het best bij de stelling past.", min: 2, how: "Je ziet een stelling. Tik de naam aan van de persoon die er het best bij past." },
  est:   { cat: "party", n: "Schatten maar", ic: "≈", d: "Geen idee? Gok! Wie er het dichtst bij zit, wint.", min: 1, how: "Je krijgt een vraag met een getal als antwoord. Vul je beste schatting in. Het dichtstbij wint." },
  hits:  { cat: "party", n: "Hitlijn", ic: "♪", d: "Raad het jaar van de hit. Kies een categorie, van disco tot foute hits.", min: 1 },
  dice:  { cat: "party", n: "Cadeaudobbel", ic: "⚄", d: "Dobbel om de cadeautjes. Ronde 2 met wekker: stelen mag!", min: 0 },
  me:    { cat: "party", n: "Wie ben ik?", ic: "☻", d: "Raad welk personage jij bent met ja/nee-vragen. Voeg eigen personages met foto toe.", min: 2 },
  mem:   { cat: "party", n: "Geheugenrace", ic: "◉", d: "Onthoud de volgorde van lichtjes en toetsen. Elke ronde een stap langer.", min: 1, how: "De vier vlakken lichten in een volgorde op. Tik die volgorde na op je telefoon. Elke ronde wordt het langer." },
  story: { cat: "party", n: "Verhaaltjes maken", ic: "¶", d: "Schrijf om de beurt een zin, zonder het hele verhaal te zien. Daarna stemmen.", min: 2, how: "Je schrijft om de beurt een zin van het verhaal. Je ziet alleen de zin hiervoor. Daarna stem je op de leukste zin." },
  fill:  { cat: "party", n: "Zinnen aanvullen", ic: "▭", d: "Kies de grappigste kaart voor de lege plek. Met een gezellige en een pittige 18+-stand.", min: 3 },
  pic:   { cat: "party", n: "Raad de foto of het geluid", ic: "◐", d: "Een wazig plaatje, een familiefoto of een geluid. Wat is het?", min: 1 },
  cap:   { cat: "party", n: "Ondertitel de foto", ic: "✍", d: "Schrijf het grappigste onderschrift bij een plaatje. Iedereen stemt.", min: 2, how: "Je ziet een plaatje. Schrijf er een grappig onderschrift bij. Daarna stemt iedereen op het leukste onderschrift." },
  foto:  { cat: "party", n: "Fotoronde", ic: "▣", d: "Stuur een foto bij de opdracht op je telefoon. Daarna kiest iedereen de grappigste.", min: 2, how: "Je krijgt een opdracht. Maak met je telefoon een foto en stuur die in. Daarna kiest iedereen de grappigste foto. Je eigen foto kun je niet kiezen." },
  pin:   { cat: "party", n: "Pinokkio", ic: "☥", d: "Vertel een verhaal dat waar is, of gelogen. Doorzien ze je?", min: 2, how: "Eén speler krijgt een vraag en kiest in het geheim: de waarheid vertellen of liegen. Vertel het verhaal. De anderen stemmen: waar of gelogen?" },
  taboo: { cat: "party", n: "Verboden woord", ic: "⊘", d: "Omschrijf een woord zonder de verboden woorden te gebruiken.", min: 2, how: "Eén speler ziet een woord en drie verboden woorden. Omschrijf het woord zonder die te zeggen. De rest roept wat ze denken." },
  karaoke: { cat: "party", n: "Zangbende", ic: "", d: "Zing om de beurt met een YouTube-karaokevideo of eigen tekst. De jury geeft sterren.", min: 1, how: "Om de beurt kies je een nummer: plak een YouTube-link, typ eigen tekst of kies een liedje van ons. Zing mee! De anderen geven sterren, en met de microfoon krijg je bonuspunten." },
  dance: { cat: "party", n: "Wiebelwedstrijd", ic: "", d: "Doe de bewegingen op het scherm mee met je telefoon in je hand. De telefoon meet hoe goed je het doet.", min: 1, how: "Pak je telefoon vast en tik 'Beweging aanzetten'. Op het scherm zie je steeds een beweging, op de maat van de beat. Doe hem mee! De telefoon meet hoeveel je beweegt." },
  gossip:{ cat: "party", n: "Roddelronde", ic: "✉", d: "Schrijf anoniem een feitje over jezelf. Wie schreef wat?", min: 3, how: "Iedereen schrijft anoniem een feitje over zichzelf. Daarna raad je van wie elk feitje is." },
  nev:   { cat: "drink", n: "Ik heb nog nooit", ic: "☝", d: "Heb je het wel gedaan? Dan neem je een slok.", min: 1, how: "Er verschijnt een zin die begint met 'Ik heb nog nooit…'. Heb je het wel gedaan? Tik 'Ik wel' en neem een slok." },
  maj:   { cat: "drink", n: "Meerderheid drinkt", ic: "⚖", d: "Kies A of B. De grootste groep neemt een slok.", min: 2, how: "Er verschijnt een keuze tussen A en B. Iedereen stemt. De grootste groep neemt een slok." },
  wmd:   { cat: "drink", n: "Wie is het meest…?", ic: "☛", d: "Wie de meeste stemmen krijgt, neemt een slok.", min: 2, how: "Je ziet een stelling. Tik de naam aan van wie er het best bij past. Wie de meeste stemmen krijgt, neemt een slok." },
  kings: { cat: "drink", n: "Koningskaarten", ic: "♠", d: "Trek om de beurt een kaart. Elke kaart heeft een opdracht.", min: 1, how: "Om de beurt trek je een kaart. Op het scherm staat wat je moet doen. Leer de regels gaandeweg." },
  cats:  { cat: "drink", n: "Categorieën", ic: "≡", d: "Noem iets binnen de categorie. Weet je niets? Slok!", min: 2, how: "Er is een categorie. Noem om de beurt iets daaruit, binnen een paar seconden. Wie het niet weet of het dubbel zegt, neemt een slok." },
  tod:   { cat: "drink", n: "Waarheid of drinken", ic: "☺", d: "Beantwoord de vraag eerlijk, of neem een slok.", min: 2, how: "Je krijgt een persoonlijke vraag. Beantwoord hem eerlijk, of neem een slok." }
};
const DRINK = new Set(Object.keys(GAMES).filter(k => GAMES[k].cat === "drink"));
const INTRO = new Set(Object.keys(GAMES).filter(k => GAMES[k].how));
const CATS = [["party", "Spellen voor iedereen"], ["drink", "Drankspellen (18+)"]];
const GROUPS = [
  { id: "quiz", n: "Quiz & kennis", d: "Weten, schatten en onthouden", g: ["quiz", "est", "pic", "mem"] },
  { id: "creatief", n: "Creatief", d: "Tekenen, schrijven en verzinnen", g: ["draw", "story", "cap", "fill", "foto"] },
  { id: "bluf", n: "Bluffen & stemmen", d: "Liegen, raden en stemmen", g: ["bluff", "who", "pin", "gossip", "taboo", "me"] },
  { id: "muziek", n: "Muziek", d: "Raden en zingen", g: ["hits", "karaoke"] },
  { id: "actief", n: "Actief & cadeaus", d: "Bewegen en dobbelen", g: ["dance", "dice"] },
  { id: "drink", n: "Drankspellen 18+", d: "Alleen voor volwassenen", g: ["nev", "maj", "wmd", "kings", "cats", "tod"], warn: "Alleen voor 18+. Drink met mate. Een slok is nooit verplicht en water mag altijd." }
];
let tvGroup = "alle";
// Host-instellingen (TV): paneel open, concept-namen per speler, en de gekozen tijdfactor staat in H.tf
let hostOpen = false, rnDraft = {};
const TF_OPTS = [["Kort", 0.6], ["Normaal", 1], ["Lang", 1.6]];
const T = { quiz: 20000, hits: 30000, est: 30000, who: 20000, bw: 60000, bv: 40000, draw: 80000 };
const ICONS = {
  karaoke: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3M9 21h6"/>',
  dance: '<circle cx="12" cy="5" r="2"/><path d="M12 8v6M12 10l-5-2M12 10l5 3M12 14l-4 6M12 14l5 5"/>',
  quiz: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 .9-1 1.7M12 17h.01"/>',
  draw: '<path d="M4 20l1-4L16 5l3 3L8 19z"/><path d="M14 7l3 3"/>',
  bluff: '<path d="M4 6h16v10H9l-5 4z"/><path d="M12 9v3M12 14h.01"/>',
  who: '<circle cx="9" cy="8" r="3"/><path d="M3 20c0-3.5 3-6 6-6s6 2.5 6 6"/><path d="M17 5l3 3-3 3"/>',
  est: '<path d="M4 18h16"/><path d="M6 18V9M10 18V5M14 18v-7M18 18V8"/>',
  hits: '<path d="M9 18V6l10-2v12"/><circle cx="7" cy="18" r="2.5"/><circle cx="17" cy="16" r="2.5"/>',
  dice: '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M8.5 8.5h.01M15.5 8.5h.01M12 12h.01M8.5 15.5h.01M15.5 15.5h.01"/>',
  me: '<circle cx="12" cy="12" r="9"/><path d="M9 10h.01M15 10h.01M8.5 14.5c1 1.5 2.2 2 3.5 2s2.5-.5 3.5-2"/>',
  mem: '<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/>',
  story: '<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M9 9h6M9 13h6"/>',
  fill: '<rect x="4" y="5" width="16" height="14" rx="3"/><path d="M8 13h8"/>',
  pic: '<rect x="3" y="5" width="18" height="14" rx="3"/><circle cx="9" cy="10" r="1.8"/><path d="M4 17l5-4 4 3 3-2 4 3"/>',
  cap: '<path d="M4 6h16v10H9l-5 4z"/><path d="M8 10h8"/>',
  pin: '<path d="M3 12c3-5 8-7 14-5l4-1-2 4c-1 4-6 7-12 6z"/><circle cx="15" cy="9.5" r=".8"/>',
  taboo: '<circle cx="12" cy="12" r="9"/><path d="M5.6 5.6l12.8 12.8"/>',
  gossip: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M4 7l8 6 8-6"/>',
  nev: '<path d="M7 11V5.5a1.5 1.5 0 0 1 3 0V10m0-2.5a1.5 1.5 0 0 1 3 0V10m0-1.5a1.5 1.5 0 0 1 3 0V14c0 4-2 6-5 6s-5-2-5-5l-1-3a1.5 1.5 0 0 1 3-.5l.5 1.5"/>',
  maj: '<path d="M12 4v16M6 20h12"/><path d="M5 8h14"/><path d="M5 8l-2.5 6a2.5 2.5 0 0 0 5 0zM19 8l-2.5 6a2.5 2.5 0 0 0 5 0z"/>',
  wmd: '<circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2.3"/><path d="M3 20c0-3.5 3-6 6-6s6 2.5 6 6M15.5 14.5c3 0 5.5 2 5.5 5"/>',
  kings: '<path d="M4 18l-1-10 5 4 4-7 4 7 5-4-1 10z"/><path d="M5 21h14"/>',
  cats: '<path d="M8 6h12M8 12h12M8 18h12"/><path d="M4 6h.01M4 12h.01M4 18h.01"/>',
  tod: '<path d="M7 3h10v4a5 5 0 0 1-10 0z"/><path d="M12 12v5M8 21h8M10 17h4"/>',
  trophy: '<path d="M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 6H4v2a3 3 0 0 0 3 3M17 6h3v2a3 3 0 0 1-3 3M12 14v4M8 20h8"/>'
};
const icon = k => `<svg class="svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[k] || ""}</svg>`;
const THEME_BTN = () => `<button class="themebtn ghost" data-theme-toggle aria-label="${LB.t('theme')}" title="${LB.t('theme')}"><svg class="svg tsun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4"/></svg><svg class="svg tmoon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z"/></svg></button>`;
document.addEventListener("click", e => { if (e.target.closest("[data-theme-toggle]")) window.lbTheme(); });
const ROUNDS = { dance: 3, quiz: 10, hits: 10, est: 8, who: 8, bluff: 5, me: 6, mem: 6, fill: 6, pic: 8 };

function hitCats() {
  const all = [];
  const seen = new Set();
  LB.hitcats.forEach(c => c.songs.forEach(s => { const k = norm(s[0] + s[1]); if (!seen.has(k)) { seen.add(k); all.push(s); } }));
  const dec = [["d60", "Jaren 40 t/m 60", 0, 1969], ["d70", "Jaren 70", 1970, 1979], ["d80", "Jaren 80", 1980, 1989], ["d90", "Jaren 90", 1990, 1999], ["d00", "Jaren 00", 2000, 2009], ["d10", "2010 tot nu", 2010, 3000]];
  return [{ id: "mix", name: "Alles door elkaar", songs: all }, ...LB.hitcats, ...dec.map(([id, name, a, b]) => ({ id, name, songs: all.filter(s => s[2] >= a && s[2] <= b) }))];
}

// ---------- Geluid (synthesizer, geen bestanden nodig) ----------
let AC;
const ac = () => { if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === "suspended") AC.resume(); return AC; };
function tone(f, t0, d, type = "sine", v = .2, f2) {
  try { const c = ac(), o = c.createOscillator(), g = c.createGain(), T0 = c.currentTime + t0; o.type = type; o.frequency.setValueAtTime(f, T0); if (f2) o.frequency.linearRampToValueAtTime(f2, T0 + d); g.gain.setValueAtTime(0.0001, T0); g.gain.exponentialRampToValueAtTime(v, T0 + .02); g.gain.exponentialRampToValueAtTime(0.0001, T0 + d); o.connect(g); g.connect(c.destination); o.start(T0); o.stop(T0 + d + .05); } catch (e) {}
}
function noise(t0, d, v = .2, fl = 2000, type = "lowpass") {
  try { const c = ac(), n = Math.ceil(c.sampleRate * d), buf = c.createBuffer(1, n, c.sampleRate), dt = buf.getChannelData(0); for (let i = 0; i < n; i++) dt[i] = Math.random() * 2 - 1; const s = c.createBufferSource(); s.buffer = buf; const f = c.createBiquadFilter(); f.type = type; f.frequency.value = fl; const g = c.createGain(), T0 = c.currentTime + t0; g.gain.setValueAtTime(v, T0); g.gain.exponentialRampToValueAtTime(0.0001, T0 + d); s.connect(f); f.connect(g); g.connect(c.destination); s.start(T0); } catch (e) {}
}
const SND = {
  phone: () => { for (let i = 0; i < 4; i++) { tone(440, i * .9, .4, "square", .1); tone(480, i * .9, .4, "square", .1); } },
  doorbell: () => { tone(659, 0, .7, "sine", .3); tone(523, .6, 1.2, "sine", .3); },
  siren: () => { for (let i = 0; i < 4; i++) { tone(650, i * .9, .45, "sawtooth", .1, 900); tone(900, i * .9 + .45, .45, "sawtooth", .1, 650); } },
  rain: () => { noise(0, 3, .25, 5000, "highpass"); noise(0, 3, .2, 3000, "bandpass"); },
  thunder: () => { noise(0, 3, .6, 200); noise(.4, 2.4, .5, 120); },
  alarm: () => { for (let i = 0; i < 8; i++) tone(2000, i * .22, .1, "square", .08); },
  birds: () => { for (let i = 0; i < 9; i++) tone(2500 + Math.random() * 1200, i * .24 + Math.random() * .05, .1, "sine", .12, 3400 + Math.random() * 900); },
  laser: () => { tone(1800, 0, .4, "sawtooth", .12, 200); tone(1800, .6, .4, "sawtooth", .12, 200); },
  cat: () => { tone(500, 0, .5, "triangle", .25, 950); tone(950, .5, .6, "triangle", .2, 500); },
  applause: () => { for (let i = 0; i < 70; i++) noise(Math.random() * 2.6, .09, .12, 4500, "bandpass"); },
  cash: () => { tone(2400, 0, .5, "sine", .2); tone(3200, .15, .8, "sine", .15); noise(0, .12, .2, 6000, "highpass"); },
  bell: () => { tone(220, 0, 2.6, "sine", .3); tone(440, 0, 2, "sine", .15); tone(660, 0, 1.4, "sine", .1); tone(220, 1.5, 2.6, "sine", .3); },
  horn: () => { for (let i = 0; i < 2; i++) { tone(400, i * .6, .4, "square", .1); tone(500, i * .6, .4, "square", .1); } },
  microwave: () => { for (let i = 0; i < 3; i++) tone(1000, i * .55, .3, "sine", .2); },
  dog: () => { for (let i = 0; i < 3; i++) { tone(320, i * .45, .18, "sawtooth", .25, 150); noise(i * .45, .15, .2, 900); } }
};
const SNDN = { phone: "Een rinkelende telefoon", doorbell: "Een deurbel", siren: "Een sirene", rain: "Regen", thunder: "Onweer", alarm: "Een wekker", birds: "Vogeltjes", laser: "Een laserpistool", cat: "Een miauwende poes", applause: "Applaus", cash: "Een kassa", bell: "Een kerkklok", horn: "Een autotoeter", microwave: "Een magnetron", dog: "Een blaffende hond" };
const MEMF = [262, 330, 392, 523];
// Geluidseffecten, zelf gemaakt met WebAudio (geen opgenomen geluid)
const SFX = {
  ok: () => { tone(660, 0, .12, "triangle", .25); tone(990, .1, .25, "triangle", .25); },
  fout: () => { tone(220, 0, .35, "sawtooth", .12, 140); tone(160, .3, .45, "sawtooth", .12, 100); },
  win: () => { [[0, 523], [.15, 659], [.3, 784], [.45, 1047]].forEach(([t, f]) => tone(f, t, .35, "triangle", .22)); }
};
let sfxKeyT = "", sfxKeyP = "";
// Tv: goed/fout bij het antwoord en een fanfare als een spel is afgelopen (één keer per ronde)
function sfxTv(g) {
  if (!g) return;
  if ((g.type === "quiz" || g.type === "pic") && g.st === "rev") {
    const key = "r" + g.gid + g.i; if (sfxKeyT === key) return; sfxKeyT = key;
    (g.picks && Object.values(g.picks).some(v => v === g.ok) ? SFX.ok : SFX.fout)();
  } else if (g.st === "end") {
    const key = "e" + g.gid; if (sfxKeyT === key) return; sfxKeyT = key; SFX.win();
  }
}
// Telefoon: goed of fout, afhankelijk van je eigen antwoord
function sfxPhone() {
  const g = S && S.g; if (!g || !ME || !(g.type === "quiz" || g.type === "pic") || g.st !== "rev") return;
  const key = "p" + g.gid + g.i; if (sfxKeyP === key) return; sfxKeyP = key;
  (g.picks && g.picks[ME.id] === g.ok ? SFX.ok : SFX.fout)();
}
// Live emoji-reacties: spelers sturen een emoji, die zweeft over het tv-scherm
const REACTS = ["👏", "😂", "🔥", "😱", "❤️", "🎉"];
const reLast = {};
function floatEmoji(p, e) {
  if (!REACTS.includes(e) || now() - (reLast[p.id] || 0) < 350) return;
  reLast[p.id] = now();
  let wrap = document.getElementById("reacts");
  if (!wrap) { wrap = document.createElement("div"); wrap.id = "reacts"; wrap.setAttribute("aria-hidden", "true"); document.body.appendChild(wrap); }
  while (wrap.childElementCount > 60) wrap.firstElementChild.remove();
  const el = document.createElement("div"); el.className = "rf";
  el.style.left = (5 + Math.random() * 85) + "%"; el.style.setProperty("--dx", ((Math.random() - .5) * 120) + "px");
  el.innerHTML = `${esc(e)}<small style="background:${esc(p.c)}">${esc(p.n)}</small>`;
  wrap.appendChild(el); setTimeout(() => el.remove(), 3500);
}
// Spelers tikken als eerste iets aan: maak het geluid vrij (sommige browsers vragen daarom)
document.addEventListener("pointerdown", () => { try { ac(); } catch (e) {} }, { once: true });

// ---------- Eigen personages en foto's ----------
let CH = (load("lb_chars") || []).filter(c => c && typeof c.n === "string");
let chDraft = "", meNameDraft = "";
const saveCH = () => save("lb_chars", CH);
const okImg = u => typeof u === "string" && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(u) ? u : "";
function shrink(file, max = 280) {
  return new Promise(res => {
    const fr = new FileReader();
    fr.onerror = () => res(null);
    fr.onload = () => { const im = new Image(); im.onerror = () => res(null); im.onload = () => { const r = Math.min(1, max / Math.max(im.width, im.height)), c = document.createElement("canvas"); c.width = Math.round(im.width * r); c.height = Math.round(im.height * r); c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); res(c.toDataURL("image/jpeg", 0.6)); }; im.src = fr.result; };
    fr.readAsDataURL(file);
  });
}
function editorHtml() {
  return `<div class="card"><h3>Eigen personages en foto's</h3>
    <p class="small">Voeg familie, huisdieren of vrienden toe, met of zonder foto. Ze komen terug in Wie ben ik? en Raad de foto. Foto's blijven alleen op dit apparaat.</p>
    <div class="setup"><input id="chName" placeholder="Naam, bijv. Oom Piet" maxlength="30" value="${esc(chDraft)}"><input id="chFile" type="file" accept="image/*"><button id="chAdd">Toevoegen</button></div>
    <div class="chlist">${CH.map((c, i) => `<div class="chi">${okImg(c.img) ? `<img src="${okImg(c.img)}" alt="">` : `<span class="av" style="background:${COLORS[i % COLORS.length]}">${esc(c.n.slice(0, 1).toUpperCase())}</span>`}<span>${esc(c.n)}</span><button class="ghost" data-chdel="${i}" aria-label="Verwijder ${esc(c.n)}">✕</button></div>`).join("") || `<p class="small">Nog geen eigen personages.</p>`}</div></div>`;
}

// =====================================================================
// TV / HOST
// =====================================================================
let H, net, tvCanvas, lastBeat = 0, pushT;
function genCode() { const L = "BCDFGHJKLMNPQRSTVWXZ"; let c = ""; for (let i = 0; i < 4; i++) c += L[Math.floor(Math.random() * L.length)]; return c; }

async function startHost(resume) {
  const old = load("lb_host");
  if (resume && old && now() - old.saved < 12 * 3600e3) { H = old; } else {
    H = { code: (DEMO && qs.get("host")) || genCode(), pl: [], g: null, vip: null, used: {}, dice: load("lb_dice") || JSON.parse(JSON.stringify(LB.dice)), mins: 20 };
  }
  H.pl.forEach(p => { p.seen = 0; });
  H.since = H.since || now();
  H.avond = H.avond || { start: now(), games: [] }; H.rec = H.rec || { s: "gezellig", a: "kind" };
  if (!DEMO) history.replaceState(null, "", location.pathname + (LOCAL ? "?local" : ""));
  app.innerHTML = `<div class="home"><img class="brand-mark" src="icons/icon.svg" alt="" width="96" height="96"><h1 class="logo">Spelbende</h1><p>Kamer openen…</p></div>`;
  if (!BEH.on) { BEH.on = true; beheerConnect(); setInterval(beheerHb, 5000); }
  net = await connect(H.code, onHostMsg, s => { if (s === "ok") { change(); } else if (s !== "SUBSCRIBED") { toast("Verbinding: " + s); logEv("verbinding", "Verbindingsfout: " + s); } });
  logEv("kamer", "Kamer " + H.code + " geopend");
  beheerHb();
  setInterval(hostTick, 250);
}

function bordUrl(code, naam) { return new URL("bordspel.html" + (code ? "?code=" + encodeURIComponent(code) + (naam ? "&naam=" + encodeURIComponent(naam) : "") : ""), location.href).href; }
function joinUrl() { return location.origin + location.pathname + "?c=" + H.code + (LOCAL ? "&local" : ""); }
// Telefoons sturen elke 6 seconden een hartslag. Minder verkeer per kamer, dus ook bij meerdere tv's en veel telefoons.
const online = p => p.phone !== false && now() - (p.seen || 0) < 20000;
const phonePl = () => H.pl.filter(p => p.phone !== false);
const activePl = () => H.pl.filter(online);
const P = id => H.pl.find(p => p.id === id);
const nm = id => P(id)?.n || "?";

function pub() {
  const g = H.g ? Object.fromEntries(Object.entries(H.g).filter(([k]) => k[0] !== "_")) : null;
  return {
    t: "st", code: H.code, vip: H.vip, off: H.off || {}, tf: H.tf || 1, pz: !!(H.g && H.g._pz), hc: H.hc || {}, tm: H.tm || {}, kind: !!H.kind, kick: H.kick || {}, tl: H.t ? { list: H.t.list, idx: H.t.idx } : null, tour: H.t ? { final: !!H.t.final, idx: H.t.idx, total: H.t.list.length } : null,
    pl: H.pl.map(p => ({ id: p.id, n: p.n, c: p.c, s: p.s, on: online(p), ph: p.phone !== false })),
    g, rem: H.g && H.g.end ? Math.max(0, H.g.end - now()) : null,
    sec: H.g && H.g._sec || {}, fb: H.fb || {}
  };
}
function push() { clearTimeout(pushT); pushT = setTimeout(() => { net && net.send(pub()); lastBeat = now(); H.saved = now(); save("lb_host", H); }, 40); }
function change() { avondLog(); if (H.g && Sfeer.isOpen()) Sfeer.close(); beheerTrack(); renderTV(); push(); }

function onHostMsg(m) {
  if (!m || !H) return;
  if (m.t === "hi") {
    if (H.kick && H.kick[m.pid]) return;
    let p = P(m.pid);
    const name = String(m.n || "Speler").slice(0, 16);
    let changed = false;
    if (!p) { p = { id: m.pid, n: name, ln: name, c: COLORS[H.pl.length % COLORS.length], s: 0 }; H.pl.push(p); changed = true; toast(name + " doet mee!"); logEv("speler", name + " doet mee"); }
    // ln is de naam van de telefoon zelf; n is wat op het scherm staat (de host kan er een bijnaam van maken)
    if (p.ln !== name) { p.ln = name; changed = true; }
    if (p.n !== (p.nick || name)) { p.n = p.nick || name; changed = true; }
    if (!online(p)) changed = true;
    p.seen = now();
    const v = P(H.vip);
    if (H.vip !== p.id && (!v || !online(v))) { H.vip = p.id; changed = true; }
    if (changed || m.first) change();
    return;
  }
  const p = P(m.pid);
  if (!p) return;
  p.seen = now();
  if (m.t === "ink") return onInk(p, m);
  if (m.t === "a") act(p, m.k, m.v);
}

function hostTick() {
  if (!H) return;
  const g = H.g;
  if (g && g._pz) { /* gepauzeerd: geen timers */ }
  else if (g && g.end) {
    const left = g.end - now(), tot = g.dur || 1;
    const b = $("#tbar"), n = $("#tnum");
    if (b) b.style.width = Math.max(0, left / tot * 100) + "%";
    if (n) { n.textContent = Math.max(0, Math.ceil(left / 1000)); n.classList.toggle("warn10", left <= 10000 && left > 0); }
    if (left <= 10000 && left > 0 && !g._w10) { g._w10 = true; SND.bell && SND.bell(); toast("Nog 10 seconden!"); }
    if (left <= 0) { g.end = null; timeUp(); }
  }
  if (g && !g._pz && g.type === "mem" && g.st === "show" && now() >= g.showUntil) memGo();
  if (g && !g._pz && g.type === "dice" && g.clockEnd) {
    const left = g.clockEnd - now(), c = $("#clock");
    if (c) c.textContent = left > 0 ? `${Math.floor(left / 60000)}:${String(Math.floor(left / 1000) % 60).padStart(2, "0")}` : "Tijd!";
    if (left <= 0 && g.st !== "over") { g.st = "over"; g.clockEnd = null; change(); }
  }
  if (now() - lastBeat > 5000) push();
  // Telefoons die wegvallen of terugkomen, voor het logboek
  H.pl.forEach(p => { if (p.phone === false) return; const on = online(p); if (p._on !== undefined && p._on !== on) logEv("speler", p.n + (on ? " is weer verbonden" : " is ontkoppeld")); p._on = on; });
  document.querySelectorAll(".chip[data-id]").forEach(el => { const p = P(el.dataset.id); el.classList.toggle("off", !!p && p.phone !== false && !online(p)); });
}

// Kinderfilter: vragen en kaarten die in LB.volw staan vallen weg zolang het filter aan staat
const txtOf = x => typeof x === "string" ? x : Array.isArray(x) ? x[0] : (x && (x.n || x.t || x.q)) || "";
function pick(key, arr, n) {
  if (H && H.kind) { const f = arr.filter(x => !LB.volw.includes(txtOf(x))); if (f.length >= n) arr = f; }
  let used = H.used[key] || [];
  let free = arr.map((_, i) => i).filter(i => !used.includes(i));
  if (free.length < n) { used = []; free = arr.map((_, i) => i); }
  const sel = shuffle(free).slice(0, n);
  H.used[key] = used.concat(sel);
  return sel.map(i => arr[i]);
}
// Handicap: per speler een vermenigvuldiger op de punten (1 = gewoon, 1.5 of 2 = extra punten)
const hcf = id => (H && H.hc && H.hc[id]) || 1;
const HC_LBL = { 1: "uit", 1.5: "1,5× punten", 2: "2× punten" };
// Teams: alleen om samen te tellen op het scherm; de spelregels van de spellen blijven per speler
const TEAMS = [["Rood", "#ff5d73"], ["Blauw", "#5cc8ff"], ["Groen", "#4ee6b5"]];
const teamOf = id => (H && H.tm && H.tm[id] !== undefined) ? H.tm[id] : -1;
function randomTeams(n = 2) {
  const ids = shuffle(H.pl.map(p => p.id));
  H.tm = {}; ids.forEach((id, i) => { H.tm[id] = i % n; });
}
function teamHtml() {
  if (!H.tm || !Object.keys(H.tm).length) return "";
  const rows = TEAMS.map(([n, c], i) => {
    const mem = H.pl.filter(p => teamOf(p.id) === i);
    if (!mem.length) return "";
    const tot = mem.reduce((a, p) => a + (p.s || 0), 0);
    return `<div class="trow2"><b style="color:${c}">${n}</b> <span>${fmt(tot)} punten</span> <span class="small">${esc(mem.map(p => p.n).join(", "))}</span></div>`;
  }).join("");
  return `<div class="teams" style="margin:10px 0">${rows}</div>`;
}
function addPts(id, n) { const p = P(id); if (!p) return; n = Math.round(n * hcf(id)); p.s += n; H.g.pts[id] = (H.g.pts[id] || 0) + n; H.g.gain[id] = (H.g.gain[id] || 0) + n; }
function timed(ms) { const f = (H && H.tf) || 1; H.g.end = now() + ms * f; H.g.dur = ms * f; H.g._w10 = false; }
// Pauze: de deadlines van het spel schuiven mee met de pauze, zodat de resterende tijd gelijk blijft
function pauseToggle() {
  const g = H && H.g; if (!g) return;
  if (g._pz) {
    const d = now() - g._pz.at;
    if (g.end) g.end += d; if (g.showUntil) g.showUntil += d; if (g.clockEnd) g.clockEnd += d;
    g._pz = null; toast("Verder gaan!");
  } else {
    if (!g.end && !g.showUntil && !g.clockEnd) return toast("Er loopt nu geen timer");
    g._pz = { at: now() };
    toast("Gepauzeerd");
  }
  change();
}

// ---------- Avond, eeuwige ranglijst, aanbevelingen, uitdaging ----------
let avondOpen = false, eigenDraft = "";
// Sfeer en jongste leeftijd per spel: 0 = voor iedereen, 1 = vanaf 12 jaar, 2 = alleen volwassenen
const REC = {
  quiz: ["rustig", 0], est: ["rustig", 0], dice: ["rustig", 0], mem: ["rustig", 0], story: ["rustig", 0], pic: ["rustig", 0],
  draw: ["gezellig", 0], who: ["gezellig", 0], hits: ["gezellig", 0], me: ["gezellig", 0], cap: ["gezellig", 0], foto: ["gezellig", 0],
  bluff: ["gezellig", 1], pin: ["gezellig", 1], gossip: ["gezellig", 1],
  fill: ["wild", 1], taboo: ["wild", 1], karaoke: ["wild", 0], dance: ["wild", 0]
};
const AGE = { kind: 0, tiener: 1, vol: 2 };
const famNaam = () => String(load("lb_familie") || "Onze familie").slice(0, 30);
function uitdaging() { const off = new Date().getTimezoneOffset() * 6e4; return LB.uitdagingen[Math.floor((now() - off) / 864e5) % LB.uitdagingen.length]; }
const uitdagingHtml = () => `<div class="uitd"><b>Uitdaging van vandaag</b><p>${esc(uitdaging())}</p></div>`;
function recList(r) {
  const n = phonePl().length, lvl = AGE[r.a] ?? 0, played = new Set((H.avond ? H.avond.games : []).map(x => x.t));
  return shuffle(Object.keys(REC).filter(k => gOn(k) && GAMES[k].min <= n && REC[k][1] <= lvl))
    .sort((a, b) => ((REC[b][0] === r.s) - (REC[a][0] === r.s)) || (played.has(a) - played.has(b)))
    .slice(0, 4);
}
function recHtml() {
  const r = H.rec || { s: "gezellig", a: "kind" }, n = phonePl().length, list = recList(r);
  const btn = (k, v, l) => `<button class="${r[k] === v ? "co" : "ghost"} sm" data-rec="${k}:${v}">${l}</button>`;
  return `<section class="card rec"><h3>Aanbevolen voor nu</h3>
    <p class="small">Voor ${n} telefoon${n === 1 ? "" : "s"}. Kies de sfeer en de jongste die meespeelt.</p>
    <div class="hrow">${btn("s", "rustig", "Rustig")}${btn("s", "gezellig", "Gezellig")}${btn("s", "wild", "Wild")}</div>
    <div class="hrow">${btn("a", "kind", "Er zijn kinderen bij")}${btn("a", "tiener", "Jongste is 12+")}${btn("a", "vol", "Alleen volwassenen")}</div>
    <div class="gl">${list.map(k => `<button class="gc" data-g="${k}"><span class="ic">${icon(k)}</span><h3>${GAMES[k].n}</h3><p>${GAMES[k].d}</p></button>`).join("") || `<p class="small">Geen spel past precies bij deze keuze. Kies er zelf één hieronder.</p>`}</div></section>`;
}
function eigenParse(txt) {
  const list = []; let bad = 0;
  String(txt || "").split(/\r?\n/).forEach(line => {
    const t = line.trim(); if (!t) return;
    const parts = t.split("|").map(s => s.trim()).filter(Boolean);
    if (parts.length < 5) { bad++; return; }
    list.push({ q: parts[0].slice(0, 140), a: parts.slice(1, 5).map(s => s.slice(0, 60)) });
  });
  return { list, bad };
}
const eigenList = () => (load("lb_eigen") || []).filter(e => e && typeof e.q === "string" && Array.isArray(e.a) && e.a.length === 4);
function eigenItem(e) { const opts = shuffle(e.a); return [e.q, opts, opts.indexOf(e.a[0])]; }
// Avondoverzicht: wordt bij elk afgerond spel vastgelegd (eenmalig per spel)
function avondLog() {
  const g = H && H.g; if (!g || g.st !== "end" || g._logged) return;
  g._logged = true; H.avond = H.avond || { start: now(), games: [] };
  const drink = DRINK.has(g.type), ranked = Object.entries(g.pts || {}).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]);
  const top = ranked.length ? ranked[0][1] : 0, winIds = ranked.filter(([, v]) => v === top).map(([id]) => id);
  const rec = { t: g.type, n: GAMES[g.type].n, drink, top, winners: winIds.map(nm) };
  const best = !drink && g.res && g.res.find(r => r.win);
  if (best && best.t) rec.quote = `${best.t} (${best.by})`;
  H.avond.games.push(rec);
  if (!drink) eeuwigAdd(ranked, winIds);
}
function eeuwigAdd(ranked, winIds) {
  const fam = famNaam(), all = load("lb_eeuwig") || {}, board = all[fam] || {}, day = H.avond.start;
  ranked.forEach(([id, v]) => {
    const p = P(id); if (!p) return;
    const k = String(p.n).trim().toLowerCase().slice(0, 16), e = board[k] || { n: p.n, pts: 0, wins: 0, spellen: 0, av: 0, last: 0 };
    e.n = p.n; e.pts += v; e.spellen += 1; if (e.last !== day) { e.av += 1; e.last = day; }
    if (winIds.includes(id)) e.wins += 1;
    board[k] = e;
  });
  all[fam] = board; save("lb_eeuwig", all);
}
function avondTekst() {
  const av = H.avond || { start: now(), games: [] };
  const lines = [`Spelbende-avond, ${new Date(av.start).toLocaleDateString("nl-NL", { weekday: "long", day: "numeric", month: "long" })}`, ""];
  if (!av.games.length) lines.push("Nog geen spel afgerond.");
  av.games.forEach(x => lines.push(x.drink
    ? `${x.n}: ${x.winners.length ? "meeste slokken: " + x.winners.join(", ") : "niemand"}`
    : `${x.n}: ${x.winners.length ? x.winners.join(", ") + " (" + fmt(x.top) + " punten)" : "niemand gescoord"}${x.quote ? ` · grappigst: ${x.quote}` : ""}`));
  const eind = H.pl.filter(p => p.s > 0).sort((a, b) => b.s - a.s).slice(0, 5);
  if (eind.length) lines.push("", "Eindstand:", ...eind.map((p, i) => `${i + 1}. ${p.n}: ${fmt(p.s)} punten`));
  return lines.join("\n");
}
function avondPanel() {
  const av = H.avond || { games: [] }, fam = famNaam(), board = Object.values((load("lb_eeuwig") || {})[fam] || {}).sort((a, b) => b.pts - a.pts);
  const games = av.games.map(x => `<div class="res"><span>${esc(x.n)}${x.quote ? `<small>Grappigst: ${esc(x.quote)}</small>` : ""}</span><span>${x.winners.length ? esc(x.winners.join(", ")) + (x.drink ? " (meeste slokken)" : ` · ${fmt(x.top)}`) : "niemand"}</span></div>`).join("");
  const eind = H.pl.filter(p => p.s > 0).sort((a, b) => b.s - a.s).map((p, i) => `<div class="res"><span>${i + 1}. ${esc(p.n)}</span><span>${fmt(p.s)}</span></div>`).join("");
  return `<div class="hpanel" role="dialog" aria-modal="true" aria-label="Avond en ranglijst"><div class="hbox">
    <div class="hhead"><h2>Avond en ranglijst</h2><button id="bAvondClose" class="ghost">Sluiten</button></div>
    <div class="hgrid">
      <section class="card"><h3>Avondoverzicht</h3>
        ${games ? `<div class="reslist">${games}</div>` : `<p class="small">Er is nog geen spel afgerond deze avond.</p>`}
        ${eind ? `<h4 class="cath">Eindstand van de avond</h4><div class="reslist">${eind}</div>` : ""}
        <p class="small">Samenvatting om te delen:</p>
        <textarea id="avTxt" rows="8" readonly>${esc(avondTekst())}</textarea>
        <div class="hrow"><button id="bAvondDeel" class="co sm">Deel of kopieer</button></div>
      </section>
      <section class="card"><h3>Eeuwige ranglijst</h3>
        <p class="small">Punten van alle avonden bij elkaar, bewaard op dit apparaat. Drankspellen tellen niet mee.</p>
        <div class="hrow"><label class="small">Naam van de familie <input id="famInp" maxlength="30" value="${esc(fam)}"></label></div>
        ${board.length ? `<div class="reslist">${board.slice(0, 20).map((e, i) => `<div class="res ${i === 0 ? "truth" : ""}"><span>${i + 1}. ${esc(e.n)}<small>${e.av} avond${e.av === 1 ? "" : "en"} · ${e.spellen} keer gespeeld · ${e.wins} keer gewonnen</small></span><span>${fmt(e.pts)}</span></div>`).join("")}</div>` : `<p class="small">Nog niets. Speel een spel om de ranglijst te vullen.</p>`}
        <div class="hrow"><button id="bEeuwigWis" class="ghost sm">Ranglijst van deze familie wissen</button></div>
      </section>
    </div></div></div>`;
}

// ---------- Toernooi ----------
// Met het kinderfilter aan verschijnen de drankspellen niet op het scherm en in toernooien
const gOn = k => !(H && H.off && H.off[k]) && !(H && H.kind && DRINK.has(k));
const TOUR_OK = () => Object.keys(GAMES).filter(k => !DRINK.has(k) && k !== "dice" && k !== "karaoke" && gOn(k));
const tourRank = () => H.pl.filter(p => p.phone !== false).map(p => ({ p, s: p.s })).sort((a, b) => b.s - a.s);
const rankMap = () => Object.fromEntries(tourRank().map((x, i) => [x.p.id, i]));
// Thema-avonden: voorgeprogrammeerde toernooien. De spelleider kan de volgorde daarna nog aanpassen.
const THEMES = {
  kerst: { n: "Kerstavond", d: "Kerstquiz, kersthits en gezellige raadjes", g: ["quiz", "hits", "pic", "est", "fill"] },
  verjaardag: { n: "Verjaardag", d: "Feestelijke spellen over de jarige en de gasten", g: ["cap", "fill", "who", "draw", "me"] },
  spelletjes: { n: "Spelletjesmiddag", d: "Een brede mix van spellen", g: ["quiz", "mem", "bluff", "who", "est", "taboo"] }
};
const themeList = k => THEMES[k].g.filter(x => TOUR_OK().includes(x) && GAMES[x].min <= phonePl().length);
// Serie en bonussen: het snelste goede antwoord krijgt +200, en elke 3 goede antwoorden op rij +300
function streakBonus(g) {
  g.streak = g.streak || {}; g.bon = {};
  const goed = Object.entries(g._ans).filter(([, a]) => a.v === g.ok).sort((a, b) => a[1].ms - b[1].ms);
  H.pl.forEach(p => { const a = g._ans[p.id]; g.streak[p.id] = a && a.v === g.ok ? (g.streak[p.id] || 0) + 1 : 0; });
  if (goed.length) { addPts(goed[0][0], 200); g.bon[goed[0][0]] = "snelste antwoord +200"; }
  goed.forEach(([id]) => { const s = g.streak[id]; if (s >= 3 && s % 3 === 0) { addPts(id, 300); g.bon[id] = (g.bon[id] ? g.bon[id] + ", " : "") + "serie van " + s + " +300"; } });
}
function bonHtml(g) {
  const items = Object.entries(g.bon || {}).map(([id, l]) => `<span class="bonchip">${esc(nm(id))}: ${esc(l)}</span>`);
  return items.length ? `<div class="bonlist">${items.join("")}</div>` : "";
}
function bonPhone(g) {
  const mine = g.bon && g.bon[ME.id], s = (g.streak && g.streak[ME.id]) || 0;
  return (mine ? `<p class="msg" style="padding:6px">Bonus: ${esc(mine)}</p>` : "") + (s >= 2 ? `<p class="msg" style="padding:6px">Serie van ${s} goede antwoorden op rij!</p>` : "");
}
function tourRandom(n = 5) { const n0 = phonePl().length; return shuffle(TOUR_OK().filter(k => GAMES[k].min <= n0)).slice(0, n); }
function tourStart(list) {
  list = (list || []).filter(k => GAMES[k]);
  if (!list.length) { toast("Kies minstens één spel voor het toernooi"); return; }
  H.pl.forEach(p => { p.s = 0; }); H.tsel = false; H.t = { id: now(), list, idx: 0, final: false, prev: {} };
  toast("Toernooi gestart! De scores staan op nul."); tourGame();
}
function tourGame() {
  const t = H.t;
  while (t.idx < t.list.length) {
    t.prev = rankMap(); const type = t.list[t.idx]; startGame(type);
    if (H.g) {
      const g = H.g;
      if (g.st === "pick" && type === "hits") hitsStart("mix");
      else if (g.st === "pick" && type === "fill") fillStart("fam");
      else if (g.st === "setup") setupGo();
      return change();
    }
    t.idx++;
  }
  t.final = true; H.g = null; change();
}
function tourNext() { const t = H.t; H.g = null; t.idx++; if (t.idx >= t.list.length) { t.final = true; return change(); } tourGame(); }
function stopAll() { if (H.t) { H.t = null; toast("Toernooi gestopt"); } H.g = null; H.fb = {}; change(); }

function startGame(type) {
  if (!GAMES[type]) return;
  if (!gOn(type)) { toast(GAMES[type].n + " staat uit in de host-instellingen"); return; }
  if (DRINK.has(type) && !(H && H.adult)) { toast("Eerst bevestigen: iedereen aan tafel is 18+"); return; }
  const need = GAMES[type].min;
  if (phonePl().length < need) {
    toast(phonePl().length === 0 ? "Er is nog niemand verbonden. Scan de QR-code met je telefoon of tik op 'Speel zelf mee op dit scherm'." : `${GAMES[type].n} heeft minstens ${need} spelers nodig. Er zijn er nu ${phonePl().length}.`);
    return;
  }
  H.fb = {};
  H.g = { type, i: 0, pts: {}, gain: {}, done: [], gid: now() };
  const g = H.g;
  const items = (key, arr, n) => { g._items = pick(key, arr, n); g.n = g._items.length; };
  const init = () => {
    if (type === "quiz") { const c = shuffle(eigenList()).slice(0, ROUNDS.quiz).map(eigenItem); g._items = c.concat(shuffle(pick("quiz", LB.quiz, ROUNDS.quiz - c.length))); g.n = g._items.length; quizQ(); }
    else if (type === "est") { items("est", LB.est, ROUNDS.est); estQ(); }
    else if (type === "who") { items("who", LB.who, ROUNDS.who); whoQ(); }
    else if (type === "bluff") { items("bluff", LB.bluff, ROUNDS.bluff); bluffW(); }
    else if (type === "draw") { g._order = shuffle(activePl().map(p => p.id)).slice(0, 8); g.n = g._order.length; drawR(); }
    else if (type === "mem") { g.n = ROUNDS.mem; memRound(); }
    else if (type === "story") { storyStart(); }
    else if (type === "cap") { capStart(); }
    else if (type === "foto") { fotoStart(); }
    else if (type === "pin") { pinStart(); }
    else if (type === "taboo") { tabooStart(); }
    else if (type === "gossip") { gossipStart(); }
    else if (type === "nev") { items("nev", LB.never, 12); nevQ(); }
    else if (type === "maj") { items("maj", LB.maj, 10); majQ(); }
    else if (type === "wmd") { items("wmd", LB.wmd, 8); wmdQ(); }
    else if (type === "kings") { kingsStart(); }
    else if (type === "cats") { catsStart(); }
    else if (type === "tod") { todStart(); }
    else if (type === "karaoke") { karaokeStart(); }
    else if (type === "dance") { g.n = ROUNDS.dance; danceRound(); }
  };
  if (type === "hits") { g.st = "pick"; g.cats = hitCats().map(c => ({ id: c.id, name: c.name, k: c.songs.length })); }
  else if (type === "dice") { g.st = "setup"; }
  else if (type === "me" || type === "pic") { g.st = "setup"; }
  else if (type === "fill") { g.st = "pick"; }
  else if (INTRO.has(type)) { g.st = "intro"; g.how = GAMES[type].how; g._init = init; timed(12000); }
  else init();
  change();
}
function roundReset() { const g = H.g; g.done = []; g.gain = {}; g._ans = {}; H.fb = {}; g.picks = null; }

// --- Weetjesrace
function quizQ() { const g = H.g; roundReset(); const it = g._items[g.i]; g.st = "q"; g.q = it[0]; g.opts = it[1]; g.ok = null; g._t0 = now(); timed(T.quiz); }
// --- Schatten
function estQ() { const g = H.g; roundReset(); const it = g._items[g.i]; g.st = "q"; g.q = it[0]; g.unit = it[2]; g.a = null; timed(T.est); }
// --- Wie van ons
function whoQ() { const g = H.g; roundReset(); g.st = "q"; g.q = g._items[g.i]; g.counts = null; timed(T.who); }
// --- Hitlijn
function hitsStart(catId) {
  const g = H.g; const cat = hitCats().find(c => c.id === catId); if (!cat || !cat.songs.length) return;
  g.cat = cat.name; g._items = pick("hits-" + cat.id, cat.songs, ROUNDS.hits); g.n = g._items.length; g.i = 0; g.line = []; hitsQ(); change();
}
function hitsQ() { const g = H.g; roundReset(); const s = g._items[g.i]; g.st = "q"; g.song = { t: s[0], a: s[1] }; g.y = null; timed(T.hits); }
// --- Bluffen
function bluffW() { const g = H.g; roundReset(); const it = g._items[g.i]; g.st = "w"; g.q = it[0]; g._truth = it[1]; g._fake = {}; g.opts = null; g.res = null; g.truth = null; timed(T.bw); }
function bluffV() {
  const g = H.g; const opts = [{ t: g._truth, by: [], truth: true }];
  Object.entries(g._fake).forEach(([id, t]) => { const ex = opts.find(o => norm(o.t) === norm(t)); if (ex) ex.by.push(id); else opts.push({ t, by: [id] }); });
  g._opts = shuffle(opts); g.opts = g._opts.map((o, i) => ({ t: o.t, by: o.by }));
  g.st = "v"; g.done = []; g._vote = {}; H.fb = {}; timed(T.bv);
}
// --- Krabbelkoning
function drawR() {
  const g = H.g; roundReset();
  g.drawer = g._order[g.i]; g._word = pick("words", LB.words, 1)[0]; g.skips = 0;
  g.hint = g._word.replace(/[^ ]/g, "_"); g.ok = []; g.feed = []; g._ink = {}; g.word = null; g.st = "d";
  g._sec = { [g.drawer]: { word: g._word } }; timed(T.draw);
  clearBoard();
}

// Host-acties: spellen aan/uit, namen, scores, toevoegen, verwijderen, tijd en toernooivolgorde
function hostOp(v) {
  const op = v && v.op;
  if (op === "off") { H.off = H.off || {}; if (v.on) delete H.off[v.k]; else H.off[v.k] = true; }
  else if (op === "tf") H.tf = +v.f || 1;
  else if (op === "rename") {
    const q = P(v.id); if (!q) return; const t = String(v.n || "").trim().slice(0, 16);
    if (q.phone === false) { if (t) q.n = t; } else { q.nick = t || null; q.n = q.nick || q.ln || q.n; }
  }
  else if (op === "score") { const q = P(v.id); if (q) q.s = Math.max(0, Math.round(+v.s || 0)); }
  else if (op === "add") { const t = String(v.n || "").trim().slice(0, 16); if (t) H.pl.push({ id: "x" + now(), n: t, c: COLORS[H.pl.length % COLORS.length], s: 0, phone: false }); }
  else if (op === "kick") {
    const q = P(v.id); if (!q || q.id === H.vip) return;
    if (q.phone !== false) { if (H.g) return toast("Verwijder spelers met telefoon pas als het spel klaar is"); H.kick = H.kick || {}; H.kick[q.id] = q.n; }
    H.pl = H.pl.filter(x => x.id !== q.id);
  }
  else if (op === "unkick") { if (H.kick) delete H.kick[v.id]; }
  else if (op === "tu") {
    if (!H.t) return; const first = H.t.idx + 1, i = +v.i; if (i < first) return;
    if (v.x === "x") H.t.list.splice(i, 1);
    else { const k = i + (+v.d || 0); if (k >= first && k < H.t.list.length) [H.t.list[i], H.t.list[k]] = [H.t.list[k], H.t.list[i]]; }
  }
  else if (op === "skip") { if (H.t && H.g) { H.g = null; tourNext(); } }
}
function act(p, k, v) {
  const g = H.g;
  const isVip = p.id === H.vip;
  if (k === "re") return floatEmoji(p, v);
  if (k === "pause" && isVip) return pauseToggle();
  // Tijdens een pauze tellen antwoorden en acties niet mee; alleen de host kan verder gaan, stoppen of instellen
  if (g && g._pz && !["hset", "next", "stop"].includes(k)) return;
  if (k === "hset" && isVip) { hostOp(v); return change(); }
  if (k === "start" && isVip && !g) return startGame(v);
  if (k === "next" && isVip) return next();
  if (k === "stop" && isVip) return stopAll();
  if (k === "jam" && isVip) { const u = typeof v === "string" ? v.trim() : ""; H.jam = /^https:\/\/(open\.spotify\.com|spotify\.link)\//.test(u) ? u : ""; Sfeer.setJam(H.jam); toast(H.jam ? "Spotify Jam staat op de tv" : "Dat lijkt geen Spotify-link"); return change(); }
  if (k === "tour" && isVip && !g) return tourStart(tourRandom(5));
  if (k === "tourend" && isVip && H.t && H.t.final) { H.t = null; return change(); }
  if (k === "cat" && isVip && g && g.type === "hits" && g.st === "pick") return hitsStart(v);
  if (k === "mode" && isVip && g && g.type === "fill" && g.st === "pick") return fillStart(v);
  if (k === "go" && isVip && g && g.st === "setup") return setupGo();
  if (!g) return;
  if (g.type === "dice") return diceAct(p, k, v);
  if (g.type === "karaoke" && g.st === "pick" && k === "song" && p.id === g.singer) return kSong(v);
  if (g.type === "karaoke" && g.st === "sing" && k === "kdone" && (p.id === g.singer || p.id === H.vip)) { g._mic = typeof v === "number" && isFinite(v) ? Math.max(0, Math.min(100, Math.round(v))) : null; g.end = null; return timeUp(); }
  if (g.type === "dance" && g.st === "q" && k === "dance") {
    const a = Array.isArray(v) ? v.slice(0, g.moves.length).map(x => Math.max(0, Math.min(100, +x || 0))) : null;
    if (!a || a.length < g.moves.length || g._ans[p.id]) return;
    g._ans[p.id] = a; g.done.push(p.id);
    if (activePl().every(x => g.done.includes(x.id))) { g.end = null; timeUp(); } else change();
    return;
  }
  if (g.type === "kings") { if (k === "draw" && g.st === "r" && (p.id === g.order[g.turn] || p.id === H.vip)) kingsDraw(); return; }
  if (g.type === "cats" && g.st === "q") {
    if (p.id === g.cur) {
      if (k === "ok") { g.cnt++; g.cur = g.order[(g.start + g.cnt) % g.order.length]; timed(Math.max(4000, 7000 - g.cnt * 150)); change(); }
      else if (k === "pass") { g.end = null; timeUp(); }
    }
    return;
  }
  if (g.type === "pin" && g.st === "tell" && k === "fin" && p.id === g.teller) { g.end = null; timeUp(); return; }
  if (g.type === "taboo" && g.st === "q") {
    if (k === "hit" && p.id !== g.describer) { const left = g.end ? g.end - now() : 0; addPts(g.describer, 300 + Math.round(700 * left / (g.dur || 1))); addPts(p.id, 300); g.end = null; timeUp(); }
    else if (k === "skip" && p.id === g.describer && g.skips < 3) { g.skips++; g._card = pick("taboo", LB.taboo, 1)[0]; g._sec = { [g.describer]: { w: g._card[0], f: g._card[1] } }; change(); }
    return;
  }
  if (g.type === "me" && g.st === "q") {
    if (k === "hit" && p.id !== g.guesser) { const left = g.end ? g.end - now() : 0; addPts(g.guesser, 300 + Math.round(700 * left / (g.dur || 1))); addPts(p.id, 100); g.end = null; timeUp(); }
    else if (k === "giveup" && p.id === g.guesser) { g.end = null; timeUp(); }
    return;
  }
  if (k === "ans") {
    if (g.type === "pin" && g.st === "c") { if (p.id !== g.teller) return; g._lie = +v === 1; g.st = "tell"; timed(60000); return void change(); }
    if (g.type === "story" && g.st === "w") { if (p.id !== g.writer) return; storyAdvance(v); return void change(); }
    if (g.done.includes(p.id)) return;
    if ((g.type === "quiz" || g.type === "pic") && g.st === "q") { const i = +v; if (!(i >= 0 && i < 4)) return; g._ans[p.id] = { v: i, ms: now() - g._t0 }; }
    else if (g.type === "hits" && g.st === "q") { const y = Math.round(+v); if (!(y > 1900 && y < 2100)) return; g._ans[p.id] = y; }
    else if (g.type === "est" && g.st === "q") { const n = +String(v).replace(",", "."); if (!isFinite(n)) return; g._ans[p.id] = n; }
    else if (g.type === "who" && g.st === "q") { if (!P(v)) return; g._ans[p.id] = v; }
    else if (g.type === "bluff" && g.st === "w") {
      const t = String(v || "").trim().slice(0, 50); if (!t) return;
      const a = norm(t), b = norm(g._truth);
      if (a === b || (a.length > 3 && (a.includes(b) || b.includes(a))) || lev(a, b) <= 1) { H.fb[p.id] = "Haha, dat is (bijna) het echte antwoord! Verzin iets anders."; change(); return; }
      g._fake[p.id] = t; delete H.fb[p.id];
    }
    else if (g.type === "bluff" && g.st === "v") { const i = +v; if (!g._opts[i] || g._opts[i].by.includes(p.id)) return; g._vote[p.id] = i; }
    else if (g.type === "mem" && g.st === "q") { const q = String(v); if (!/^[0-3]+$/.test(q) || q.length !== g.len) return; g._ans[p.id] = { v: q, ms: now() - g._t0 }; }
    else if (g.type === "fill" && g.st === "w") {
      const hand = g._hands[p.id] || []; let text;
      if (typeof v === "number") { text = hand[v]; if (text == null) return; hand.splice(v, 1, ...drawCards(1)); }
      else { text = String(v || "").trim().slice(0, 60); if (!text) return; }
      g._sub[p.id] = text;
    }
    else if (g.type === "cap" && g.st === "w") { const t = String(v || "").trim().slice(0, 80); if (!t) return; g._sub[p.id] = t; }
    else if (g.type === "foto" && g.st === "w") { if (!okImg(v)) return; g._sub[p.id] = v; }
    else if (g.type === "pin" && g.st === "v") { if (p.id === g.teller) return; const i = +v; if (i !== 0 && i !== 1) return; g._ans[p.id] = i; }
    else if (g.type === "gossip" && g.st === "w") { const t = String(v || "").trim().slice(0, 120); if (!t) return; g._facts[p.id] = t; }
    else if (g.type === "gossip" && g.st === "q") { if (!P(v) || p.id === g._author) return; g._ans[p.id] = v; }
    else if ((g.type === "nev" || g.type === "maj") && g.st === "q") { const i = +v; if (i !== 0 && i !== 1) return; g._ans[p.id] = i; }
    else if (g.type === "wmd" && g.st === "q") { if (!P(v)) return; g._ans[p.id] = v; }
    else if (g.type === "karaoke" && g.st === "v") { const i = +v; if (p.id === g.singer || !(i >= 1 && i <= 5)) return; g._ans[p.id] = i; }
    else if (g.type === "tod" && g.st === "q") { if (p.id !== g.cur) return; const i = +v; if (i !== 0 && i !== 1) return; g.choice = i; g._ans[p.id] = i; }
    else if ((g.type === "fill" || g.type === "cap" || g.type === "foto") && g.st === "v") { const i = +v; const s = g._subs[i]; if (!s || s.id === p.id) return; g._vote[p.id] = i; }
    else if (g.type === "story" && g.st === "v") { const i = +v; if (!(i >= 0 && i < g._parts.length) || g._parts[i].by === p.id) return; g._vote[p.id] = i; }
    else return;
    g.done.push(p.id);
    const need = g.type === "bluff" && g.st === "v" ? activePl().filter(x => g._opts.some(o => !o.by.includes(x.id)))
      : g.type === "pin" && g.st === "v" ? activePl().filter(x => x.id !== g.teller)
      : g.type === "gossip" && g.st === "q" ? activePl().filter(x => x.id !== g._author)
      : g.type === "karaoke" ? activePl().filter(x => x.id !== g.singer)
      : g.type === "tod" ? [P(g.cur)].filter(Boolean) : activePl();
    if (need.every(x => g.done.includes(x.id))) { g.end = null; timeUp(); } else change();
    return;
  }
  if (g.type === "draw" && g.st === "d") {
    if (k === "guess" && p.id !== g.drawer && !g.ok.includes(p.id)) {
      const t = String(v || "").trim().slice(0, 30); if (!t) return;
      if (norm(t) === norm(g._word)) {
        addPts(p.id, Math.max(400, 1000 - 150 * g.ok.length)); addPts(g.drawer, 250);
        g.ok.push(p.id); g.feed.push({ n: p.n, ok: 1 }); delete H.fb[p.id];
        const rest = activePl().filter(x => x.id !== g.drawer);
        if (rest.every(x => g.ok.includes(x.id))) { g.end = null; timeUp(); return; }
      } else {
        g.feed.push({ n: p.n, t });
        H.fb[p.id] = lev(norm(t), norm(g._word)) <= 2 ? "Bijna! Je zit er heel dicht bij." : "Nee, probeer opnieuw!";
      }
      g.feed = g.feed.slice(-10); change();
    }
    if (p.id === g.drawer) {
      if (k === "clear") { g._ink = {}; clearBoard(); }
      if (k === "skip" && g.skips < 2 && !g.ok.length) { g.skips++; g._word = pick("words", LB.words, 1)[0]; g.hint = g._word.replace(/[^ ]/g, "_"); g._sec = { [g.drawer]: { word: g._word } }; g._ink = {}; clearBoard(); change(); }
    }
  }
}

function timeUp() {
  const g = H.g; if (!g) return;
  if (g.st === "intro") { const f = g._init; g._init = null; g.end = null; if (f) f(); return change(); }
  if ((g.type === "quiz" || g.type === "pic") && g.st === "q") {
    g.ok = g.type === "quiz" ? g._items[g.i][2] : g._ok; g.picks = {};
    Object.entries(g._ans).forEach(([id, a]) => { g.picks[id] = a.v; if (a.v === g.ok) addPts(id, 500 + Math.round(500 * Math.max(0, 1 - a.ms / T.quiz))); });
    streakBonus(g);
    g.st = "rev";
  } else if (g.type === "hits" && g.st === "q") {
    const s = g._items[g.i]; g.y = s[2]; g.picks = { ...g._ans };
    Object.entries(g._ans).forEach(([id, y]) => { const d = Math.abs(y - g.y); const pts = d === 0 ? 1200 : Math.max(0, 1000 - 100 * d); if (pts) addPts(id, pts); });
    g.line = [...g.line, { t: s[0], a: s[1], y: s[2] }].sort((a, b) => a.y - b.y); g.lastY = s[0];
    g.st = "rev";
  } else if (g.type === "est" && g.st === "q") {
    const it = g._items[g.i]; g.a = it[1]; g.picks = { ...g._ans };
    const r = Object.entries(g._ans).map(([id, v]) => [id, Math.abs(v - g.a)]).sort((a, b) => a[1] - b[1]);
    const prize = [1000, 600, 300];
    let rank = 0; r.forEach(([id, d], i) => { if (i > 0 && d > r[i - 1][1]) rank = i; if (rank < 3) addPts(id, prize[rank] + (d === 0 ? 500 : 0)); });
    g.st = "rev";
  } else if (g.type === "who" && g.st === "q") {
    const c = {}; Object.values(g._ans).forEach(t => c[t] = (c[t] || 0) + 1);
    g.counts = c; g.picks = { ...g._ans };
    const max = Math.max(0, ...Object.values(c));
    if (max > 0) Object.entries(g._ans).forEach(([id, t]) => { if (c[t] === max) addPts(id, 300); });
    g.st = "rev";
  } else if (g.type === "bluff" && g.st === "w") {
    if (!Object.keys(g._fake).length) { g.st = "rev"; g.truth = g._truth; g.res = []; }
    else return void (bluffV(), change());
  } else if (g.type === "bluff" && g.st === "v") {
    g.truth = g._truth;
    g.res = g._opts.map((o, i) => {
      const fooled = Object.entries(g._vote).filter(([, v]) => v === i).map(([id]) => id);
      if (o.truth) fooled.forEach(id => addPts(id, 1000)); else o.by.forEach(id => addPts(id, 500 * fooled.length));
      return { t: o.t, truth: !!o.truth, by: o.by.map(nm), fooled: fooled.map(nm) };
    }).sort((a, b) => b.truth - a.truth || b.fooled.length - a.fooled.length);
    g.st = "rev";
  } else if (g.type === "draw" && g.st === "d") {
    g.word = g._word; g._sec = {}; g.st = "rev";
  } else if (g.type === "me" && g.st === "q") {
    g.answer = g._c.n; g.aimg = okImg(g._c.img); g._sec = {}; g.st = "rev";
  } else if (g.type === "mem" && g.st === "q") {
    const want = g.seq.join(""); g.picks = {};
    Object.entries(g._ans).forEach(([id, a]) => { g.picks[id] = a.v === want; if (a.v === want) addPts(id, 500 + Math.round(500 * Math.max(0, 1 - a.ms / (g.dur || 1)))); });
    g.st = "rev";
  } else if (g.type === "story" && g.st === "w") {
    return void (storyAdvance(""), change());
  } else if (g.type === "story" && g.st === "v") {
    const cnt = g._parts.map(() => 0); Object.values(g._vote).forEach(i => { if (cnt[i] != null) cnt[i]++; });
    g.auth = g._parts.map((p, i) => ({ by: nm(p.by), n: cnt[i] })); g._parts.forEach((p, i) => addPts(p.by, 400 * cnt[i]));
    g.i = g.n - 1; g._sec = {}; g.st = "rev";
  } else if (g.type === "foto" && g.st === "w") {
    return void (fotoVote(), change());
  } else if (g.type === "foto" && g.st === "v") {
    fotoResolve();
  } else if ((g.type === "fill" || g.type === "cap") && g.st === "w") {
    return void (fillVote(), change());
  } else if ((g.type === "fill" || g.type === "cap") && g.st === "v") {
    fillResolve();
  } else if (g.type === "pin" && g.st === "c") {
    if (g._lie == null) g._lie = Math.random() < .5; g.st = "tell"; timed(60000); return void change();
  } else if (g.type === "pin" && g.st === "tell") {
    g.st = "v"; g.done = []; g._ans = {}; timed(25000); return void change();
  } else if (g.type === "pin" && g.st === "v") {
    const lie = !!g._lie; g.picks = { ...g._ans }; let wrong = 0;
    Object.entries(g._ans).forEach(([id, i]) => { if ((i === 1) === lie) addPts(id, 500); else wrong++; });
    addPts(g.teller, 300 * wrong); g.truth = lie ? "gelogen" : "waar"; g.st = "rev";
  } else if (g.type === "taboo" && g.st === "q") {
    g.answer = g._card[0]; g._sec = {}; g.st = "rev";
  } else if (g.type === "gossip" && g.st === "w") {
    const list = shuffle(Object.entries(g._facts)).slice(0, 8);
    if (list.length < 2) { g.st = "end"; g._sec = {}; }
    else { g._list = list; g.n = list.length; g.i = 0; gossipQ(); return void change(); }
  } else if (g.type === "gossip" && g.st === "q") {
    g.picks = { ...g._ans }; let wrong = 0;
    Object.entries(g._ans).forEach(([id, v]) => { if (v === g._author) addPts(id, 500); else wrong++; });
    addPts(g._author, 200 * wrong); g.authName = nm(g._author); g.authId = g._author; g._sec = {}; g.st = "rev";
  } else if (g.type === "nev" && g.st === "q") {
    g.picks = { ...g._ans }; g.drinkers = [];
    Object.entries(g._ans).forEach(([id, i]) => { if (i === 1) { addDrink(id); g.drinkers.push(nm(id)); } });
    g.st = "rev";
  } else if (g.type === "maj" && g.st === "q") {
    const c = [0, 0]; Object.values(g._ans).forEach(i => c[i]++); g.cnt = c; g.picks = { ...g._ans };
    const side = c[0] > c[1] ? 0 : c[1] > c[0] ? 1 : -1; g.side = side; g.drinkers = [];
    Object.entries(g._ans).forEach(([id, i]) => { if (side === -1 || i === side) { addDrink(id); g.drinkers.push(nm(id)); } });
    g.st = "rev";
  } else if (g.type === "wmd" && g.st === "q") {
    const c = {}; Object.values(g._ans).forEach(t => c[t] = (c[t] || 0) + 1); g.counts = c; g.picks = { ...g._ans };
    const max = Math.max(0, ...Object.values(c)); g.drinkers = [];
    if (max > 0) Object.entries(c).forEach(([id, n]) => { if (n === max) { addDrink(id); g.drinkers.push(nm(id)); } });
    g.st = "rev";
  } else if (g.type === "cats" && g.st === "q") {
    addDrink(g.cur); g.failed = nm(g.cur); g.st = "rev";
  } else if (g.type === "karaoke" && g.st === "pick") {
    g.res = { skip: true }; g.st = "rev";
  } else if (g.type === "karaoke" && g.st === "sing") {
    if (activePl().some(x => x.id !== g.singer)) { g.st = "v"; g.done = []; g._ans = {}; timed(25000); return change(); }
    kScore();
  } else if (g.type === "karaoke" && g.st === "v") {
    kScore();
  } else if (g.type === "dance" && g.st === "q") {
    g.scores = {};
    activePl().forEach(pl => { const a = g._ans[pl.id]; if (a) { const avg = a.reduce((x, y) => x + y, 0) / a.length; g.scores[pl.id] = Math.round(avg); addPts(pl.id, Math.round(avg * 10)); } });
    g.st = "rev";
  } else if (g.type === "tod" && g.st === "q") {
    if (g.choice !== 0) { addDrink(g.cur); g.choice = 1; } g.st = "rev";
  }
  g.end = null; change();
}

function next() {
  const g = H.g;
  if (!g) return;
  if (g.st === "intro") { g.end = null; return timeUp(); }
  if (g.type === "dice" || g.type === "kings") { H.g = null; return change(); }
  if (g.st === "show") return memGo();
  if (g.st === "setup") return;
  if (g.end) { g.end = null; return timeUp(); }
  if (g.st === "w" || g.st === "v" || g.st === "q" || g.st === "d") return timeUp();
  if (g.st === "pick") return;
  if (g.st === "end") { if (H.t) return tourNext(); H.g = null; return change(); }
  if (g.st === "rev") {
    g.i++;
    if (g.i >= g.n) { g.st = "end"; g._sec = {}; return change(); }
    ({ karaoke: kRound, dance: danceRound, quiz: quizQ, est: estQ, who: whoQ, hits: hitsQ, bluff: bluffW, draw: drawR, me: meRound, mem: memRound, fill: fillRound, pic: picQ, cap: capRound, foto: fotoRound, pin: pinRound, taboo: tabooRound, gossip: gossipQ, nev: nevQ, maj: majQ, wmd: wmdQ, cats: catsRound, tod: todRound })[g.type]();
    change();
  }
}

// --- Zangbende
function ytId(s) { s = String(s || "").trim(); const m = s.match(/(?:youtu\.be\/|[?&]v=|embed\/|shorts\/|live\/)([\w-]{11})/) || s.match(/^([\w-]{11})$/); return m ? m[1] : null; }
function karaokeStart() { const g = H.g; g._order = shuffle(activePl().map(p => p.id)).slice(0, 6); g.n = g._order.length; g.i = 0; kRound(); }
function kRound() { const g = H.g; roundReset(); g.singer = g._order[g.i]; g.st = "pick"; g.title = null; g.vid = null; g.lyr = null; g.bpm = null; g.res = null; g._mic = null; timed(150000); }
function kSong(v) {
  const g = H.g; if (!v || typeof v !== "object") return;
  let title = String(v.title || "").trim().slice(0, 60), lyr = String(v.lyrics || "").trim().slice(0, 3000) || null, vid = ytId(v.vid), bpm = null;
  if (v.demo != null && LB.karaoke[+v.demo]) { const d = LB.karaoke[+v.demo]; title = d.t; lyr = d.lines.join("\n"); bpm = d.bpm; vid = null; }
  if (!vid && !lyr) return;
  g.title = title || "Eigen nummer"; g.lyr = lyr; g.vid = vid; g.bpm = bpm; g.st = "sing";
  const lines = lyr ? lyr.split("\n").length : 0;
  timed(vid ? 300000 : Math.max(40000, Math.min(180000, lines * 4500)));
  change();
}
function kScore() {
  const g = H.g, v = Object.values(g._ans), avg = v.length ? v.reduce((a, b) => a + b, 0) / v.length : 0, mic = g._mic;
  let pts = Math.round(avg * 200) + (mic != null ? Math.round(mic * 3) : 0); if (!v.length && mic == null) pts = 300;
  addPts(g.singer, pts); Object.keys(g._ans).forEach(id => addPts(id, 50));
  g.res = { avg: +avg.toFixed(1), n: v.length, mic, pts }; g.st = "rev";
}
// --- Wiebelwedstrijd
function danceRound() {
  const g = H.g; roundReset(); const n = 6 + g.i * 2, ids = Object.keys(LB.moves), seq = [];
  for (let i = 0; i < n; i++) { let m; do m = rnd(ids); while (m === seq[i - 1]); seq.push(m); }
  g.moves = seq; g.bpm = 100 + g.i * 8; g.beat = Math.round(60000 / g.bpm); g.lead = 4; g.scores = null; g.st = "q";
  timed((g.lead + n * 2) * g.beat + 2500);
}
// Beat (eigen, gesynthetiseerd) en animatie voor tv
let tvLoopKey = "", tvRaf = 0, tvBeatI = -1, kbIv = 0, kbN = 0;
function beatHit(bi, bpm, loud) {
  const d = 60 / bpm;
  tone(140, 0, .16, "sine", .5 * loud, 45);
  noise(d / 2, .05, .12 * loud, 7000, "highpass");
  if (bi % 2 === 0) tone([55, 55, 73, 65][(bi / 2) % 4], 0, d * 1.6, "triangle", .22 * loud);
  if (bi % 4 === 2) noise(0, .12, .18 * loud, 1800, "bandpass");
}
function tvLoopStop() { cancelAnimationFrame(tvRaf); clearInterval(kbIv); tvLoopKey = ""; tvBeatI = -1; const y = document.getElementById("kyt"); if (y) y.remove(); }
function tvLoopSync() {
  const g = H && H.g;
  const key = g && g.type === "dance" && g.st === "q" ? "d" + g.gid + g.i : g && g.type === "karaoke" && g.st === "sing" ? "k" + g.gid + g.i + (g.vid || g.title) : "";
  if (!key) return tvLoopStop();
  if (key === tvLoopKey) return;
  tvLoopStop(); tvLoopKey = key; tvBeatI = -1;
  if (g.type === "karaoke") {
    if (g.vid) { const f = document.createElement("iframe"); f.id = "kyt"; f.title = "YouTube-video"; f.allow = "autoplay; encrypted-media; fullscreen"; f.allowFullscreen = true; f.src = "https://www.youtube-nocookie.com/embed/" + g.vid + "?autoplay=1&rel=0&playsinline=1"; f.style.cssText = "position:fixed;border:0;border-radius:18px;z-index:3;background:#000"; document.body.appendChild(f); }
    if (g.bpm) { kbN = 0; kbIv = setInterval(() => beatHit(kbN++, g.bpm, 1), 60000 / g.bpm); }
  }
  const loop = () => {
    const G = H && H.g; if (!G || !G.end) return;
    const t = now() - (G.end - G.dur);
    if (G.type === "dance") {
      const bt = G.beat, bi = Math.floor(t / bt), tot = (G.lead + G.moves.length * 2);
      if (bi !== tvBeatI && bi >= 0 && bi < tot) { tvBeatI = bi; beatHit(bi, G.bpm, bi < G.lead ? .7 : 1); }
      const cur = document.getElementById("dCur"), nx = document.getElementById("dNext"), pu = document.getElementById("dPulse");
      if (cur) {
        const mi = Math.floor((t - G.lead * bt) / (2 * bt));
        let html, nxt = "";
        if (t < G.lead * bt) html = `<div class="dnum">${G.lead - bi}</div><div class="dname">Maak je klaar…</div>`;
        else if (mi < G.moves.length) { const m = LB.moves[G.moves[mi]]; html = `<div class="demo-e">${m.e}</div><div class="dname">${esc(m.n)}</div><div class="dhint">${esc(m.t)}</div>`; nxt = G.moves.slice(mi + 1, mi + 4).map(id => `<span>${LB.moves[id].e}</span>`).join(""); }
        else html = `<div class="demo-e">🎉</div><div class="dname">Klaar! Even wachten…</div>`;
        const k2 = html + nxt; if (cur.dataset.k !== k2) { cur.dataset.k = k2; cur.innerHTML = html; if (nx) nx.innerHTML = nxt ? `<small>Straks:</small> ${nxt}` : ""; }
      }
      if (pu) { const ph = (t % bt) / bt; pu.style.transform = `scale(${1 + .5 * Math.max(0, 1 - ph * 3)})`; }
    } else {
      const slot = document.getElementById("kslot"), y = document.getElementById("kyt");
      if (y && slot) { const r = slot.getBoundingClientRect(); y.style.left = r.left + "px"; y.style.top = r.top + "px"; y.style.width = r.width + "px"; y.style.height = r.height + "px"; }
      const kin = document.querySelector("#kLyr .kin");
      if (kin) { const box = kin.parentElement.clientHeight, pr = Math.min(1, t / G.dur), h = kin.scrollHeight; kin.style.transform = `translateY(${box * .55 - pr * (h + box * .35)}px)`; }
    }
    tvRaf = requestAnimationFrame(loop);
  };
  tvRaf = requestAnimationFrame(loop);
}

// --- Wie ben ik?
function setupGo() {
  const g = H.g; if (!g || g.st !== "setup" || !(g.type === "me" || g.type === "pic")) return;
  if (g.type === "me") {
    const ps = shuffle(activePl().map(p => p.id));
    if (ps.length < 2) { toast("Je hebt minstens 2 spelers met een telefoon nodig"); return; }
    g._order = ps; g.n = Math.min(ROUNDS.me, ps.length);
    const builtin = pick("chars", LB.chars.map(n => ({ n })), g.n);
    g._items = [...shuffle(CH.slice()), ...builtin].slice(0, g.n);
    g.i = 0; meRound();
  } else picStart();
  change();
}
function meRound() {
  const g = H.g; roundReset(); const c = g._items[g.i];
  g.guesser = g._order[g.i % g._order.length]; g._c = c; g.st = "q"; g.answer = null; g.aimg = null;
  g._sec = { "*": { c: c.n, img: okImg(c.img) } }; timed(90000);
}
// --- Geheugenrace
function memRound() {
  const g = H.g; roundReset(); g.len = 3 + g.i;
  g.seq = [...Array(g.len)].map(() => Math.floor(Math.random() * 4));
  g.st = "show"; g.showUntil = now() + 1000 + g.len * 750 + 500; g.end = null; g.ok = null;
}
function memGo() { const g = H.g; g.st = "q"; g._t0 = now(); timed(10000 + g.len * 2500); g.showUntil = 0; change(); }
let memKey = "";
function memAnimate() {
  const g = H.g, key = g.gid + "|" + g.i; if (memKey === key) return; memKey = key;
  g.seq.forEach((p, i) => {
    setTimeout(() => { const el = document.querySelector(`.mpad[data-p="${p}"]`); if (el) el.classList.add("lit"); tone(MEMF[p], 0, .4, "triangle", .25); }, 1000 + i * 750);
    setTimeout(() => { const el = document.querySelector(`.mpad[data-p="${p}"]`); if (el) el.classList.remove("lit"); }, 1000 + i * 750 + 450);
  });
}
// --- Verhaaltjes
const STORY_T = 70000;
function storyStart() {
  const g = H.g; const ps = shuffle(activePl().map(p => p.id));
  g._order = ps; g.n = Math.min(10, Math.max(6, ps.length)); g.i = 0; g._parts = [];
  g.opener = pick("story", LB.story, 1)[0]; g.writer = ps[0]; g.prev = g.opener; g.st = "w"; roundReset(); timed(STORY_T);
}
function storyAdvance(text) {
  const g = H.g; text = String(text || "").trim().slice(0, 160) || "…";
  g._parts.push({ by: g.writer, t: text }); g.i++;
  if (g.i >= g.n) return storyVote();
  const ids = g._order.filter(id => online(P(id) || {})); const list = ids.length ? ids : g._order;
  g.writer = list[g.i % list.length]; g.prev = text; g.done = []; H.fb = {}; timed(STORY_T);
}
function storyVote() {
  const g = H.g; g.story = g._parts.map(p => p.t); g.st = "v"; g.done = []; g._vote = {}; g.prev = null; g.writer = null;
  g._sec = {}; g._parts.forEach((p, i) => { (g._sec[p.by] = g._sec[p.by] || { mine: [] }).mine.push(i); });
  timed(45000);
}
// --- Zinnen aanvullen
const fillDeck = (mode) => { const a = LB.fill[mode].a.slice(); if (H && H.kind) { const f = a.filter(x => !LB.volw.includes(x)); if (f.length) return f; } return a; };
const drawCards = (n) => { const g = H.g, out = []; while (out.length < n) { if (!g._deck.length) g._deck = shuffle(fillDeck(g.mode)); out.push(g._deck.pop()); } return out; };
function fillStart(mode) {
  const g = H.g; if (!LB.fill[mode]) return;
  if (mode === "adult" && H.kind) { toast("Kinderfilter staat aan: de pittige stand is even uit"); mode = "fam"; }
  const C = LB.fill[mode];
  g.mode = mode; g._prompts = pick("fp-" + mode, C.p, ROUNDS.fill); g.n = g._prompts.length; g.i = 0; g._deck = shuffle(fillDeck(mode)); g._hands = {};
  fillRound(); change();
}
function fillRound() {
  const g = H.g; roundReset(); g.q = g._prompts[g.i]; g.st = "w"; g._sub = {}; g.subs = null; g.res = null;
  activePl().forEach(p => { if (!g._hands[p.id]) g._hands[p.id] = drawCards(7); });
  g._sec = Object.fromEntries(Object.entries(g._hands).map(([id, h]) => [id, { hand: h }])); timed(45000);
}
function fillVote() {
  const g = H.g; const subs = Object.entries(g._sub).map(([id, t]) => ({ id, t }));
  if (subs.length < 2) { g._subs = subs; return fillResolve(); }
  g._subs = shuffle(subs); g.subs = g._subs.map(s => s.t); g.st = "v"; g.done = []; g._vote = {};
  g._sec = Object.fromEntries(g._subs.map((s, i) => [s.id, { own: i }])); timed(35000);
}
function fillResolve() {
  const g = H.g; const cnt = g._subs.map(() => 0); Object.values(g._vote || {}).forEach(i => { if (cnt[i] != null) cnt[i]++; });
  const max = Math.max(0, ...cnt);
  g.res = g._subs.map((s, i) => { addPts(s.id, 300 * cnt[i] + (cnt[i] === max && max > 0 ? 500 : 0)); return { t: s.t, by: nm(s.id), votes: cnt[i], win: cnt[i] === max && max > 0 }; }).sort((a, b) => b.votes - a.votes);
  g._sec = {}; g.st = "rev"; g.subs = null;
}
// --- Raad de foto of het geluid
function picStart() {
  const g = H.g; const items = [];
  shuffle(CH.filter(c => okImg(c.img))).slice(0, 3).forEach(c => items.push({ k: "photo", n: c.n, img: okImg(c.img) }));
  shuffle(Object.keys(SND)).slice(0, 3).forEach(id => items.push({ k: "snd", n: SNDN[id], id }));
  pick("emoji", LB.emoji, 8).forEach(e => { if (items.length < ROUNDS.pic) items.push({ k: "emo", n: e[1], e: e[0] }); });
  g._items = shuffle(items).slice(0, ROUNDS.pic); g.n = g._items.length; g.i = 0; picQ();
}
function picQ() {
  const g = H.g; roundReset(); const it = g._items[g.i]; g.st = "q"; g._t0 = now();
  let pool;
  if (it.k === "snd") pool = Object.values(SNDN); else if (it.k === "photo") pool = [...CH.map(c => c.n), ...LB.emoji.map(e => e[1])]; else pool = LB.emoji.map(e => e[1]);
  const opts = shuffle([it.n, ...shuffle([...new Set(pool)].filter(x => x !== it.n)).slice(0, 3)]);
  g.opts = opts; g._ok = opts.indexOf(it.n); g.ok = null;
  g.kind = it.k; g.q = it.k === "snd" ? "Welk geluid hoor je?" : it.k === "photo" ? "Wie of wat staat op de foto?" : "Wat is dit?";
  g.vis = it.k === "emo" ? it.e : it.k === "photo" ? it.img : it.id; timed(it.k === "snd" ? 25000 : 30000);
}
let picKey = "";
function picAfter() {
  const g = H.g; if (!g || g.type !== "pic") return;
  const el = document.querySelector(".pic");
  if (el && g.st === "q" && g.end) {
    const left = Math.max(0, g.end - now()), start = 32 * left / (g.dur || 1);
    el.style.filter = `blur(${start}px)`; el.getBoundingClientRect();
    el.style.transition = `filter ${left}ms linear`; el.style.filter = "blur(0px)";
  }
  const key = g.gid + "|" + g.i;
  if (g.kind === "snd" && g.st === "q" && picKey !== key) { picKey = key; setTimeout(() => SND[g.vis] && SND[g.vis](), 400); }
}
function picVisual(g) {
  if (g.kind === "snd") return `<div class="picemo" style="font-size:min(22vh,160px)">🔊</div>${g.st === "q" ? `<div class="ctrl"><button id="picPlay" class="ghost">Speel nog een keer</button></div>` : ""}`;
  if (g.kind === "photo") return `<img class="pic" src="${esc(okImg(g.vis))}" alt="">`;
  return `<div class="pic picemo">${esc(g.vis)}</div>`;
}

// --- Ondertitel de foto
function capStart() {
  const g = H.g;
  const sc = pick("scenes", LB.scenes, 4).map(e => ({ k: "e", e }));
  const ph = shuffle(CH.filter(c => okImg(c.img))).slice(0, 2).map(c => ({ k: "p", img: okImg(c.img) }));
  g._items = shuffle([...sc, ...ph]).slice(0, 5); g.n = g._items.length; g.i = 0; capRound();
}
function capRound() {
  const g = H.g; roundReset(); const it = g._items[g.i];
  g.st = "w"; g._sub = {}; g.subs = null; g.res = null; g.kind = it.k; g.vis = it.k === "e" ? it.e : it.img; timed(50000);
}
// --- Fotoronde
function fotoStart() { const g = H.g; g._prompts = pick("fotop", LB.fotoP, 3); g.n = g._prompts.length; g.i = 0; fotoRound(); }
function fotoRound() { const g = H.g; roundReset(); g.q = g._prompts[g.i]; g.st = "w"; g._sub = {}; g.subs = null; g.res = null; timed(75000); }
function fotoVote() {
  const g = H.g; const subs = Object.entries(g._sub).map(([id, img]) => ({ id, img }));
  if (subs.length < 2) { g._subs = subs; return fotoResolve(); }
  g._subs = shuffle(subs); g.subs = g._subs.map(s => s.img); g.st = "v"; g.done = []; g._vote = {};
  g._sec = Object.fromEntries(g._subs.map((s, i) => [s.id, { own: i }])); timed(35000);
}
function fotoResolve() {
  const g = H.g; const cnt = g._subs.map(() => 0); Object.values(g._vote || {}).forEach(i => { if (cnt[i] != null) cnt[i]++; });
  const max = Math.max(0, ...cnt);
  g.res = g._subs.map((s, i) => { addPts(s.id, 300 * cnt[i] + (cnt[i] === max && max > 0 ? 500 : 0)); return { img: s.img, by: nm(s.id), votes: cnt[i], win: cnt[i] === max && max > 0 }; }).sort((a, b) => b.votes - a.votes);
  g._sec = {}; g.st = "rev"; g.subs = null;
}
// --- Pinokkio
function pinStart() {
  const g = H.g; const ps = shuffle(activePl().map(p => p.id));
  g._order = ps; g.n = Math.min(6, ps.length); g.i = 0; g._items = pick("pin", LB.pin, g.n); pinRound();
}
function pinRound() {
  const g = H.g; roundReset(); g.teller = g._order[g.i % g._order.length]; g.q = g._items[g.i];
  g.st = "c"; g._lie = null; g.truth = null; timed(25000);
}
// --- Verboden woord
function tabooStart() {
  const g = H.g; const ps = shuffle(activePl().map(p => p.id));
  g._order = ps; g.n = Math.min(6, ps.length); g.i = 0; tabooRound();
}
function tabooRound() {
  const g = H.g; roundReset(); g.describer = g._order[g.i % g._order.length]; g._card = pick("taboo", LB.taboo, 1)[0];
  g.skips = 0; g.answer = null; g.st = "q"; g._sec = { [g.describer]: { w: g._card[0], f: g._card[1] } }; timed(60000);
}
// --- Roddelronde
function gossipStart() {
  const g = H.g; g.prompt = pick("gp", LB.gossipP, 1)[0]; g._facts = {}; g.st = "w"; g.n = 0; roundReset(); timed(70000);
}
function gossipQ() {
  const g = H.g; roundReset(); g.fact = g._list[g.i][1]; g._author = g._list[g.i][0]; g.authName = null; g._sec = { [g._author]: { mine: 1 } }; g.st = "q"; timed(30000);
}
// --- Drankspellen
function addDrink(id) { const g = H.g; if (!P(id)) return; g.pts[id] = (g.pts[id] || 0) + 1; g.gain[id] = (g.gain[id] || 0) + 1; }
function nevQ() { const g = H.g; roundReset(); g.q = g._items[g.i]; g.st = "q"; g.drinkers = null; timed(25000); }
function majQ() { const g = H.g; roundReset(); const it = g._items[g.i]; g.q = "Wat kies je?"; g.opts = it; g.st = "q"; g.cnt = null; g.drinkers = null; timed(25000); }
function wmdQ() { const g = H.g; roundReset(); g.q = g._items[g.i]; g.st = "q"; g.counts = null; g.drinkers = null; timed(25000); }
function kingsStart() {
  const g = H.g, deck = [];
  ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"].forEach(r => ["♠", "♥", "♦", "♣"].forEach(s => deck.push({ r, s })));
  g._deck = shuffle(deck); g.order = shuffle(activePl().map(p => p.id)); g.turn = 0; g.left = 52; g.card = null; g.rule = null; g.last = null; g.st = "r";
}
function kingsDraw() {
  const g = H.g; if (!g._deck.length) { g.st = "over"; return change(); }
  const c = g._deck.pop(); g.card = c; g.rule = LB.kings[c.r]; g.last = nm(g.order[g.turn]); g.left = g._deck.length;
  g.turn = (g.turn + 1) % g.order.length; if (!g._deck.length) g.st = "over"; change();
}
function catsStart() { const g = H.g; g.order = shuffle(activePl().map(p => p.id)); g.n = 6; g.i = 0; catsRound(); }
function catsRound() {
  const g = H.g; roundReset(); g.cat = pick("cats", LB.cats, 1)[0]; g.start = g.i % g.order.length; g.cnt = 0; g.cur = g.order[g.start]; g.failed = null; g.st = "q"; timed(7000);
}
function todStart() {
  const g = H.g; g.order = shuffle(activePl().map(p => p.id)); g.n = Math.min(12, Math.max(4, g.order.length * 2)); g._items = pick("tod", LB.tod, g.n); g.i = 0; todRound();
}
function todRound() { const g = H.g; roundReset(); g.cur = g.order[g.i % g.order.length]; g.q = g._items[g.i]; g.choice = null; g.st = "q"; timed(40000); }

// --- tekenbord op tv
function clearBoard() { if (!tvCanvas) return; const c = tvCanvas.getContext("2d"); c.fillStyle = "#fff"; c.fillRect(0, 0, tvCanvas.width, tvCanvas.height); }
function strokeSeg(s, from) {
  if (!tvCanvas) return;
  const c = tvCanvas.getContext("2d"), W = tvCanvas.width, Hh = tvCanvas.height;
  c.strokeStyle = s.c; c.lineWidth = s.w * W / 800; c.lineCap = c.lineJoin = "round";
  c.beginPath();
  const p = s.p;
  let i = Math.max(0, from - 2);
  c.moveTo(p[i] * W, p[i + 1] * Hh);
  if (p.length <= 2) c.lineTo(p[0] * W + .1, p[1] * Hh);
  for (i += 2; i < p.length; i += 2) c.lineTo(p[i] * W, p[i + 1] * Hh);
  c.stroke();
}
function redrawBoard() { clearBoard(); const g = H.g; if (g && g._ink) Object.values(g._ink).forEach(s => strokeSeg(s, 0)); }
function onInk(p, m) {
  const g = H.g; if (!g || g.type !== "draw" || g.st !== "d" || p.id !== g.drawer) return;
  const s = m.s; if (!s || !Array.isArray(s.p)) return;
  let st = g._ink[s.id];
  if (!st) st = g._ink[s.id] = { c: /^#[0-9a-f]{6}$/i.test(s.c) ? s.c : "#000000", w: Math.min(40, +s.w || 6), p: [] };
  const from = st.p.length;
  st.p.push(...s.p.map(Number).filter(isFinite));
  strokeSeg(st, from);
}

// --- Cadeaudobbel
function diceAct(p, k, v) {
  const g = H.g;
  if (k === "roll" && (g.st === "r1" || g.st === "r2")) {
    const cur = g.order[g.turn];
    if (p.id !== cur && p.id !== H.vip) return;
    roll();
  }
  if (k === "next" && p.id === H.vip) next();
}
function diceSetup(start) {
  const g = H.g;
  g.order = H.pl.filter(x => x.phone === false || online(x)).map(x => x.id);
  if (!g.order.length) { toast("Voeg eerst spelers toe"); return; }
  if (start === 1) { g.st = "r1"; g.turn = 0; g.dir = 1; g.face = null; g.last = null; }
  change();
}
function roll() {
  const g = H.g; const list = g.st === "r1" ? H.dice.r1 : H.dice.r2;
  const f = 1 + Math.floor(Math.random() * 6);
  const who = g.order[g.turn];
  g.face = f; g.act = list[f - 1]; g.last = nm(who); g.rolls = (g.rolls || 0) + 1;
  if (/richting/i.test(g.act)) g.dir *= -1;
  g.turn = (g.turn + g.dir + g.order.length) % g.order.length;
  change();
  const d = $(".die"); if (d) { d.classList.remove("roll"); void d.offsetWidth; d.classList.add("roll"); }
}

// ---------- Sfeerscherm: haardvuur + radio/Spotify ----------
// Vuur-shader (GLSL): brede haard met meerdere vlamtongen, gloeiende houtblokken en kolen, vonken en vignet
const FIRE_FS = `precision highp float;
uniform vec2 uRes;
uniform float uT;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p){
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 4; i++) { v += a * noise(p); p = p * 2.03 + vec2(1.7, 9.2); a *= 0.5; }
  return v;
}
float sdCap(vec2 p, vec2 a, vec2 b, float r){
  vec2 pa = p - a, ba = b - a;
  float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
  return length(pa - ba * h) - r;
}
vec3 fireRamp(float t){
  vec3 c = mix(vec3(0.0), vec3(0.55, 0.05, 0.0), smoothstep(0.0, 0.3, t));
  c = mix(c, vec3(1.0, 0.42, 0.06), smoothstep(0.3, 0.6, t));
  c = mix(c, vec3(1.0, 0.85, 0.35), smoothstep(0.6, 0.85, t));
  c = mix(c, vec3(1.0, 0.97, 0.85), smoothstep(0.85, 1.0, t));
  return c;
}
void main(){
  vec2 uv = gl_FragCoord.xy / uRes;
  float asp = uRes.x / uRes.y;
  vec2 p = vec2(uv.x * asp, uv.y);
  float by = 0.2;
  float bx = 0.5 * asp;
  // achtermuur en ruimte
  vec3 col = mix(vec3(0.05, 0.025, 0.02), vec3(0.14, 0.07, 0.04), uv.y);
  vec2 q = p - vec2(bx, by);
  float flick = 0.92 + 0.08 * sin(uT * 11.0) + 0.04 * (noise(vec2(uT * 3.0, 0.0)) - 0.5);
  // warm licht over de hele wand, flikkerend
  float wallGlow = exp(-pow(q.x / 0.55, 2.0)) * exp(-max(q.y, 0.0) * 1.6);
  col += vec3(1.0, 0.45, 0.15) * wallGlow * 0.45 * flick;
  // brede vlammen met meerdere tongen
  float h = max(q.y, 0.0);
  float disp = (fbm(vec2(q.x * 3.0, q.y * 2.0 - uT * 1.6)) - 0.5) * 0.22 * (0.3 + h);
  float w = 0.14 + 0.22 * h;
  float xw = (q.x + disp) / w;
  float core = exp(-xw * xw);
  float tongue = fbm(vec2(q.x * 7.0 + sin(uT) * 0.3, q.y * 4.0 - uT * 3.0));
  float heat = core * clamp(tongue * 2.2 - h * 1.25 + 0.1, 0.0, 1.0) * smoothstep(-0.03, 0.02, q.y);
  col += fireRamp(heat) * heat * 1.25;
  col += vec3(1.0, 0.35, 0.1) * core * exp(-h * 2.0) * 0.12;
  // gloeiende kolen op de bodem
  float coal = noise(vec2(p.x * 40.0, 0.0) + uT * 0.5);
  float glow = exp(-pow(q.x / 0.32, 2.0)) * exp(-abs(q.y + 0.01) * 14.0);
  col += vec3(1.0, 0.4, 0.08) * glow * (0.35 + 0.5 * step(0.55, coal)) * 0.9;
  // drie houtblokken
  float d1 = sdCap(p, vec2(bx - 0.22, by + 0.005), vec2(bx + 0.2, by), 0.04);
  float d2 = sdCap(p, vec2(bx - 0.14, by + 0.06), vec2(bx + 0.18, by + 0.07), 0.036);
  float d3 = sdCap(p, vec2(bx - 0.04, by + 0.1), vec2(bx + 0.08, by + 0.11), 0.032);
  float dl = min(min(d1, d2), d3);
  float logMask = smoothstep(0.0015, -0.0015, dl);
  vec3 logCol = mix(vec3(0.32, 0.17, 0.08), vec3(0.1, 0.05, 0.025), smoothstep(-0.03, 0.02, dl));
  col += vec3(1.0, 0.5, 0.15) * exp(-max(dl, 0.0) * 70.0) * (0.7 + 0.3 * sin(uT * 6.0 + p.x * 40.0)) * 0.9;
  col = mix(col, logCol, logMask);
  // vloer met as
  float floorMask = smoothstep(0.003, -0.003, p.y - (by - 0.05));
  col = mix(col, vec3(0.06, 0.03, 0.02), floorMask);
  // vonken die omhoog stijgen
  vec2 sp = vec2(p.x * 60.0, (p.y - uT * 0.25) * 60.0);
  vec2 sf = fract(sp) - 0.5;
  float spark = step(0.996, hash(floor(sp))) * smoothstep(0.25, 0.0, length(sf));
  col += vec3(1.0, 0.7, 0.3) * spark * smoothstep(by, by + 0.02, p.y) * 0.9;
  // vignet
  col *= 1.0 - 0.3 * pow(length(uv - 0.5) * 1.25, 2.0);
  gl_FragColor = vec4(col, 1.0);
}`;
const RADIO = [
  ["NPO Radio 2", "https://icecast.omroep.nl/radio2-bb-mp3"],
  ["NPO 3FM", "https://icecast.omroep.nl/3fm-bb-mp3"],
  ["NPO Radio 1", "https://icecast.omroep.nl/radio1-bb-mp3"],
  ["NPO Radio 5", "https://icecast.omroep.nl/radio5-bb-mp3"],
  ["Qmusic", "https://stream.qmusic.nl/qmusic/mp3"],
  ["Radio 538", "https://playerservices.streamtheworld.com/api/livestream-redirect/RADIO538.mp3"],
  ["Sky Radio", "https://playerservices.streamtheworld.com/api/livestream-redirect/SKYRADIO.mp3"]
];
const musicOn = () => Sfeer.playing();
const Sfeer = (() => {
  const lay = document.createElement("div"); lay.id = "sfeer"; lay.hidden = true;
  lay.innerHTML = `<canvas id="fire"></canvas>
    <div class="sf-top"><div><div class="sf-clock" id="sfClock"></div><div class="sf-code" id="sfCode"></div></div>
      <button id="sfClose" class="ghost">Naar de spellen</button></div>
    <div class="sf-panel"><button id="sfToggle" class="ghost">Muziek ▾</button>
      <div id="sfBody" hidden>
        <div class="sf-radio">${RADIO.map((r, i) => `<button class="ghost" data-radio="${i}">${r[0]}</button>`).join("")}<button class="ghost" data-radio="-1">Stil</button></div>
        <form id="sfSpot" class="sf-spot"><input id="sfUrl" placeholder="Plak een Spotify-link (playlist, album of nummer)"><button>Afspelen</button></form>
        <p class="small" style="margin:0">Spotify speelt volledige nummers als je in deze browser bent ingelogd bij Spotify, anders alleen fragmenten.</p>
        <div id="sfEmbed"></div>
      </div></div>
    <div id="sfJamQR" class="sf-jam" hidden></div>`;
  document.body.appendChild(lay);
  const audio = new Audio(); audio.preload = "none";
  let raf = 0, open = false, radio = -1, spot = load("lb_spot") || "";
  const cv = lay.querySelector("#fire"), cx = cv.getContext("2d");
  const wcv = document.createElement("canvas"); wcv.className = "fire-gl"; lay.insertBefore(wcv, lay.firstChild);
  let gl = null, glP = null, glU = null, gMax = 1, gScale = 0, fAcc = 0, fN = 0, lastT = 0;
  const useGL = glInit();
  if (useGL) cv.hidden = true; else wcv.remove();
  let W = 0, Hh = 0, FW = 0, FH = 0, fbx = null, fbc = null, fimg = null, fbuf = null, sparks = [];
  // Kleurenpalet voor de vlammen: 0 is transparant, hogere waarde is heter (rood, oranje, geel, wit)
  const PAL = (() => {
    const st = [[0, 0, 0, 0], [0.18, 60, 6, 0], [0.38, 190, 35, 0], [0.6, 255, 115, 20], [0.8, 255, 215, 95], [1, 255, 250, 230]];
    const p = new Uint8ClampedArray(256 * 4);
    for (let i = 0; i < 256; i++) {
      const t = i / 255; let k = 0; while (k < st.length - 2 && t > st[k + 1][0]) k++;
      const a = st[k], b = st[k + 1], f = (t - a[0]) / ((b[0] - a[0]) || 1);
      p[i * 4] = a[1] + (b[1] - a[1]) * f; p[i * 4 + 1] = a[2] + (b[2] - a[2]) * f; p[i * 4 + 2] = a[3] + (b[3] - a[3]) * f;
      p[i * 4 + 3] = Math.min(255, t * 300);
    }
    return p;
  })();
  function size() {
    if (useGL) { setGLSize(); return; }
    const dpr = Math.min(devicePixelRatio || 1, 2), k0 = Math.min(1, 1920 / (innerWidth * dpr));
    W = cv.width = Math.ceil(innerWidth * dpr * k0); Hh = cv.height = Math.ceil(innerHeight * dpr * k0);
    FW = Math.min(240, Math.max(120, Math.round(W / 4))); FH = Math.min(120, Math.max(60, Math.round(Hh * 0.6 / 4)));
    fbx = document.createElement("canvas"); fbx.width = FW; fbx.height = FH;
    fbc = fbx.getContext("2d"); fimg = fbc.createImageData(FW, FH); fbuf = new Uint8Array(FW * FH);
  }
  // GPU-vuur: een shader rekent per pixel, dus veel vloeiender en scherper dan CPU-tekenen.
  function setGLSize() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    gMax = Math.min(1, 3840 / (innerWidth * dpr), 2160 / (innerHeight * dpr));
    if (!gScale || gScale > gMax) gScale = gMax;
    W = Math.max(1, Math.round(innerWidth * dpr * gScale)); Hh = Math.max(1, Math.round(innerHeight * dpr * gScale));
    if (wcv.width !== W || wcv.height !== Hh) { wcv.width = W; wcv.height = Hh; }
  }
  function glInit() {
    try { gl = wcv.getContext("webgl", { antialias: false, alpha: false }); } catch (e) { gl = null; }
    if (!gl) return false;
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null; };
    const vs = sh(gl.VERTEX_SHADER, "attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }");
    const fs = sh(gl.FRAGMENT_SHADER, FIRE_FS);
    if (!vs || !fs) return false;
    glP = gl.createProgram(); gl.attachShader(glP, vs); gl.attachShader(glP, fs); gl.linkProgram(glP);
    if (!gl.getProgramParameter(glP, gl.LINK_STATUS)) return false;
    gl.useProgram(glP);
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(glP, "p"); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    glU = { res: gl.getUniformLocation(glP, "uRes"), t: gl.getUniformLocation(glP, "uT") };
    return true;
  }
  // Past de resolutie aan op de gemeten framerate: liever iets lager en vloeiend dan haperend
  function glFrame(t) {
    if (lastT && t - lastT < 200) { fAcc += t - lastT; fN++; }
    lastT = t;
    if (fN >= 40) {
      const avg = fAcc / fN; fAcc = 0; fN = 0;
      if (avg > 24 && gScale > 0.6) gScale *= 0.92; else if (avg < 16 && gScale < gMax) gScale = Math.min(gMax, gScale * 1.05);
      setGLSize();
    }
    gl.viewport(0, 0, wcv.width, wcv.height);
    gl.uniform2f(glU.res, wcv.width, wcv.height); gl.uniform1f(glU.t, t / 1000);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (!glFrame.s || t - glFrame.s > 1000) { glFrame.s = t; const c = lay.querySelector("#sfClock"); if (c) c.textContent = new Date().toLocaleTimeString("nl-NL", { hour: "2-digit", minute: "2-digit" }); }
    raf = requestAnimationFrame(glFrame);
  }
  // Een vlam-stap: hitte komt van onderen (rond de houtblokken), stijgt op en koelt af
  function fireStep(t) {
    const w = FW, h = FH, b = fbuf, cx0 = w * 0.5, sig = w * 0.1;
    for (let x = 0; x < w; x++) {
      const d = (x - cx0) / sig, base = 255 * Math.exp(-d * d);
      b[(h - 1) * w + x] = Math.min(255, base * (1 + Math.random() * 0.2));
      b[(h - 2) * w + x] = Math.min(255, base * (1 + Math.random() * 0.2));
    }
    const wind = Math.sin(t / 900) * 0.8;
    for (let y = 0; y < h - 2; y++) {
      const cool = 0.3 + 0.7 * (1 - y / h), r1 = (y + 1) * w, r2 = (y + 2) * w;
      for (let x = 0; x < w; x++) {
        const sx = Math.min(w - 1, Math.max(0, Math.round(x + wind * (1 - y / h) + (Math.random() - 0.5) * 1.4)));
        const l = Math.max(0, sx - 1), rr = Math.min(w - 1, sx + 1);
        const v = (b[r1 + sx] + b[r1 + l] + b[r1 + rr] + b[r2 + sx]) / 4 - (0.5 + Math.random() * 1.5) * cool;
        b[y * w + x] = v > 0 ? v : 0;
      }
    }
    const d = fimg.data;
    for (let i = 0; i < w * h; i++) { const k = b[i] * 4, o = i * 4; d[o] = PAL[k]; d[o + 1] = PAL[k + 1]; d[o + 2] = PAL[k + 2]; d[o + 3] = PAL[k + 3]; }
    fbc.putImageData(fimg, 0, 0);
  }
  function drawLog(x, y, len, th, rot, fl) {
    cx.save(); cx.translate(x, y); cx.rotate(rot);
    const g = cx.createLinearGradient(0, -th / 2, 0, th / 2);
    g.addColorStop(0, "#7a4424"); g.addColorStop(0.45, "#43230f"); g.addColorStop(1, "#1d0d06");
    cx.fillStyle = g; cx.fillRect(-len / 2, -th / 2, len, th);
    cx.strokeStyle = `rgba(255,120,35,${0.55 * fl})`; cx.lineWidth = Math.max(1.5, th * 0.12);
    cx.beginPath(); cx.moveTo(-len / 2 + th * 0.3, th / 2 - 1); cx.lineTo(len / 2 - th * 0.3, th / 2 - 1); cx.stroke();
    cx.restore();
  }
  function frame(t) {
    const bx = W * 0.5, by = Hh * 0.82;
    cx.globalCompositeOperation = "source-over";
    const room = cx.createLinearGradient(0, 0, 0, Hh); room.addColorStop(0, "#0b0508"); room.addColorStop(1, "#1a0c07");
    cx.fillStyle = room; cx.fillRect(0, 0, W, Hh);
    const fl = 0.88 + 0.12 * Math.sin(t / 150) + (Math.random() - 0.5) * 0.06;
    const gl = cx.createRadialGradient(bx, by, 4, bx, by, W * 0.6);
    gl.addColorStop(0, `rgba(255,125,45,${0.38 * fl})`); gl.addColorStop(0.5, `rgba(200,70,20,${0.12 * fl})`); gl.addColorStop(1, "rgba(120,30,0,0)");
    cx.fillStyle = gl; cx.fillRect(0, 0, W, Hh);
    fireStep(t);
    cx.imageSmoothingEnabled = true;
    cx.drawImage(fbx, 0, by - Hh * 0.75, W, Hh * 0.75);
    cx.globalCompositeOperation = "lighter";
    if (Math.random() < 0.35) sparks.push({ x: bx + (Math.random() - 0.5) * W * 0.14, y: by - Hh * 0.08, vx: (Math.random() - 0.5) * 0.9, vy: -(1.2 + Math.random() * 2.4), l: 1 });
    sparks = sparks.filter(p => p.l > 0);
    for (const p of sparks) {
      p.x += p.vx + Math.sin((p.y + t / 8) / 9) * 0.25; p.y += p.vy; p.vy *= 0.995; p.l -= 0.012;
      const a = p.l; cx.fillStyle = `rgba(255,${170 + 70 * a | 0},80,${a})`; cx.beginPath(); cx.arc(p.x, p.y, (1.2 * a + 0.4) * W / 640, 0, 7); cx.fill();
    }
    cx.globalCompositeOperation = "source-over";
    const eg = cx.createRadialGradient(bx, by, 2, bx, by, W * 0.16);
    eg.addColorStop(0, `rgba(255,140,40,${0.7 * fl})`); eg.addColorStop(1, "rgba(255,60,0,0)");
    cx.fillStyle = eg; cx.fillRect(bx - W * 0.2, by - W * 0.2, W * 0.4, W * 0.4);
    drawLog(bx - W * 0.03, by - W * 0.008, W * 0.36, W * 0.05, -0.1, fl);
    drawLog(bx + W * 0.04, by - W * 0.03, W * 0.32, W * 0.05, 0.12, fl);
    cx.fillStyle = "#120706"; cx.fillRect(0, by + W * 0.015, W, Hh);
    const c = lay.querySelector("#sfClock"); if (c) c.textContent = new Date().toLocaleTimeString("nl-NL", { hour: "2-digit", minute: "2-digit" });
    raf = requestAnimationFrame(frame);
  }
  function setEmbed() {
    const m = spot.match(/open\.spotify\.com\/(?:intl-[a-z]+\/)?(playlist|album|track|artist|episode|show)\/([A-Za-z0-9]+)/);
    lay.querySelector("#sfEmbed").innerHTML = m ? `<iframe src="https://open.spotify.com/embed/${m[1]}/${m[2]}?theme=0" width="100%" height="152" style="border:0;border-radius:12px" allow="autoplay; clipboard-write; encrypted-media; fullscreen" loading="lazy"></iframe>` : "";
  }
  lay.addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.id === "sfClose") return api.close();
    if (b.id === "sfToggle") { const bd = lay.querySelector("#sfBody"); bd.hidden = !bd.hidden; return; }
    if (b.dataset.radio != null) {
      radio = +b.dataset.radio;
      lay.querySelectorAll("[data-radio]").forEach(x => x.classList.toggle("on", x === b));
      if (radio < 0) { audio.pause(); return; }
      audio.src = RADIO[radio][1]; audio.play().catch(() => toast("Deze zender start niet. Probeer een andere."));
      spot = ""; setEmbed();
    }
  });
  lay.querySelector("#sfSpot").onsubmit = e => { e.preventDefault(); spot = lay.querySelector("#sfUrl").value.trim(); save("lb_spot", spot); audio.pause(); setEmbed(); if (!lay.querySelector("iframe")) toast("Dat lijkt geen Spotify-link"); };
  lay.querySelector("#sfUrl").value = spot; setEmbed();
  // Spotify Jam: de host plakt de link, de tv toont een QR-code om mee te doen
  function setJam(url) {
    const box = lay.querySelector("#sfJamQR");
    if (!url || !/^https:\/\/(open\.spotify\.com|spotify\.link)\//.test(url) || !window.qrcode) { box.hidden = true; box.innerHTML = ""; return false; }
    const q = qrcode(0, "M"); q.addData(url); q.make();
    box.innerHTML = `<div>${q.createSvgTag({ cellSize: 6, margin: 0, scalable: true })}</div><div>Scan om mee te doen aan de Spotify Jam</div>`;
    const sv = box.querySelector("svg"); if (sv) { sv.removeAttribute("width"); sv.removeAttribute("height"); }
    box.hidden = false; return true;
  }
  const api = {
    setJam,
    open() { open = true; lay.hidden = false; size(); setJam(H && H.jam || ""); cancelAnimationFrame(raf); raf = requestAnimationFrame(useGL ? glFrame : frame); lay.querySelector("#sfCode").textContent = H ? "Zin in een spel? Code " + H.code : ""; try { document.documentElement.requestFullscreen && document.documentElement.requestFullscreen().catch(() => {}); } catch (e) {} },
    close() { open = false; lay.hidden = true; cancelAnimationFrame(raf); if (H) renderTV(); },
    isOpen: () => open,
    stop() { audio.pause(); spot = ""; setEmbed(); },
    playing: () => !audio.paused || !!lay.querySelector("#sfEmbed iframe")
  };
  addEventListener("resize", () => open && size());
  return api;
})();

// ---------- TV render ----------
function dieHtml(f) {
  const on = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] }[f] || [];
  return `<div class="die">${[...Array(9)].map((_, i) => `<i class="${on.includes(i) ? "on" : ""}"></i>`).join("")}</div>`;
}
function chips(list, cls) {
  return `<div class="players">${list.map(p => `<span class="chip ${cls ? cls(p) : ""}" data-id="${esc(p.id)}">${av(p)}${esc(p.n)}${p.id === H.vip ? " ★" : ""}</span>`).join("")}</div>`;
}
function timerHtml() { return `<div class="timer"><i id="tbar" style="width:100%"></i></div><div class="tnum" id="tnum"></div>`; }
function scoreRows(map, gain, unit) {
  const list = H.pl.filter(p => p.phone !== false).map(p => ({ p, s: map ? (map[p.id] || 0) : p.s })).sort((a, b) => b.s - a.s);
  return `<div class="score">${list.map((x, i) => `<div class="row"><span class="pos">${i + 1}</span>${av(x.p)}<span>${esc(x.p.n)}</span><span>${fmt(x.s)}${unit ? " " + unit : ""}${gain && gain[x.p.id] ? ` <span class="gain">+${fmt(gain[x.p.id])}</span>` : ""}</span></div>`).join("")}</div>`;
}
function podium(map) {
  const list = H.pl.filter(p => p.phone !== false).map(p => ({ p, s: map[p.id] || 0 })).sort((a, b) => b.s - a.s).slice(0, 3);
  const order = [1, 0, 2].filter(i => list[i]);
  const hgt = [200, 150, 110], col = ["var(--le)", "var(--sk)", "var(--co)"];
  return `<div class="podium">${order.map(i => `<div class="pod">${av(list[i].p)}<span>${esc(list[i].p.n)}</span><span>${fmt(list[i].s)}</span><div class="blk" style="height:${hgt[i]}px;background:${col[i]}">${i + 1}</div></div>`).join("")}</div>`;
}

function boardHtml(list, prev, start = 1) {
  const max = Math.max(1, ...list.map(x => x.s));
  return `<div class="board2">${list.map((x, i) => { const pr = prev ? prev[x.p.id] : null, d = pr != null ? pr - (i + start - 1) : 0;
    return `<div class="brow" style="--i:${i}"><span class="rk">${i + start}</span>${av(x.p)}<span class="bn">${esc(x.p.n)}</span><div class="btrack"><i class="bfill" data-w="${Math.max(2, x.s / max * 100)}" style="background:${esc(x.p.c)}"></i></div><span class="bs">${fmt(x.s)}</span><span class="bd ${d > 0 ? "up" : d < 0 ? "dn" : ""}">${d > 0 ? "▲" + d : d < 0 ? "▼" + (-d) : "–"}</span></div>`; }).join("")}</div>`;
}
let tourFx = "";
function tourAfter() {
  document.querySelectorAll(".bfill").forEach(el => { el.style.width = "0"; requestAnimationFrame(() => requestAnimationFrame(() => { el.style.width = el.dataset.w + "%"; })); });
  if (H.t && H.t.final && !H.g && tourFx !== String(H.t.id)) {
    tourFx = String(H.t.id);
    [[0.5, 392], [0.9, 440]].forEach(([t, f]) => tone(f, t, .3, "triangle", .2));
    [[1.8, 392], [2.0, 494]].forEach(([t, f]) => tone(f, t, .35, "triangle", .2));
    [[3.2, 523], [3.4, 659], [3.6, 784], [3.9, 1047]].forEach(([t, f]) => { tone(f, t, .5, "triangle", .25); tone(f / 2, t, .5, "sawtooth", .08); });
    setTimeout(confetti, 3300);
  }
}
function confetti() {
  const cv = $("#conf"); if (!cv) return; cv.width = innerWidth / 2; cv.height = innerHeight / 2;
  const c = cv.getContext("2d"), cols = ["#ff5d73", "#ffe156", "#4ee6b5", "#5cc8ff", "#c79bff", "#ff9f43"];
  const ps = [...Array(160)].map(() => ({ x: cv.width / 2, y: cv.height * .55, vx: (Math.random() - .5) * 14, vy: -6 - Math.random() * 10, w: 4 + Math.random() * 5, c: cols[Math.floor(Math.random() * cols.length)], r: Math.random() * 6, vr: (Math.random() - .5) * .4 }));
  let f = 0;
  (function step() { if (!document.body.contains(cv) || f++ > 260) return; c.clearRect(0, 0, cv.width, cv.height); ps.forEach(p => { p.vy += .25; p.x += p.vx; p.y += p.vy; p.r += p.vr; c.save(); c.translate(p.x, p.y); c.rotate(p.r); c.fillStyle = p.c; c.fillRect(-p.w / 2, -p.w / 4, p.w, p.w / 2); c.restore(); }); requestAnimationFrame(step); })();
}
function renderTV() {
  if (!H) return;
  const g = H.g;
  sfxTv(H.g);
  const foc = document.activeElement && document.activeElement.id;
  let stage = "", foot = "";
  const nextBtn = (t = "Verder") => `<button id="bNext" class="co">${t} ▶</button>`;
  if (!g && H.t && H.t.final) {
    const r = tourRank(), top = r.slice(0, 3);
    const pc = (i, cls) => top[i] ? `<div class="pc ${cls}" style="--d:${cls === "p1" ? 3.2 : cls === "p2" ? 1.8 : 0.5}s"><div class="pcn">${av(top[i].p)}<b>${esc(top[i].p.n)}</b><span>${fmt(top[i].s)}</span></div><div class="pcb" style="background:${esc(top[i].p.c)}"><em>${i + 1}</em></div></div>` : "";
    stage = `<canvas id="conf"></canvas><h2 class="q ceremony">Toernooi afgelopen!</h2>${r[0] ? `<p class="mvp">Man van de avond: <b>${esc(r[0].p.n)}</b> 🏆</p>` : ""}<div class="pod3">${pc(1, "p2")}${pc(0, "p1")}${pc(2, "p3")}</div>${r.length > 3 ? boardHtml(r.slice(3), null, 4) : ""}`;
    foot = `<span style="flex:1"></span><button id="tDone" class="co">Terug naar de spellen ▶</button>`;
  } else if (!g && H.tsel) {
    stage = `<h2 class="q">Toernooi: kies de spellen</h2><p class="sub">Tik de spellen aan in de volgorde waarin je ze wilt spelen. De punten tellen op.</p>
      <div class="gl">${TOUR_OK().map(k => { const i = H.tlist.indexOf(k), x = GAMES[k], bad = x.min > phonePl().length; return `<button class="gc ${i >= 0 ? "picked" : ""}" data-tg="${k}" ${bad ? "disabled" : ""}><span class="ic">${i >= 0 ? i + 1 : icon(k)}</span><h3>${x.n}</h3><p>${bad ? `Minstens ${x.min} spelers nodig` : x.d}</p></button>`; }).join("")}</div>
      <div class="themes">${Object.entries(THEMES).map(([k, t]) => `<button class="ghost" data-theme="${k}" title="${esc(t.d)}">Thema: ${esc(t.n)}</button>`).join("")}</div>
      ${tordHtml()}<div class="ctrl"><button id="tRand" class="mi">Verras me (5 spellen)</button><button id="tStart" class="co" ${H.tlist.length ? "" : "disabled"}>Start toernooi (${H.tlist.length}) ▶</button><button id="tCancel" class="ghost">Annuleren</button></div>`;
  } else if (!g) {
    stage = `<div class="lobby">
      <div class="join">
        <div class="step">1. Scan met de camera van je telefoon</div>
        <div id="qr"></div>
        <div class="small">Lukt scannen niet? Ga naar <b>${esc(joinUrl().replace(/^https?:\/\//, "").replace(/\?.*/, ""))}</b> en typ de code:</div>
        <div class="bigcode">${esc(H.code)}</div>
        <h3 style="font-size:24px;margin-top:8px">Spelers (${phonePl().length})</h3>
        ${teamHtml()}
        ${H.pl.length ? chips(H.pl) + `<p class="small">Klik op een naam om die persoon spelleider (★) te maken.</p>` : `<p class="small">Nog niemand. Scan de QR-code om mee te doen!</p>`}
        <div class="setup" style="width:100%"><input id="meName" placeholder="Zelf meespelen op dit scherm? Naam" maxlength="16" value="${esc(meNameDraft)}"><button id="meGo" class="ghost">Speel zelf mee op dit scherm</button></div>
      </div>
      <div style="display:grid;gap:18px">
        <div><h2 style="font-size:34px">2. Kies een spel</h2><p class="small">Tik op een spel. De spelleider (★) kan ook op zijn telefoon kiezen en speelt gewoon mee.</p></div>
        ${uitdagingHtml()}${recHtml()}
        <div class="gtabs" role="tablist"><button class="${tvGroup === "alle" ? "sel" : ""}" data-gf="alle">Alles</button>${GROUPS.map(x => `<button class="${tvGroup === x.id ? "sel" : ""}" data-gf="${x.id}">${x.n}</button>`).join("")}</div>
        ${GROUPS.filter(x => (tvGroup === "alle" || tvGroup === x.id) && x.g.some(gOn)).map(x => `<div><h3 class="cath">${x.n} <span class="cnt">${x.g.filter(gOn).length}</span></h3>${x.warn ? `<p class="warn">${x.warn}</p>` : `<p class="small" style="margin:-6px 0 10px">${x.d}</p>`}${x.id === "drink" && H && !H.adult ? `<p><button class="ghost sm" data-adult="1">Bevestig: iedereen aan tafel is 18+</button></p>` : ""}
          <div class="gl">${x.g.filter(gOn).map(k => { const y = GAMES[k]; return `<button class="gc" data-g="${k}"><span class="ic">${icon(k)}</span><h3>${y.n}</h3><p>${y.d}</p></button>`; }).join("")}</div></div>`).join("")}
        ${H.pl.some(p => p.s) ? `<details><summary class="small" style="cursor:pointer">Totaalstand</summary>${scoreRows()}<p><button id="bReset" class="ghost">Scores op nul</button></p></details>` : ""}
      </div></div>`;
  } else if (g.type === "dice") {
    stage = renderDice(g);
  } else if (g.st === "intro") {
    stage = timerHtml() + `<h2 class="q">${esc(GAMES[g.type].n)}</h2><div class="intro">${esc(g.how)}</div>` + (DRINK.has(g.type) ? `<p class="sub" style="color:var(--co)">Alleen voor 18+. Drink met mate. Een slok is nooit verplicht en water mag altijd.</p>` : "");
    foot = `<span style="flex:1"></span>` + nextBtn("Begin nu");
  } else if (g.st === "end" && H.t) {
    const last = H.t.idx >= H.t.list.length - 1, nx = GAMES[H.t.list[H.t.idx + 1]];
    stage = `<p class="sub">Toernooi · spel ${H.t.idx + 1} van ${H.t.list.length}: ${esc(GAMES[g.type].n)}</p><h2 class="q">Tussenstand</h2>${boardHtml(tourRank(), H.t.prev)}`;
    foot = `<span style="flex:1"></span><button id="bNext" class="co">${last ? "Naar de uitslag" : "Volgend spel: " + esc(nx ? nx.n : "")} ▶</button>`;
  } else if (g.st === "end") {
    stage = DRINK.has(g.type) ? `<h2 class="q">${esc(GAMES[g.type].n)}: wie dronk het meest?</h2>${podium(g.pts)}${scoreRows(g.pts, null, "slokken")}` : `<h2 class="q">${esc(GAMES[g.type].n)}: eindstand</h2>${podium(g.pts)}${scoreRows(g.pts)}`;
    foot = `<button id="bNext" class="co">Terug naar de spellen ▶</button>`;
  } else if (g.type === "fill" && g.st === "pick") {
    stage = `<h2 class="q">Zinnen aanvullen: kies een stand</h2><p class="sub">Elke ronde een zin met een lege plek. Kies de grappigste kaart uit je hand, of schrijf zelf iets.</p>
      <div class="gl" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr))"><button class="gc" data-mode="fam"><h3>Gezellig</h3><p>Voor de hele familie, ook met kinderen.</p></button>
      <button class="gc" data-mode="adult"><h3>Pittig (18+)</h3><p>Platte humor en schuine grappen. Niets voor kleine kinderen.</p></button></div>`;
  } else if ((g.type === "me" || g.type === "pic") && g.st === "setup") {
    stage = `<h2 class="q">${esc(GAMES[g.type].n)}</h2><p class="sub">${g.type === "me" ? "Eén speler raadt wie hij of zij is, de rest ziet het personage op de telefoon en antwoordt alleen met ja of nee." : "Wazige plaatjes, familiefoto's en geluiden. Kies het goede antwoord op je telefoon."}</p>
      <div style="max-width:720px;margin:0 auto;width:100%">${editorHtml()}</div>
      <div class="ctrl"><button id="goSetup" class="co">Start ▶</button></div>`;
  } else if (g.type === "hits" && g.st === "pick") {
    stage = `<h2 class="q">Hitlijn: kies een categorie</h2><p class="sub">Je ziet titel en artiest. Raad het jaar waarin het nummer uitkwam.</p>
      <div class="gl">${g.cats.map(c => `<button class="gc" data-cat="${esc(c.id)}"><h3>${esc(c.name)}</h3><p>${c.k} nummers</p></button>`).join("")}</div>`;
  } else {
    const head = `<p class="sub">${esc(GAMES[g.type].n)} · ronde ${g.i + 1} van ${g.n}${g.cat ? " · " + esc(g.cat) : ""}</p>`;
    const answering = ["q", "w", "v", "d", "c", "tell"].includes(g.st);
    const doneChips = chips(activePl(), p => (g.done.includes(p.id) || (g.ok && Array.isArray(g.ok) && g.ok.includes(p.id))) ? "done" : "");
    if (g.type === "quiz" || g.type === "pic") {
      stage = head + `<h2 class="q">${esc(g.q)}</h2>${g.type === "pic" ? picVisual(g) : ""}
        <div class="opts">${g.opts.map((o, i) => `<div class="opt o${i} ${g.st === "rev" && i !== g.ok ? "dim" : ""}"><span class="sh">${SH[i]}</span>${esc(o)}${g.st === "rev" ? `<span class="who">${Object.entries(g.picks).filter(([, v]) => v === i).map(([id]) => esc(nm(id))).join(", ")}</span>` : ""}</div>`).join("")}</div>`;
      if (g.st === "rev") stage += bonHtml(g);
    } else if (g.type === "est") {
      stage = head + `<h2 class="q">${esc(g.q)}</h2>` + (g.st === "rev" ? `<div class="bigans">${fmt(g.a)} ${esc(g.unit)}</div>
        <div class="reslist">${Object.entries(g.picks).sort((a, b) => Math.abs(a[1] - g.a) - Math.abs(b[1] - g.a)).map(([id, v]) => `<div class="res"><span>${esc(nm(id))}</span><span>${fmt(v)}${g.gain[id] ? ` <span class="gain">+${fmt(g.gain[id])}</span>` : ""}</span></div>`).join("")}</div>` : `<p class="sub">Vul je schatting in op je telefoon${g.unit ? " (in " + esc(g.unit) + ")" : ""}.</p>`);
    } else if (g.type === "who" || g.type === "wmd") {
      stage = head + `<h2 class="q">${esc(g.q)}</h2>`;
      if (g.st === "rev") {
        const max = Math.max(1, ...Object.values(g.counts));
        stage += `<div class="bars">${H.pl.filter(p => g.counts[p.id]).sort((a, b) => g.counts[b.id] - g.counts[a.id]).map(p => `<div class="bar"><span>${esc(p.n)}</span><div><div class="fill" style="width:${g.counts[p.id] / max * 100}%;background:${esc(p.c)}"></div></div><span>${g.counts[p.id]}</span></div>`).join("") || `<p class="sub">Niemand heeft gestemd.</p>`}</div>${g.type === "wmd" ? `<p class="sub">${g.drinkers.length ? "Slok voor: " + esc(g.drinkers.join(", ")) : "Niemand neemt een slok."}</p>` : `<p class="sub">Wie met de meerderheid meestemde, krijgt 300 punten.</p>`}`;
      } else stage += `<p class="sub">Stem op je telefoon. Jezelf kiezen mag ook!</p>`;
    } else if (g.type === "hits") {
      stage = head + `<div class="song"><h2>${esc(g.song.t)}</h2><p>${esc(g.song.a)}</p>${g.st === "rev" ? `<div class="big" style="color:var(--co)">${g.y}</div>` : `<p class="small" style="color:#2a1240"><a href="https://www.youtube.com/results?search_query=${encodeURIComponent(g.song.t + " " + g.song.a)}" target="_blank" rel="noopener">Even luisteren? Zoek op YouTube</a></p>`}</div>`;
      if (g.st === "rev") stage += `<div class="reslist">${Object.entries(g.picks).sort((a, b) => Math.abs(a[1] - g.y) - Math.abs(b[1] - g.y)).map(([id, v]) => `<div class="res"><span>${esc(nm(id))}</span><span>${v}${g.gain[id] ? ` <span class="gain">+${fmt(g.gain[id])}</span>` : ""}</span></div>`).join("")}</div>`;
      if (g.line.length) stage += `<div class="line">${g.line.map(s => `<div class="yc ${g.st === "rev" && s.t === g.lastY ? "new" : ""}"><b>${s.y}</b>${esc(s.t)}</div>`).join("")}</div>`;
    } else if (g.type === "bluff") {
      stage = head + `<h2 class="q">${esc(g.q)}</h2>`;
      if (g.st === "w") stage += `<p class="sub">Verzin op je telefoon een antwoord dat echt lijkt.</p>`;
      if (g.st === "v") stage += `<div class="opts">${g.opts.map((o, i) => `<div class="opt o${i % 4}">${esc(o.t)}</div>`).join("")}</div><p class="sub">Welke is echt? Stem op je telefoon.</p>`;
      if (g.st === "rev") stage += `<div class="reslist">${g.res.map(r => `<div class="res ${r.truth ? "truth" : ""}"><span>${esc(r.t)} ${r.truth ? "· ECHT" : `<small>verzonnen door ${esc(r.by.join(", "))}</small>`}</span><small>${r.fooled.length ? (r.truth ? "goed: " : "erin getrapt: ") + esc(r.fooled.join(", ")) : ""}</small></div>`).join("") || `<div class="res truth"><span>${esc(g.truth)}</span></div>`}</div>`;
    } else if (g.type === "draw") {
      const dr = P(g.drawer);
      stage = `<p class="sub">${esc(dr ? dr.n : "?")} tekent · ronde ${g.i + 1} van ${g.n}</p>
        <div class="drawwrap"><div id="slot"></div>
        ${g.st === "rev" ? `<div class="bigans">${esc(g.word)}</div>` : `<div class="hint">${esc(g.hint)}</div>`}
        <div class="feed">${g.feed.map(f => f.ok ? `<span class="ok">${esc(f.n)} heeft het!</span>` : `<span>${esc(f.n)}: ${esc(f.t)}</span>`).join("")}</div></div>`;
    }
    const sub = t => `<p class="sub">${t}</p>`;
    if (g.type === "mem") {
      stage = head + `<div class="memgrid">${[0, 1, 2, 3].map(i => `<div class="mpad o${i}" data-p="${i}">${SH[i]}</div>`).join("")}</div>` +
        (g.st === "show" ? sub(`Kijk goed naar de volgorde (${g.len} stappen)…`) : g.st === "q" ? sub("Tik de volgorde na op je telefoon.") :
          sub(`Het was: ${g.seq.map(i => SH[i]).join(" ")}`) + `<div class="reslist">${Object.entries(g.picks).map(([id, ok]) => `<div class="res ${ok ? "truth" : ""}"><span>${esc(nm(id))}</span><span>${ok ? "goed" : "fout"}${g.gain[id] ? ` <span class="gain">+${fmt(g.gain[id])}</span>` : ""}</span></div>`).join("") || sub("Niemand deed mee.")}</div>`);
    } else if (g.type === "story") {
      const w = P(g.writer);
      const hd = `<p class="sub">Verhaaltje maken${g.st === "w" ? ` · zin ${g.i + 1} van ${g.n}` : ""}</p>`;
      if (g.st === "w") stage = hd + `<h2 class="q">${esc(w ? w.n : "?")} schrijft de volgende zin</h2>${sub("Je ziet alleen de zin hiervoor. Hoe gek het wordt, zie je straks!")}<div class="feed">${[...Array(g.n)].map((_, i) => `<span class="${i < g.i ? "ok" : ""}">${i + 1}</span>`).join("")}</div>`;
      else if (g.st === "v") stage = hd + `<h2 class="q" style="font-size:clamp(24px,3vw,40px)">Het hele verhaal</h2><div class="storyl"><p class="op">${esc(g.opener)}</p>${g.story.map((t, i) => `<p><b>${i + 1}.</b> ${esc(t)}</p>`).join("")}</div>${sub("Stem op je telefoon op de leukste zin (niet je eigen).")}`;
      else stage = hd + `<h2 class="q" style="font-size:clamp(24px,3vw,40px)">Het verhaal met schrijvers</h2><div class="storyl"><p class="op">${esc(g.opener)}</p>${g.story.map((t, i) => `<p><b>${i + 1}.</b> ${esc(t)} <small>${esc(g.auth[i].by)}${g.auth[i].n ? ` · ${g.auth[i].n} stem${g.auth[i].n > 1 ? "men" : ""}` : ""}</small></p>`).join("")}</div>`;
    } else if (g.type === "fill") {
      const qh = (a) => `<div class="bcard">${a ? esc(g.q).replace("___", `<u>${esc(a)}</u>`) : esc(g.q)}</div>`;
      const tag = `<p class="sub">${g.mode === "adult" ? "Pittig (18+)" : "Gezellig"} · ronde ${g.i + 1} van ${g.n}</p>`;
      if (g.st === "w") stage = tag + qh() + sub("Kies je beste kaart op je telefoon, of schrijf zelf iets.");
      else if (g.st === "v") stage = tag + qh() + `<div class="wcards">${g.subs.map(t => `<div class="wcard">${esc(t)}</div>`).join("")}</div>` + sub("Stem op je telefoon op het grappigste antwoord.");
      else stage = tag + (g.res.length ? qh(g.res[0].t) + `<div class="reslist">${g.res.map(r => `<div class="res ${r.win ? "truth" : ""}"><span>${esc(r.t)} <small>${esc(r.by)}</small></span><span>${r.votes} stem${r.votes === 1 ? "" : "men"}</span></div>`).join("")}</div>` : qh() + sub("Geen antwoorden ingestuurd."));
    } else if (g.type === "me") {
      const gu = P(g.guesser);
      if (g.st === "q") stage = head + `<h2 class="q">${esc(gu ? gu.n : "?")} raadt wie hij of zij is</h2>${sub(`Iedereen behalve ${esc(gu ? gu.n : "?")} ziet het personage op de telefoon. Stel ja/nee-vragen en kijk niet op je telefoon, ${esc(gu ? gu.n : "")}!`)}`;
      else stage = head + `<h2 class="q">${esc(gu ? gu.n : "?")} was…</h2>${g.aimg ? `<img class="pic" src="${esc(g.aimg)}" alt="">` : ""}<div class="bigans">${esc(g.answer)}</div>${g.gain[g.guesser] ? sub(`Geraden! +${fmt(g.gain[g.guesser])} punten`) : sub("Helaas niet geraden.")}`;
    }
    const card = t => `<div class="bcard">${esc(t)}</div>`;
    const who2 = id => { const p = P(id); return p ? p.n : "?"; };
    const picList = (pk, ok) => `<div class="reslist">${Object.entries(pk || {}).map(([id, v]) => `<div class="res ${ok(v) ? "truth" : ""}"><span>${esc(nm(id))}</span><span>${ok(v) ? "goed" : "fout"}${g.gain[id] ? ` <span class="gain">+${fmt(g.gain[id])}</span>` : ""}</span></div>`).join("")}</div>`;
    if (g.type === "cap") {
      const vis = g.kind === "p" ? `<img class="pic" style="max-height:34vh" src="${esc(okImg(g.vis))}" alt="">` : `<div class="picemo" style="font-size:min(26vh,200px)">${esc(g.vis)}</div>`;
      const tag = `<p class="sub">Ondertitel de foto · ronde ${g.i + 1} van ${g.n}</p>`;
      if (g.st === "w") stage = tag + vis + sub("Schrijf op je telefoon een grappig onderschrift.");
      else if (g.st === "v") stage = tag + vis + `<div class="wcards">${g.subs.map(t => `<div class="wcard">${esc(t)}</div>`).join("")}</div>` + sub("Stem op je telefoon op het leukste onderschrift.");
      else stage = tag + vis + (g.res.length ? `<div class="reslist">${g.res.map(r => `<div class="res ${r.win ? "truth" : ""}"><span>${esc(r.t)} <small>${esc(r.by)}</small></span><span>${r.votes} stem${r.votes === 1 ? "" : "men"}</span></div>`).join("")}</div>` : sub("Geen onderschriften ingestuurd."));
    } else if (g.type === "foto") {
      const tag = `<p class="sub">Fotoronde · ronde ${g.i + 1} van ${g.n}</p>`, qh = `<h2 class="q">${esc(g.q)}</h2>`;
      if (g.st === "w") stage = tag + qh + sub("Maak een foto en stuur hem op je telefoon. Daarna komt hij op dit scherm.");
      else if (g.st === "v") stage = tag + qh + `<div class="fotogrid">${g.subs.map((img, i) => `<figure><img src="${esc(okImg(img))}" alt="Foto ${i + 1}"><figcaption>${i + 1}</figcaption></figure>`).join("")}</div>` + sub("Stem op je telefoon op de grappigste foto. Je eigen foto kun je niet kiezen.");
      else stage = tag + qh + (g.res && g.res.length ? `<div class="fotogrid">${g.res.map(r => `<figure class="${r.win ? "win" : ""}"><img src="${esc(okImg(r.img))}" alt=""><figcaption>${esc(r.by)} · ${r.votes} stem${r.votes === 1 ? "" : "men"}</figcaption></figure>`).join("")}</div>` : sub("Geen foto's ingestuurd."));
    } else if (g.type === "pin") {
      const t = who2(g.teller);
      if (g.st === "c") stage = head + `<h2 class="q">${esc(t)} krijgt een vraag</h2>` + sub("In het geheim kiest die persoon: de waarheid vertellen of liegen.");
      else if (g.st === "tell") stage = head + `<h2 class="q">${esc(t)} vertelt…</h2>${card(g.q)}` + sub("Luister goed. Straks stem je: waar of gelogen?");
      else if (g.st === "v") stage = head + `<h2 class="q">Waar of gelogen?</h2>${card(g.q)}` + sub("Stem op je telefoon.");
      else stage = head + `<h2 class="q">${esc(t)} ${g.truth === "waar" ? "vertelde de waarheid" : "loog!"}</h2>` + picList(g.picks, v => (v === 1) === (g.truth === "gelogen"));
    } else if (g.type === "taboo") {
      const d = who2(g.describer);
      stage = head + (g.st === "q" ? `<h2 class="q">${esc(d)} omschrijft een woord</h2>` + sub("Raad het woord! Heb je het goed? Tik dan op je telefoon op 'Goed geraden'.") : `<h2 class="q">Het woord was</h2><div class="bigans">${esc(g.answer)}</div>${Object.keys(g.gain).length ? sub("Geraden!") : sub("Helaas, niet geraden.")}`);
    } else if (g.type === "gossip") {
      if (g.st === "w") stage = `<p class="sub">Roddelronde</p><h2 class="q">${esc(g.prompt)}</h2>` + sub("Schrijf op je telefoon. Niemand ziet je naam.");
      else if (g.st === "q") stage = head + card(g.fact) + sub("Van wie is dit? Tik een naam aan op je telefoon.");
      else stage = head + card(g.fact) + `<h2 class="q">Dit schreef ${esc(g.authName)}</h2>` + picList(g.picks, v => v === g.authId);
    } else if (g.type === "nev") {
      stage = head + card(g.q) + (g.st === "q" ? sub("Heb je het gedaan? Tik 'Ik wel' op je telefoon en neem een slok.") : `<div class="bigans" style="font-size:clamp(28px,4vw,56px)">${g.drinkers.length ? "Slok voor: " + esc(g.drinkers.join(", ")) : "Niemand neemt een slok."}</div>`);
    } else if (g.type === "maj") {
      stage = head + `<h2 class="q">Wat kies je?</h2><div class="opts">${g.opts.map((o, i) => `<div class="opt o${i} ${g.st === "rev" && g.side !== -1 && g.side !== i ? "dim" : ""}"><span class="sh">${SH[i]}</span>${esc(o)}${g.st === "rev" ? `<span class="who">${g.cnt[i]} stem${g.cnt[i] === 1 ? "" : "men"}</span>` : ""}</div>`).join("")}</div>` +
        (g.st === "q" ? sub("Stem op je telefoon. De grootste groep neemt een slok.") : `<div class="bigans" style="font-size:clamp(28px,4vw,56px)">${g.drinkers.length ? (g.side === -1 ? "Gelijkspel: iedereen drinkt! " : "") + "Slok voor: " + esc(g.drinkers.join(", ")) : "Niemand stemde."}</div>`);
    } else if (g.type === "karaoke") {
      const sg = who2(g.singer);
      if (g.st === "pick") stage = head + `<h2 class="q">${esc(sg)} kiest een nummer</h2>` + sub("Op de telefoon: zoek een karaokevideo op YouTube en plak de link, of gebruik een eigen tekst of een liedje van ons.");
      else if (g.st === "sing") stage = head + `<h2 class="q" style="font-size:clamp(24px,3vw,40px)">${esc(sg)} zingt: ${esc(g.title)}</h2><div class="kwrap ${g.vid ? "withv" : ""}">${g.vid ? `<div id="kslot" class="kslot"></div>` : ""}${g.lyr ? `<div class="klyr" id="kLyr"><div class="kin">${g.lyr.split("\n").map(l => `<p>${esc(l) || "&nbsp;"}</p>`).join("")}</div></div>` : ""}</div>` + (g.vid ? `<p class="small" style="text-align:center">Speelt de video niet? <a target="_blank" rel="noopener" href="https://www.youtube.com/watch?v=${esc(g.vid)}">Open hem op YouTube</a>. ${esc(sg)} tikt op de telefoon op 'Klaar' na het laatste woord.</p>` : sub(`${esc(sg)} tikt op de telefoon op 'Klaar' als het liedje uit is.`));
      else if (g.st === "v") stage = head + `<h2 class="q">Hoe zong ${esc(sg)}?</h2>` + sub("Geef sterren op je telefoon: 1 tot 5.");
      else stage = head + (g.res.skip ? `<h2 class="q">${esc(sg)} koos niets</h2>` : `<h2 class="q">${esc(sg)}: ${esc(g.title)}</h2><div class="bigans">${g.res.n ? g.res.avg.toString().replace(".", ",") + " ★" : "—"}</div>` + sub(`${g.res.n ? `Jury: ${g.res.n} stem${g.res.n === 1 ? "" : "men"}. ` : "Geen jury. "}${g.res.mic != null ? `Microfoonbonus: ${g.res.mic}%. ` : ""}${fmt(g.res.pts)} punten`));
    } else if (g.type === "dance") {
      if (g.st === "q") stage = head + `<div class="dance"><div class="dcur" id="dCur"></div><div class="dbeat"><i id="dPulse"></i></div><div class="dnext" id="dNext"></div></div>` + sub("Houd je telefoon vast in je hand en doe de beweging mee!");
      else stage = head + `<h2 class="q">Hoe goed ging het?</h2><div class="reslist">${Object.entries(g.scores).sort((a, b) => b[1] - a[1]).map(([id, s], i) => `<div class="res ${i === 0 ? "truth" : ""}"><span>${esc(nm(id))}</span><span>${s}%</span></div>`).join("") || "<p class='sub'>Niemand deed mee.</p>"}</div>`;
    } else if (g.type === "kings") {
      const cur = P(g.order[g.turn]);
      if (g.st === "over") stage = `<h2 class="q">Alle kaarten zijn op!</h2>` + sub("Proost, goed gespeeld.");
      else stage = `<p class="sub">Koningskaarten · nog ${g.left} kaarten</p>` + (g.card ? `<div class="king ${g.card.s === "♥" || g.card.s === "♦" ? "red" : ""}"><b>${esc(g.card.r)}</b><span>${esc(g.card.s)}</span></div><h2 class="q" style="font-size:clamp(26px,3.4vw,46px)">${esc(g.last)}: ${esc(g.rule)}</h2>` : `<h2 class="q">Trek de eerste kaart!</h2>`) + sub(`Aan de beurt: ${esc(cur ? cur.n : "?")}`) + `<div class="ctrl"><button id="kDraw" class="co" style="font-size:22px;padding:14px 30px">Trek een kaart</button></div>`;
    } else if (g.type === "cats") {
      const cur = who2(g.cur);
      stage = head + `<h2 class="q">${esc(g.cat)}</h2>` + (g.st === "q" ? `<div class="bigans">${esc(cur)}</div>` + sub(`Noem iets uit deze categorie! Al ${g.cnt} genoemd.`) : `<div class="bigans" style="font-size:clamp(34px,5vw,72px)">${esc(g.failed)} neemt een slok</div>` + sub(`Dat waren ${g.cnt} goede antwoorden.`));
    } else if (g.type === "tod") {
      const cur = who2(g.cur);
      stage = head + `<h2 class="q">${esc(cur)} is aan de beurt</h2>${card(g.q)}` + (g.st === "q" ? sub("Eerlijk antwoorden, of een slok nemen.") : `<div class="bigans" style="font-size:clamp(30px,4.4vw,64px)">${g.choice === 0 ? esc(cur) + " antwoordt eerlijk" : esc(cur) + " neemt een slok"}</div>`);
    }
    if (answering) foot = doneChips + `<span style="flex:1"></span>` + nextBtn("Klaar, verder");
    else foot = `<span style="flex:1"></span>` + nextBtn();
    if (g.st === "rev" && g.type !== "draw") stage += `<details><summary class="small" style="cursor:pointer">Tussenstand</summary>${scoreRows(g.pts, g.gain)}</details>`;
    if (g.end || g._pz) stage = (g._pz ? timerHtml().replace('<div class="tnum" id="tnum"></div>', '<div class="tnum">⏸ Gepauzeerd</div>') : timerHtml()) + stage;
  }
  if (g && g.st === "end" && H.t) stage += tourEdit();
  app.innerHTML = `<div class="tv"><div class="top"><span class="logo brand-top"><img src="icons/icon.svg" alt="" width="44" height="44">Spelbende</span><span class="code">Code <b>${esc(H.code)}</b></span>
    <span class="ctrl">${THEME_BTN()}<button id="bSet" class="ghost">Instellingen</button><button id="bBord" class="ghost">Bordspellen bijhouden</button>${g && H.t ? `<button id="bSkipT" class="ghost">Sla dit spel over</button>` : ""}${musicOn() ? `<button id="bMute" class="ghost">Muziek uit</button>` : ""}${g ? `<button id="bPause" class="ghost">${g._pz ? "Verder ▶" : "Pauze"}</button><button id="bHome" class="ghost">Stoppen</button>` : `<button id="bAvond" class="ghost">Avond &amp; ranglijst</button><button id="bTour" class="co">${icon("trophy")}Toernooi</button><button id="bSfeer" class="mi">Sfeerscherm</button><button id="bNew" class="ghost">Nieuwe kamer</button>`}</span></div>
    <div class="stage">${stage}</div><div class="bottom">${foot}</div></div>${hostOpen ? hostPanel() : ""}${avondOpen ? avondPanel() : ""}`;
  if (!g) drawQR();
  if (g && g.type === "mem" && g.st === "show") memAnimate();
  tvLoopSync();
  tourAfter();
  if (g && g.type === "pic") picAfter();
  if (g && g.type === "draw") {
    if (!tvCanvas) { tvCanvas = document.createElement("canvas"); tvCanvas.width = 1200; tvCanvas.height = 900; tvCanvas.className = "board"; }
    const slot = $("#slot"); if (slot) { slot.replaceWith(tvCanvas); redrawBoard(); }
  }
  if (foc && document.getElementById(foc)) document.getElementById(foc).focus();
  hostTick();
}

function renderDice(g) {
  const ord = (g.order || []).map(P).filter(Boolean);
  if (g.st === "setup") {
    const rows = r => H.dice[r].map((t, i) => `<div style="display:flex;gap:8px;align-items:center"><b style="font-family:'Outfit';font-size:22px;width:1em">${i + 1}</b><input id="d${r}${i}" data-r="${r}" data-i="${i}" value="${esc(t)}"></div>`).join("");
    return `<h2 class="q">Cadeaudobbel</h2>
      <p class="sub">Leg alle cadeaus op een stapel en ga in een kring zitten. Wie aan de beurt is, gooit met de telefoon (of klik hier op Gooi).</p>
      <div class="lobby" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,320px),1fr))">
        <div class="card setup"><h3>Ronde 1: verzamelen</h3>${rows("r1")}<p class="small">Ronde 1 duurt tot de stapel leeg is.</p></div>
        <div class="card setup"><h3>Ronde 2: met wekker</h3>${rows("r2")}<p class="small">Tip: een opdracht met het woord "richting" draait de beurtvolgorde om.</p>
          <label>Wekker ronde 2: <select id="dmins">${[5, 10, 15, 20, 30, 45].map(m => `<option ${H.mins == m ? "selected" : ""}>${m}</option>`).join("")}</select> minuten</label>
          <button id="dReset" class="ghost">Standaardopdrachten terugzetten</button></div>
        <div class="card"><h3>Spelers in zitvolgorde</h3>
          ${H.pl.map((p, i) => `<div style="display:flex;gap:8px;align-items:center">${av(p)}<span style="flex:1">${esc(p.n)}${p.phone === false ? " <span class='small'>(zonder telefoon)</span>" : ""}</span><button class="ghost" data-up="${i}" aria-label="Omhoog" ${i ? "" : "disabled"}>↑</button>${p.phone === false ? `<button class="ghost" data-del="${i}" aria-label="Verwijder">✕</button>` : ""}</div>`).join("") || `<p class="small">Nog geen spelers.</p>`}
          <div style="display:flex;gap:8px"><input id="dAdd" placeholder="Naam zonder telefoon"><button id="dAddB">Voeg toe</button></div>
        </div>
      </div>
      <div class="ctrl"><button id="dStart" class="co">Start ronde 1 ▶</button></div>`;
  }
  const cur = ord[g.turn];
  const list = g.st === "r1" ? H.dice.r1 : H.dice.r2;
  const title = g.st === "r1" ? "Ronde 1: verzamelen" : g.st === "r2" ? "Ronde 2: stelen en ruilen" : "Tijd is om!";
  if (g.st === "over") return `<h2 class="q">Tijd is om!</h2><p class="act">Iedereen mag zijn cadeaus uitpakken. Veel plezier!</p><div class="ctrl"><button id="bNext" class="co">Terug naar de spellen ▶</button></div>`;
  return `<p class="sub">${title}</p>
    ${g.st === "r2" ? `<div class="clock" id="clock"></div>` : ""}
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:24px;align-items:center">
      <div style="display:grid;gap:16px">${dieHtml(g.face)}
        ${g.face ? `<div class="act">${esc(g.last)}: ${esc(g.act)}</div>` : `<div class="act">Wie gooit eerst?</div>`}
      </div>
      <div style="display:grid;gap:14px">
        <h2 style="font-size:36px;text-align:center">Aan de beurt: ${cur ? esc(cur.n) : "?"} ${g.dir < 0 ? "↺" : "↻"}</h2>
        <div class="ctrl"><button id="dRoll" class="co" style="font-size:24px;padding:16px 34px">Gooi voor ${cur ? esc(cur.n) : "?"}</button>
        ${g.st === "r1" ? `<button id="dR2" class="mi">Stapel is leeg: ronde 2 ▶</button>` : ""}</div>
        <div class="rules">${list.map((t, i) => `<div class="${g.face === i + 1 ? "hit" : ""}"><b>${i + 1}</b>${esc(t)}</div>`).join("")}</div>
        ${chips(ord, p => p === cur ? "done" : "")}
      </div></div>`;
}

function drawQR() {
  const el = $("#qr"); if (!el || !window.qrcode) return;
  const q = qrcode(0, "M"); q.addData(joinUrl()); q.make();
  el.innerHTML = q.createSvgTag({ cellSize: 6, margin: 0, scalable: true });
  const s = el.querySelector("svg"); if (s) { s.removeAttribute("width"); s.removeAttribute("height"); }
}

function openMine(name) {
  if (!H) return;
  let m = $("#mine");
  if (!m) { m = document.createElement("div"); m.id = "mine"; document.body.appendChild(m); }
  m.innerHTML = `<div class="mhead"><b>Mijn telefoon</b><button id="mineClose" class="ghost">Verberg</button></div><iframe title="Mijn telefoon" src="${esc(joinUrl() + "&pid=host-" + H.code + "&name=" + encodeURIComponent(name || "Host"))}"></iframe>`;
  m.hidden = false; const o = $("#mineOpen"); if (o) o.hidden = true;
}
document.addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return;
  if (b.id === "mineClose") { $("#mine").hidden = true; let o = $("#mineOpen"); if (!o) { o = document.createElement("button"); o.id = "mineOpen"; o.textContent = "Mijn telefoon ▲"; document.body.appendChild(o); } o.hidden = false; }
  if (b.id === "mineOpen") { $("#mine").hidden = false; b.hidden = true; }
});

// ---------- Host-instellingen: spellen aan/uit, namen en bijnamen, scores, tijd, toernooivolgorde ----------
function hostPanel() {
  return `<div class="hpanel" role="dialog" aria-modal="true" aria-label="Host-instellingen"><div class="hbox">
    <div class="hhead"><h2>Host-instellingen</h2><button id="bSetClose" class="ghost">Sluiten</button></div>
    <div class="hgrid">
      <section class="card"><h3>Welke spellen</h3>
        <p class="small">Uitgezette spellen verschijnen niet op het scherm, op de telefoon en niet in toernooien.</p>
        ${GROUPS.map(x => `<h4 class="cath">${x.n}</h4><div class="hchk">${x.g.map(k => `<label><input type="checkbox" data-off="${k}" ${gOn(k) ? "checked" : ""}> ${esc(GAMES[k].n)}</label>`).join("")}</div>`).join("")}
      </section>
      <section class="card"><h3>Spelers, namen en scores</h3>
        ${H.pl.map(p => `<div class="hrow">${av(p)}<input data-rn="${esc(p.id)}" value="${esc(rnDraft[p.id] !== undefined ? rnDraft[p.id] : (p.nick || p.n))}" maxlength="16" aria-label="Naam of bijnaam voor ${esc(p.n)}">
          <button class="ghost sm" data-rnsave="${esc(p.id)}">Bewaar naam</button>${p.nick ? `<button class="ghost sm" data-rnreset="${esc(p.id)}">Eigen naam</button>` : ""}
          <input type="number" min="0" data-sc="${esc(p.id)}" value="${p.s || 0}" aria-label="Score van ${esc(p.n)}"><button class="ghost sm" data-scset="${esc(p.id)}">Zet score</button> <button class="ghost sm" data-hc="${esc(p.id)}" title="Handicap: extra punten voor deze speler">Handicap: ${HC_LBL[(H.hc || {})[p.id] || 1]}</button> <button class="ghost sm" data-tm="${esc(p.id)}">Team: ${teamOf(p.id) < 0 ? "geen" : TEAMS[teamOf(p.id)][0]}</button></div>`).join("") || `<p class="small">Nog niemand.</p>`}
        <div class="hrow"><button id="bKind" class="${H.kind ? "co" : "ghost"} sm">Kinderfilter: ${H.kind ? "aan" : "uit"}</button></div>
        <p class="small">Met het kinderfilter aan verdwijnen de drankspellen en de vragen die als volwassen zijn gemarkeerd.</p>
        <div class="hrow"><button id="bTeamRnd" class="ghost sm">Willekeurige teams (2)</button><button id="bTeamOff" class="ghost sm">Teams uit</button></div>
        <p class="small">Teams tellen de punten van hun spelers bij elkaar op. Tik op een speler om het team te wisselen.</p>
        <div class="hrow"><input id="hAdd" placeholder="Naam zonder telefoon" maxlength="16"><button class="ghost sm" id="hAddB">Voeg toe</button></div>
        <p class="small">Een bijnaam verandert alleen wat op het scherm staat. De telefoon van de speler houdt zijn eigen naam.</p>
      </section>
      <section class="card"><h3>Eigen weetjesvragen</h3>
        <p class="small">Voor Weetjesrace. Eén vraag per regel, met het goede antwoord op de tweede plek: <b>vraag | goed | fout | fout | fout</b>. De antwoorden worden door elkaar gehusseld. Vragen blijven op dit apparaat.</p>
        <textarea id="eTxt" rows="6" placeholder="Hoeveel poten heeft een spin? | 8 | 6 | 4 | 10">${esc(eigenDraft)}</textarea>
        <div class="hrow"><input id="eFile" type="file" accept=".txt,.csv,text/plain" aria-label="Vragen uit een tekstbestand"></div>
        <div class="hrow"><button id="eSave" class="co sm">Voeg toe aan de lijst</button><button id="eWis" class="ghost sm">Wis alle eigen vragen</button></div>
        <p class="small">Nu opgeslagen: ${eigenList().length}. Eigen vragen komen eerst in het spel, daarna de gewone vragen.</p>
      </section>
      <section class="card"><h3>Tijd per ronde</h3>
        <div class="hrow">${TF_OPTS.map(([n, f]) => `<button class="${(H.tf || 1) === f ? "co" : "ghost"} sm" data-tf="${f}">${n}</button>`).join("")}</div>
        <p class="small">Geldt voor de timers van de ronden. Kort maakt het spel pittiger.</p>
      </section>
    </div></div></div>`;
}
function tordHtml() {
  if (!H.tlist || !H.tlist.length) return "";
  return `<div class="tedit"><p class="small">Volgorde van het toernooi:</p>${H.tlist.map((k, i) => `<div class="trow"><b>${i + 1}</b><span>${esc(GAMES[k].n)}</span><button class="ghost" data-tmv="${i}:-1" ${i ? "" : "disabled"} aria-label="Omhoog">↑</button><button class="ghost" data-tmv="${i}:1" ${i < H.tlist.length - 1 ? "" : "disabled"} aria-label="Omlaag">↓</button></div>`).join("")}</div>`;
}
function tourEdit() {
  const t = H.t, up = t.list.map((k, j) => j).filter(j => j > t.idx);
  if (!up.length) return "";
  return `<details class="tedit"><summary class="small" style="cursor:pointer">Volgorde van de volgende spellen aanpassen</summary>
    ${up.map(j => `<div class="trow"><b>${j - t.idx}</b><span>${esc(GAMES[t.list[j]].n)}</span><button class="ghost" data-tu="${j}:-1" ${j > t.idx + 1 ? "" : "disabled"} aria-label="Omhoog">↑</button><button class="ghost" data-tu="${j}:1" ${j < t.list.length - 1 ? "" : "disabled"} aria-label="Omlaag">↓</button><button class="ghost" data-tu="${j}:x" aria-label="Schrap uit het toernooi">✕</button></div>`).join("")}
  </details>`;
}
// Geeft true terug als de knop hier is afgehandeld
function hostClick(b) {
  const d = b.dataset;
  if (b.id === "bSet") { hostOpen = true; renderTV(); return true; }
  if (b.id === "bSetClose") { hostOpen = false; renderTV(); return true; }
  if (b.id === "bSkipT") { if (H.t) { H.g = null; tourNext(); } return true; }
  if (b.id === "bPause") { pauseToggle(); return true; }
  if (b.id === "bTeamRnd") { randomTeams(); change(); return true; }
  if (b.id === "bTeamOff") { H.tm = {}; change(); return true; }
  if (b.id === "bKind") { H.kind = !H.kind; toast(H.kind ? "Kinderfilter aan: drankspellen weg, pittige vragen weg" : "Kinderfilter uit"); change(); return true; }
  if (d.tm) { H.tm = H.tm || {}; const cur = H.tm[d.tm]; const nx = cur === undefined ? 0 : cur + 1; if (nx >= TEAMS.length) delete H.tm[d.tm]; else H.tm[d.tm] = nx; change(); return true; }
  if (d.hc) { H.hc = H.hc || {}; const steps = [1, 1.5, 2], cur = H.hc[d.hc] || 1; const nx = steps[(steps.indexOf(cur) + 1) % steps.length]; if (nx === 1) delete H.hc[d.hc]; else H.hc[d.hc] = nx; change(); return true; }
  if (b.id === "bAvond") { avondOpen = true; renderTV(); return true; }
  if (b.id === "bAvondClose") { avondOpen = false; renderTV(); return true; }
  if (b.id === "bAvondDeel") {
    const t = avondTekst();
    if (navigator.share) navigator.share({ title: "Spelbende-avond", text: t }).catch(() => {});
    else if (navigator.clipboard) navigator.clipboard.writeText(t).then(() => toast("Samenvatting gekopieerd"), () => toast("Kopiëren lukt niet op dit scherm"));
    else toast("Kopiëren lukt niet op dit scherm");
    return true;
  }
  if (b.id === "bEeuwigWis") {
    if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = "Zeker weten? Klik nog eens"; return true; }
    const all = load("lb_eeuwig") || {}; delete all[famNaam()]; save("lb_eeuwig", all); toast("Ranglijst gewist"); renderTV(); return true;
  }
  if (b.id === "eSave") {
    const { list, bad } = eigenParse(($("#eTxt") || {}).value);
    if (!list.length) { toast(bad ? "Geen bruikbare regels. Gebruik: vraag | goed | fout | fout | fout" : "Typ eerst een vraag of kies een tekstbestand"); return true; }
    save("lb_eigen", eigenList().concat(list).slice(-300)); eigenDraft = "";
    toast(`${list.length} vraag${list.length === 1 ? "" : "en"} toegevoegd${bad ? `, ${bad} regel${bad === 1 ? "" : "s"} overgeslagen` : ""}`); renderTV(); return true;
  }
  if (b.id === "eWis") {
    if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = "Zeker weten? Klik nog eens"; return true; }
    save("lb_eigen", []); toast("Eigen vragen gewist"); renderTV(); return true;
  }
  if (d.rec) { const [k, v] = d.rec.split(":"); H.rec = Object.assign({ s: "gezellig", a: "kind" }, H.rec, { [k]: v }); renderTV(); return true; }
  if (b.id === "hAddB") { const v = (($("#hAdd") || {}).value || "").trim().slice(0, 16); if (v) { H.pl.push({ id: "x" + now(), n: v, c: COLORS[H.pl.length % COLORS.length], s: 0, phone: false }); change(); } return true; }
  if (d.tf) { H.tf = +d.tf; change(); return true; }
  if (d.rnsave) {
    const p = P(d.rnsave); if (!p || !(p.id in rnDraft)) return true;
    const v = rnDraft[p.id].trim().slice(0, 16); delete rnDraft[p.id];
    if (p.phone === false) { if (v) p.n = v; } else { p.nick = v || null; p.n = p.nick || p.ln || p.n; }
    change(); return true;
  }
  if (d.rnreset) { const p = P(d.rnreset); if (p) { p.nick = null; p.n = p.ln || p.n; delete rnDraft[p.id]; change(); } return true; }
  if (d.scset) { const p = P(d.scset), inp = [...app.querySelectorAll("input[data-sc]")].find(i => i.dataset.sc === d.scset); if (p && inp) { p.s = Math.max(0, Math.round(+inp.value || 0)); change(); } return true; }
  if (d.tmv) { const [i, dir] = d.tmv.split(":").map(Number), j = i + dir; if (H.tlist[j] !== undefined) { [H.tlist[i], H.tlist[j]] = [H.tlist[j], H.tlist[i]]; renderTV(); } return true; }
  if (d.tu) {
    const [j, x] = d.tu.split(":"), i = +j, first = H.t ? H.t.idx + 1 : 0;
    if (H.t && i >= first) {
      if (x === "x") H.t.list.splice(i, 1);
      else { const k = i + Number(x); if (k >= first && k < H.t.list.length) [H.t.list[i], H.t.list[k]] = [H.t.list[k], H.t.list[i]]; }
      change();
    }
    return true;
  }
  return false;
}
app.addEventListener("change", e => {
  if (!H) return;
  if (e.target.id === "eFile" && e.target.files[0]) {
    const r = new FileReader(); r.onload = () => { eigenDraft = String(r.result).slice(0, 20000); const t = $("#eTxt"); if (t) t.value = eigenDraft; };
    r.readAsText(e.target.files[0]);
  }
  if (e.target.id === "famInp") { save("lb_familie", e.target.value.trim().slice(0, 30) || "Onze familie"); renderTV(); }
});
app.addEventListener("input", e => { const t = e.target; if (t.dataset && t.dataset.rn) rnDraft[t.dataset.rn] = t.value; if (t.id === "eTxt") eigenDraft = t.value; });
app.addEventListener("change", e => {
  const t = e.target; if (!H || !t.dataset || !t.dataset.off) return;
  H.off = H.off || {}; if (t.checked) delete H.off[t.dataset.off]; else H.off[t.dataset.off] = true;
  change();
});

// TV klikken
app.addEventListener("click", e => {
  if (!H) return;
  const ch = e.target.closest(".chip[data-id]");
  if (ch && !H.g) { const p = P(ch.dataset.id); if (p && p.phone !== false) { H.vip = p.id; toast(p.n + " is nu spelleider ★"); change(); } return; }
  const b = e.target.closest("button"); if (!b) return;
  if (hostClick(b)) return;
  const g = H.g;
  if (b.dataset.gf) { tvGroup = b.dataset.gf; return renderTV(); }
  if (b.dataset.adult) { H.adult = true; toast("Drankspellen staan open"); return renderTV(); }
  if (b.dataset.g) return startGame(b.dataset.g);
  if (b.dataset.cat) return hitsStart(b.dataset.cat);
  if (b.dataset.mode) return fillStart(b.dataset.mode);
  if (b.id === "goSetup") return setupGo();
  if (b.id === "kDraw") { const g2 = H.g; if (g2 && g2.type === "kings") kingsDraw(); return; }
  if (b.id === "meGo") { openMine($("#meName").value.trim().slice(0, 16)); return; }
  if (b.id === "picPlay") { const g2 = H.g; if (g2 && SND[g2.vis]) SND[g2.vis](); return; }
  if (b.dataset.chdel != null) { CH.splice(+b.dataset.chdel, 1); saveCH(); return renderTV(); }
  if (b.id === "chAdd") {
    const name = ($("#chName").value || "").trim().slice(0, 30); if (!name) return toast("Vul eerst een naam in");
    if (CH.length >= 30) return toast("Maximaal 30 personages");
    const f = $("#chFile").files[0]; b.disabled = true;
    return void (f ? shrink(f) : Promise.resolve(null)).then(img => { if (f && !img) toast("Die foto lukte niet, het personage is zonder foto toegevoegd."); CH.push(img ? { n: name, img } : { n: name }); chDraft = ""; saveCH(); renderTV(); });
  }
  if (b.id === "bNext") return next();
  if (b.id === "bSfeer") return Sfeer.open();
  if (b.id === "bBord") return window.open(bordUrl(H.code), "_blank");
  if (b.id === "bMute") { Sfeer.stop(); return renderTV(); }
  if (b.id === "bHome") return stopAll();
  if (b.id === "bTour") { H.tsel = true; H.tlist = []; return renderTV(); }
  if (b.dataset.tg) { const k = b.dataset.tg, i = H.tlist.indexOf(k); if (i >= 0) H.tlist.splice(i, 1); else H.tlist.push(k); return renderTV(); }
  if (b.id === "tRand") { H.tlist = tourRandom(5); return renderTV(); }
  if (b.dataset.theme) { H.tlist = themeList(b.dataset.theme); toast(THEMES[b.dataset.theme].n + ": " + H.tlist.length + " spellen gekozen"); return renderTV(); }
  if (b.id === "tCancel") { H.tsel = false; return renderTV(); }
  if (b.id === "tStart") return tourStart(H.tlist);
  if (b.id === "tDone") { H.t = null; return change(); }
  if (b.id === "bNew") { if (b.dataset.sure) { localStorage.removeItem("lb_host"); location.reload(); } else { b.dataset.sure = 1; b.textContent = "Zeker weten? Klik nog eens"; } return; }
  if (b.id === "bReset") { H.pl.forEach(p => p.s = 0); return change(); }
  if (b.dataset.up) { const i = +b.dataset.up; [H.pl[i - 1], H.pl[i]] = [H.pl[i], H.pl[i - 1]]; return change(); }
  if (b.dataset.del) { H.pl.splice(+b.dataset.del, 1); return change(); }
  if (b.id === "dAddB") { const v = $("#dAdd").value.trim().slice(0, 16); if (v) { H.pl.push({ id: "x" + now(), n: v, c: COLORS[H.pl.length % COLORS.length], s: 0, phone: false }); change(); setTimeout(() => $("#dAdd") && $("#dAdd").focus()); } return; }
  if (b.id === "dReset") { H.dice = JSON.parse(JSON.stringify(LB.dice)); save("lb_dice", H.dice); return change(); }
  if (b.id === "dStart") { H.mins = +$("#dmins").value || 20; return diceSetup(1); }
  if (b.id === "dRoll") return roll();
  if (b.id === "dR2") { g.st = "r2"; g.face = null; g.clockEnd = now() + H.mins * 60000; return change(); }
});
app.addEventListener("input", e => {
  if (!H) return;
  const t = e.target;
  if (t.dataset.r) { H.dice[t.dataset.r][+t.dataset.i] = t.value; save("lb_dice", H.dice); }
  if (t.id === "dmins") H.mins = +t.value;
  if (t.id === "chName") chDraft = t.value;
  if (t.id === "meName") meNameDraft = t.value;
});
app.addEventListener("keydown", e => { if (H && e.target.id === "dAdd" && e.key === "Enter") $("#dAddB").click(); });

// =====================================================================
// TELEFOON / SPELER
// =====================================================================
let ME, S = null, pnet, lastKey = "", lastPhase = "", localEnd = 0, pTimer, sentAns = null;
let pHost = false, pDraft = {};
function pid() { const f = qs.get("pid"); if (f) return f; let id = load("lb_pid"); if (!id) { id = Math.random().toString(36).slice(2, 10); save("lb_pid", id); } return id; }

async function startPlayer(code, name) {
  ME = { id: pid(), code, n: name };
  if (!DEMO && !qs.get("pid")) { save("lb_me", { code, n: name, t: now() }); history.replaceState(null, "", location.pathname + "?c=" + code + (LOCAL ? "&local" : "")); }
  if (BOT) botLoop();
  app.innerHTML = `<div class="ph"><div class="bar1"><span class="nm">${esc(name)}</span></div><div class="main"><p class="msg">Verbinden met kamer ${esc(code)}…</p></div></div>`;
  pnet = await connect(code, onPlayerMsg, s => { if (s === "ok") hello(true); });
  setInterval(() => hello(false), 6000);
  setTimeout(() => { if (!S) $(".main").innerHTML = `<p class="msg">Geen scherm gevonden met code ${esc(code)}.<br>Klopt de code? Staat het spel open op de tv?</p><button id="pBack" class="ghost">Andere code</button>`; }, 9000);
  pTimer = setInterval(() => { const b = $("#ptbar"); if (b && S && S.g && S.g.dur) b.style.width = Math.max(0, (localEnd - now()) / S.g.dur * 100) + "%"; }, 250);
}
function hello(first) { pnet && pnet.send({ t: "hi", pid: ME.id, n: ME.n, first }); }
function send(k, v) { pnet.send({ t: "a", pid: ME.id, k, v }); }
function onPlayerMsg(m) {
  if (!m || m.t !== "st") return;
  S = m;
  if (S.rem != null) localEnd = now() + S.rem;
  const me = S.pl.find(p => p.id === ME.id);
  if (!me) { hello(true); }
  renderPhone();
}

function renderPhone() { renderPhone0(); phoneHooks(); sfxPhone(); }
function renderPhone0() {
  const g = S.g, me = S.pl.find(p => p.id === ME.id) || { n: ME.n, s: 0, c: "#fff" };
  const vip = S.vip === ME.id;
  if (S.kick && S.kick[ME.id]) { app.innerHTML = `<div class="ph"><div class="main"><h2>Je bent uit deze kamer gezet</h2><p class="msg">De spelleider heeft je verwijderd. Vraag of je weer mag meedoen.</p></div></div>`; return; }
  const done = g && g.done && g.done.includes(ME.id);
  const sec = S.sec[ME.id], fb = S.fb[ME.id];
  const key = JSON.stringify([S.pz, g && g.type, g && g.st, g && g.i, done, vip, sec, fb, g && g.type === "who" && g.st === "q" ? S.pl.length : 0, g && g.type === "dice" ? [g.turn, g.rolls, g.order && g.order.length] : 0, g && g.type === "draw" ? g.ok : 0, !g && vip ? 0 : 1, g && [g.writer, g.mode, g.len, g.guesser, g.cur, g.teller, g.describer, g.left, g.cnt, g.turn, g.singer], S.tour, !g ? S.pl.map(p => p.s).join() : 0, pHost, S.off, S.kick, S.tl, S.tf, S.pl.map(p => p.n + "|" + p.s + "|" + p.ph).join()]);
  const bar = $(".bar1");
  if (bar) bar.innerHTML = `${av(me)}<span class="nm">${esc(me.n)}${vip ? " ★" : ""}</span><span class="pts">${fmt(me.s)}</span>${THEME_BTN()}`;
  if (key === lastKey) return;
  // Typ je net iets? Dan niet opnieuw tekenen zolang je in dezelfde ronde zit (anders verdwijnt je tekst of je toetsenbord)
  const ae = document.activeElement, phase = g ? g.type + "|" + g.st + "|" + g.i : "";
  if (ae && /^(INPUT|TEXTAREA)$/.test(ae.tagName) && ae.closest(".main") && phase && phase === lastPhase && !done) { lastKey = key; return; }
  lastPhase = phase;
  lastKey = key;
  let h = "";
  const wait = t => `<p class="msg">${t}</p>`;
  const timer = g && g.dur && S.rem != null ? `<div class="timer"><i id="ptbar" style="width:100%"></i></div>` : "";
  const vipNext = vip ? `<div class="vip"><span class="small">Jij bent de spelleider ★</span><button id="pNext" class="co">Verder ▶</button></div>` : "";
  if (!g) {
    h = wait(`Je doet mee! Kijk op het grote scherm.`) + uitdagingHtml() + `<div class="vip"><button id="pBordSp" class="co">Bordspellen bijhouden</button></div>`;
    if (S.tour && S.tour.final) { const r = [...S.pl].filter(p => p.ph).sort((a, b) => b.s - a.s), pos = r.findIndex(p => p.id === ME.id) + 1; h = `<h2>Toernooi afgelopen!</h2>` + wait(`Jij werd nummer ${pos} van ${r.length} met ${fmt(me.s)} punten.`) + (r[0] ? wait(r[0].id === ME.id ? "Jij bent de man van de avond!" : `Man van de avond: ${esc(r[0].n)}`) : "") + (vip ? `<button id="pTourEnd" class="co">Terug naar de spellen ▶</button>` : ""); }
    else if (vip) h += `<button id="pTour" class="mi" style="min-height:72px;font-size:20px">Toernooi: 5 spellen achter elkaar</button>`;
    if (vip && !g) h += `<div class="vip"><b>Spotify Jam</b><p class="small" style="margin:4px 0 8px">Start de Jam in de Spotify-app, kopieer de link en zet hem op de tv. Gasten scannen dan de QR-code.</p><div style="display:flex;gap:8px"><input id="pJam" placeholder="Plak de Jam-link" style="flex:1"><button id="pJamB" class="ghost">Zet op tv</button></div></div>`;
    if (vip && !(S.tour && S.tour.final)) h += `<div class="vip"><b>Of kies één spel ★</b>${GROUPS.map(x => `<h3 class="cath">${x.n}</h3>${x.warn ? `<p class="warn">${x.warn}</p>` : ""}<div class="gl">${x.g.filter(gOn).map(k => `<button class="gc" data-start="${k}"><h3>${GAMES[k].n}</h3></button>`).join("")}</div>`).join("")}<p class="small">Drankspellen zijn alleen voor 18+. Drink met mate.</p></div>`;
  } else if (g.st === "intro") {
    h = `<h2>${esc(GAMES[g.type].n)}</h2><p class="msg" style="color:var(--ink)">${esc(g.how)}</p>${DRINK.has(g.type) ? `<p class="small" style="text-align:center">Alleen voor 18+. Drink met mate.</p>` : ""}` + (g.type === "dance" ? `<button id="pMotion" class="mi">Beweging aanzetten</button>` : "") + (vip ? `<button id="pNext" class="co">Begin nu ▶</button>` : wait("Het spel begint zo…"));
  } else if (g.type === "dice") {
    const ord = g.order || [];
    const curId = ord[g.turn];
    const cur = S.pl.find(p => p.id === curId);
    if (g.st === "setup") h = wait("Cadeaudobbel wordt klaargezet op het scherm…");
    else if (g.st === "over") h = wait("Tijd is om! Pak je cadeaus uit.") + vipNext.replace("Verder ▶", "Terug naar de spellen ▶");
    else {
      h = (g.face ? `<div style="width:120px;margin:0 auto">${dieHtml(g.face).replace('class="die"', 'class="die" style="width:120px"')}</div><p class="msg" style="padding:6px">${esc(g.last)}: ${esc(g.act)}</p>` : "");
      if (curId === ME.id) h += `<button id="pRoll" class="co" style="min-height:120px;font-size:30px">Gooi de dobbelsteen!</button>`;
      else { h += wait(`${cur ? esc(cur.n) : "Iemand"} is aan de beurt.`); if (vip) h += `<button id="pRoll" class="ghost">Gooi voor ${cur ? esc(cur.n) : "?"}</button>`; }
    }
  } else if (g.st === "end") {
    const rk = [...S.pl].filter(p => p.ph).sort((a, b) => b.s - a.s), pos = rk.findIndex(p => p.id === ME.id) + 1;
    h = `<h2>Eindstand</h2>` + wait(`Jij scoorde ${fmt(g.pts[ME.id] || 0)} ${DRINK.has(g.type) ? "slokken" : "punten"} in ${esc(GAMES[g.type].n)}.`) + (S.tour ? wait(`Toernooi: jij staat nu op plek ${pos} van ${rk.length}.`) : "") + (vip ? `<button id="pNext" class="co">${S.tour ? "Volgende ▶" : "Terug naar de spellen ▶"}</button>` : "");
  } else if (g.type === "hits" && g.st === "pick") {
    h = vip ? `<h2>Kies een categorie</h2><div class="pbtns">${g.cats.map(c => `<button data-cat="${esc(c.id)}">${esc(c.name)}</button>`).join("")}</div>` : wait("De spelleider kiest een categorie…");
  } else if (g.type === "fill" && g.st === "pick") {
    h = vip ? `<h2>Kies een stand</h2><div class="pbtns"><button data-mode="fam">Gezellig (familie)</button><button data-mode="adult">Pittig (18+)</button></div>` : wait("De spelleider kiest een stand…");
  } else if ((g.type === "me" || g.type === "pic") && g.st === "setup") {
    h = wait(g.type === "me" ? "Zet eventueel eigen personages klaar op het grote scherm." : "Zet eventueel eigen foto's klaar op het grote scherm.") + (vip ? `<button id="pGo" class="co">Start het spel ▶</button>` : "");
  } else if (g.st === "rev") {
    const gain = g.gain[ME.id] || 0;
    h = (DRINK.has(g.type) ? `<h2>${gain ? "Jij neemt een slok!" : "Jij bent veilig"}</h2>` : `<h2>${gain ? "+" + fmt(gain) + " punten!" : "Geen punten deze ronde"}</h2>`) + wait("Kijk op het scherm.") + vipNext;
  } else if (done) {
    h = timer + wait("Antwoord binnen! Even wachten op de rest…") + vipNext.replace("Verder ▶", "Niet wachten, verder ▶");
  } else if (g.type === "mem") {
    if (g.st === "show") h = wait("Kijk goed naar de tv en onthoud de volgorde!");
    else { memTaps = []; h = timer + `<h2>Herhaal de volgorde</h2><div class="mdots" id="mdots">${"○".repeat(g.len)}</div><div class="mpads">${[0, 1, 2, 3].map(i => `<button class="mp o${i}" data-pad="${i}">${SH[i]}</button>`).join("")}</div>`; }
  } else if (g.type === "story") {
    if (g.st === "w") {
      if (g.writer === ME.id) h = timer + `<h2>Jij bent aan de beurt!</h2><div class="word" style="font-size:20px;font-family:'DM Sans';font-weight:700">${esc(g.prev)}</div><p class="msg" style="padding:0">Schrijf de volgende zin van het verhaal.</p><textarea id="pStory" rows="3" maxlength="160" placeholder="En toen…"></textarea><button id="pStoryB" class="co">Verstuur</button>`;
      else { const w = S.pl.find(p => p.id === g.writer); h = timer + wait(`${esc(w ? w.n : "Iemand")} schrijft de volgende zin…`); }
    } else {
      const mine = (sec && sec.mine) || [];
      h = timer + `<h2>Welke zin is het leukst?</h2><div class="pbtns">${g.story.map((t, i) => mine.includes(i) ? "" : `<button data-ans="${i}" style="color:#2a1240;background:var(--le);font-size:16px;min-height:56px">${esc(t)}</button>`).join("")}</div>`;
    }
  } else if (g.type === "fill") {
    const bq = `<div class="bcard" style="font-size:20px;padding:14px">${esc(g.q)}</div>`;
    if (g.st === "w") {
      const hand = (sec && sec.hand) || [];
      h = timer + bq + `<div class="pbtns">${hand.map((c, i) => `<button class="wc" data-ans="${i}">${esc(c)}</button>`).join("")}</div><div class="vip"><span class="small">Of schrijf zelf iets</span><input id="pOwn" maxlength="60" placeholder="Jouw eigen antwoord"><button id="pOwnB" class="co">Verstuur eigen antwoord</button></div>`;
    } else {
      const own = sec && sec.own;
      h = timer + bq + `<div class="pbtns">${g.subs.map((t, i) => i === own ? "" : `<button class="wc" data-ans="${i}">${esc(t)}</button>`).join("")}</div>`;
    }
  } else if (g.type === "me") {
    if (g.guesser === ME.id) h = timer + `<h2>Jij raadt!</h2>` + wait("Stel de anderen ja/nee-vragen om te ontdekken wie je bent. Kijk niet op hun telefoon!") + `<button id="pGive" class="ghost">Ik geef op</button>`;
    else { const c = S.sec["*"] || {}; h = timer + `<h2>Dit is het personage</h2>${c.img ? `<img class="pic" style="max-height:30vh" src="${esc(okImg(c.img))}" alt="">` : ""}<div class="word">${esc(c.c || "…")}</div><p class="msg" style="padding:0">Antwoord alleen met ja of nee. Raadt de speler het goed? Tik dan hieronder.</p><button id="pHit" class="co">Goed geraden! ✔</button>`; }
  } else if (g.type === "foto") {
    const q = `<div class="bcard" style="font-size:20px;padding:14px">${esc(g.q)}</div>`;
    if (g.st === "w") h = timer + q + `<p class="msg" style="padding:0">Maak een foto en kies hem hieronder. Hij wordt eerst klein gemaakt.</p><input id="pFoto" type="file" accept="image/*" capture="environment"><p class="small" style="padding:0">Je foto wordt klein gemaakt en naar het scherm en de andere spelers in deze ronde gestuurd. Het is niet opgeslagen. Zie <a href="privacy.html">privacy</a>.</p>`;
    else if (g.st === "v") { const own = sec && sec.own; h = timer + `<h2>Welke foto is het grappigst?</h2><div class="fotogrid">${g.subs.map((img, i) => i === own ? `<figure class="fotoself">Jouw foto</figure>` : `<button class="fotob" data-ans="${i}"><img src="${esc(okImg(img))}" alt="Foto ${i + 1}"></button>`).join("")}</div>`; }
    else h = wait("Kijk op het grote scherm voor de uitslag.");
  } else if (g.type === "cap") {
    const vis = g.kind === "p" ? `<img class="pic" style="max-height:26vh" src="${esc(okImg(g.vis))}" alt="">` : `<div class="picemo" style="font-size:90px">${esc(g.vis)}</div>`;
    if (g.st === "w") h = timer + vis + `<p class="msg" style="padding:0">Schrijf een grappig onderschrift.</p><input id="pFake" maxlength="80" placeholder="Jouw onderschrift" autocomplete="off"><button id="pBluff" class="co">Verstuur</button>`;
    else { const own = sec && sec.own; h = timer + vis + `<h2>Welk onderschrift is het leukst?</h2><div class="pbtns">${g.subs.map((t, i) => i === own ? "" : `<button class="wc" data-ans="${i}">${esc(t)}</button>`).join("")}</div>`; }
  } else if (g.type === "pin") {
    const t = S.pl.find(p => p.id === g.teller), tn = esc(t ? t.n : "Iemand"), q = `<div class="bcard" style="font-size:20px;padding:14px">${esc(g.q)}</div>`;
    if (g.st === "c") h = g.teller === ME.id ? timer + `<h2>Jouw vraag</h2>${q}<p class="msg" style="padding:0">Kies in het geheim wat je gaat doen:</p><div class="pbtns"><button class="o2" data-ans="0">Ik vertel de waarheid</button><button class="o0" data-ans="1">Ik ga liegen</button></div>` : timer + wait(`${tn} kiest in het geheim: waarheid of leugen…`);
    else if (g.st === "tell") h = g.teller === ME.id ? timer + `<h2>Vertel je verhaal!</h2>${q}<p class="msg" style="padding:0">Vertel het hardop. Probeer niet te lachen. Klaar? Tik hieronder.</p><button id="pFin" class="co">Ik ben klaar met vertellen</button>` : timer + wait(`${tn} vertelt… Luister goed!`);
    else h = g.teller === ME.id ? wait("De anderen stemmen nu: waar of gelogen?") : timer + `<h2>Is het waar?</h2>${q}<div class="pbtns"><button class="o2" data-ans="0">Waar</button><button class="o0" data-ans="1">Gelogen</button></div>`;
  } else if (g.type === "taboo") {
    if (g.describer === ME.id) { const c = sec || {}; h = timer + `<h2>Omschrijf dit woord</h2><div class="word">${esc(c.w || "…")}</div><p class="msg" style="padding:0">Zeg deze woorden niet:</p><div class="word" style="background:var(--co);color:#fff;font-size:22px">${(c.f || []).map(esc).join(" · ")}</div>${g.skips < 3 ? `<button id="pSkipW" class="ghost">Ander woord (${3 - g.skips} over)</button>` : ""}`; }
    else { const d = S.pl.find(p => p.id === g.describer); h = timer + wait(`${esc(d ? d.n : "Iemand")} omschrijft een woord. Raad het!`) + `<button id="pHit" class="co">Goed geraden! ✔</button>`; }
  } else if (g.type === "gossip") {
    if (g.st === "w") h = timer + `<h2>${esc(g.prompt)}</h2><p class="msg" style="padding:0">Niemand ziet je naam.</p><textarea id="pGossip" rows="3" maxlength="120" placeholder="Jouw feitje"></textarea><button id="pGossipB" class="co">Verstuur</button>`;
    else if (sec && sec.mine) h = wait("Dit feitje is van jou! Kijk maar onschuldig.");
    else h = timer + `<h2>Van wie is dit?</h2><div class="bcard" style="font-size:20px;padding:14px">${esc(g.fact)}</div><div class="pbtns">${S.pl.filter(p => p.ph).map(p => `<button data-who="${esc(p.id)}" style="background:${esc(p.c)}">${av(p)}${esc(p.n)}</button>`).join("")}</div>`;
  } else if (g.type === "nev") {
    h = timer + `<div class="bcard" style="font-size:22px">${esc(g.q)}</div><div class="pbtns"><button class="o0" data-ans="1">Ik wel (slok)</button><button class="o2" data-ans="0">Ik niet</button></div>`;
  } else if (g.type === "maj") {
    h = timer + `<h2>Wat kies je?</h2><div class="pbtns">${g.opts.map((o, i) => `<button class="o${i}" data-ans="${i}">${esc(o)}</button>`).join("")}</div><p class="small" style="text-align:center">De grootste groep neemt een slok.</p>`;
  } else if (g.type === "karaoke") {
    const sgp = S.pl.find(p => p.id === g.singer), me1 = g.singer === ME.id;
    if (g.st === "pick") h = me1 ? timer + `<h2>Kies je nummer</h2>
      <p class="step">1. Zoek een karaokevideo</p><input id="pKq" maxlength="60" placeholder="Artiest of titel" autocomplete="off"><button id="pKsearch" class="ghost">Zoek op YouTube ↗</button>
      <p class="step">2. Plak hier de link</p><input id="pKlink" placeholder="https://youtube.com/watch?v=…" autocomplete="off" inputmode="url">
      <details><summary class="small" style="cursor:pointer">Of: eigen tekst, tekstbestand of een liedje van ons</summary><div style="display:grid;gap:10px;margin-top:10px">
        <textarea id="pKlyr" rows="5" maxlength="3000" placeholder="Plak of typ hier de tekst"></textarea>
        <label class="small">Of laad een tekstbestand (.txt of .lrc)<input id="pKfile" type="file" accept=".txt,.lrc,text/plain"></label>
        <div class="pbtns">${LB.karaoke.map((d, i) => `<button class="ghost" data-demo="${i}">${esc(d.t)}</button>`).join("")}</div></div></details>
      <button id="pKmic" class="ghost">Microfoonbonus: uit</button><p class="small" style="margin:0">De microfoon meet alleen of je zingt, niet of het mooi klinkt. Muziek van de tv telt ook mee.</p>
      <button id="pKgo" class="co">Start! ▶</button>` : wait(`${esc(sgp ? sgp.n : "Iemand")} kiest een nummer…`);
    else if (g.st === "sing") h = me1 ? timer + `<h2>Zing maar!</h2><p class="msg" style="padding:0">${esc(g.title)}</p><button id="pKDone" class="co" style="min-height:96px;font-size:24px">Klaar ✔</button>` : wait(`${esc(sgp ? sgp.n : "Iemand")} zingt! Kijk op het scherm.`);
    else if (g.st === "v") h = me1 ? wait("De jury geeft sterren…") : timer + `<h2>Hoe zong ${esc(sgp ? sgp.n : "?")}?</h2><div class="pbtns">${[5, 4, 3, 2, 1].map(n => `<button class="o${5 - n < 4 ? 5 - n : 3}" data-ans="${n}">${"★".repeat(n)}</button>`).join("")}</div>`;
    else h = wait(g.res && g.res.skip ? "Er was geen nummer gekozen." : `Dat was ${esc(g.title || "")}! ${g.res ? fmt(g.res.pts) + " punten voor " + esc(sgp ? sgp.n : "?") + "." : ""}`) + vipNext;
  } else if (g.type === "dance") {
    if (g.st === "q") h = `<div class="dphone"><div id="dpMove" class="dpm"><div class="dnum">…</div></div><div id="dpSc" class="small" style="text-align:center"></div>
      <button id="pMotion" class="mi">Beweging aanzetten</button><button id="pTap" class="co" hidden style="min-height:140px;font-size:26px">Tik op de maat!</button></div>`;
    else h = wait(g.scores && g.scores[ME.id] != null ? `Jouw score: ${g.scores[ME.id]}%` : "Ronde voorbij.") + vipNext;
  } else if (g.type === "kings") {
    const cur = S.pl.find(p => p.id === g.order[g.turn]);
    h = (g.card ? `<div class="bcard" style="font-size:18px;padding:12px"><b>${esc(g.card.r)}${esc(g.card.s)}</b> ${esc(g.last)}: ${esc(g.rule)}</div>` : "") +
      (g.st === "over" ? wait("Alle kaarten zijn op!") : g.order[g.turn] === ME.id ? `<button id="pDraw" class="co" style="min-height:120px;font-size:28px">Trek een kaart</button>` : wait(`${esc(cur ? cur.n : "Iemand")} is aan de beurt.`) + (vip ? `<button id="pDraw" class="ghost">Trek voor ${esc(cur ? cur.n : "?")}</button>` : ""));
  } else if (g.type === "cats") {
    const cur = S.pl.find(p => p.id === g.cur);
    h = timer + `<h2>${esc(g.cat)}</h2>` + (g.cur === ME.id ? `<p class="msg" style="padding:0">Jij bent aan de beurt! Noem iets uit deze categorie.</p><button id="pCatOk" class="co" style="min-height:96px;font-size:24px">Gedaan ✔</button><button id="pCatPass" class="ghost">Weet ik niet</button>` : wait(`${esc(cur ? cur.n : "Iemand")} is aan de beurt…`));
  } else if (g.type === "tod") {
    const cur = S.pl.find(p => p.id === g.cur);
    h = g.cur === ME.id ? timer + `<h2>Jij bent aan de beurt</h2><div class="bcard" style="font-size:20px;padding:14px">${esc(g.q)}</div><div class="pbtns"><button class="o2" data-ans="0">Ik antwoord eerlijk</button><button class="o0" data-ans="1">Ik neem een slok</button></div>` : wait(`${esc(cur ? cur.n : "Iemand")} is aan de beurt…`);
  } else if (g.type === "quiz" || g.type === "pic") {
    h = timer + `<h2>${esc(g.q)}</h2><div class="pbtns">${g.opts.map((o, i) => `<button class="o${i}" data-ans="${i}"><span class="big" style="font-size:28px">${SH[i]}</span>${esc(o)}</button>`).join("")}</div>`;
  } else if (g.type === "hits") {
    h = timer + `<h2>${esc(g.song.t)}</h2><p class="msg" style="padding:0">${esc(g.song.a)}</p><div class="yr" id="yv">1990</div>
      <input type="range" id="yr" min="1940" max="${new Date().getFullYear()}" value="1990" aria-label="Jaartal">
      <div class="ctrl"><button class="ghost" data-y="-1">−1</button><button class="ghost" data-y="1">+1</button></div>
      <button id="pYear" class="co">Dit jaar!</button>`;
  } else if (g.type === "est") {
    h = timer + `<h2>${esc(g.q)}</h2><input id="pNum" inputmode="decimal" placeholder="Jouw schatting${g.unit ? " in " + esc(g.unit) : ""}" autocomplete="off"><button id="pEst" class="co">Verstuur</button>`;
  } else if (g.type === "who" || g.type === "wmd") {
    h = timer + `<h2>${esc(g.q)}</h2><div class="pbtns">${S.pl.filter(p => p.ph).map(p => `<button data-who="${esc(p.id)}" style="background:${esc(p.c)}">${av(p)}${esc(p.n)}</button>`).join("")}</div>`;
  } else if (g.type === "bluff" && g.st === "w") {
    h = timer + `<h2>${esc(g.q)}</h2>${fb ? `<p class="err">${esc(fb)}</p>` : ""}<input id="pFake" maxlength="50" placeholder="Jouw nep-antwoord" autocomplete="off"><button id="pBluff" class="co">Verstuur</button>`;
  } else if (g.type === "bluff" && g.st === "v") {
    const mine = g.opts.map((o, i) => o.by.includes(ME.id) ? -1 : i).filter(i => i >= 0);
    h = timer + `<h2>Welke is echt?</h2><div class="pbtns">${mine.map(i => `<button class="o${i % 4}" data-ans="${i}">${esc(g.opts[i].t)}</button>`).join("")}</div>`;
    if (!mine.length) h = wait("Iedereen had hetzelfde als jij. Even wachten…");
  } else if (g.type === "draw" && g.st === "d") {
    if (g.drawer === ME.id) {
      h = timer + `<div class="word">${esc(sec ? sec.word : "…")}</div>
        <canvas id="pad" class="pad" width="800" height="600"></canvas>
        <div class="cols">${["#000000", "#ff3b30", "#ff9500", "#ffcc00", "#34c759", "#007aff", "#af52de", "#8e5a2b", "#ffffff"].map((c, i) => `<button data-col="${c}" class="${i ? "" : "sel"}" style="background:${c}" aria-label="Kleur"></button>`).join("")}</div>
        <div class="ctrl"><button class="ghost" data-w="6">Dun</button><button class="ghost" data-w="16">Dik</button><button class="ghost" data-w="40">Gum</button><button id="pClear" class="ghost">Wissen</button>${(g.skips || 0) < 2 && !g.ok.length ? `<button id="pSkip" class="ghost">Ander woord</button>` : ""}</div>`;
    } else if (g.ok.includes(ME.id)) {
      h = timer + wait("Goed geraden! Kijk hoe de rest worstelt.");
    } else {
      h = timer + `<h2>Wat wordt er getekend?</h2>${fb ? `<p class="err">${esc(fb)}</p>` : ""}<input id="pGuess" maxlength="30" placeholder="Jouw gok" autocomplete="off" autocapitalize="off"><button id="pGuessB" class="co">Raad!</button>`;
    }
  } else h = wait("Kijk op het scherm.");
  if (vip && g) h += `<button id="pStop" class="ghost" style="margin-top:20px">Spel stoppen (terug naar menu)</button>`;
  if (vip) h += hostPhone();
  const main = $(".main");
  const prevInput = main && main.querySelector("input:not([type=range])");
  if (g && (g.type === "quiz" || g.type === "pic") && g.st === "rev") h += bonPhone(g);
  const keep = prevInput && document.activeElement === prevInput ? prevInput.value : null;
  app.innerHTML = `<div class="ph"><div class="bar1">${av(me)}<span class="nm">${esc(me.n)}${vip ? " ★" : ""}</span><span class="pts">${fmt(me.s)}</span>${THEME_BTN()}</div><div class="main">${h}</div><div class="reabar" aria-label="Reageer met een emoji">${REACTS.map(e => `<button class="rebtn" data-re="${e}" aria-label="Stuur ${e}">${e}</button>`).join("")}</div></div>`;
  if (g && g.type === "draw" && g.st === "d" && g.drawer === ME.id) setupPad();
  const inp = $(".main input:not([type=range])");
  if (inp) { if (keep != null) inp.value = keep; if (fb || keep != null) { inp.focus(); inp.select(); } }
}

// tekenen op telefoon
let memTaps = [];
let pen = { c: "#000000", w: 6 }, sid = 0, buf = null, flushT, myInk = [], myInkKey = "";
function setupPad() {
  const cv = $("#pad"); const ctx = cv.getContext("2d");
  const k = S.g.i + "|" + (S.sec[ME.id] && S.sec[ME.id].word);
  if (k !== myInkKey) { myInkKey = k; myInk = []; }
  ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, 800, 600); ctx.lineCap = ctx.lineJoin = "round";
  myInk.forEach(s => { ctx.strokeStyle = s.c; ctx.lineWidth = s.w; ctx.beginPath(); ctx.moveTo(s.p[0] * 800, s.p[1] * 600); for (let i = 0; i < s.p.length; i += 2) ctx.lineTo(s.p[i] * 800 + (i ? 0 : .1), s.p[i + 1] * 600); ctx.stroke(); });
  let mine = null;
  let last = null;
  const pos = e => { const r = cv.getBoundingClientRect(); return [Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)), Math.min(1, Math.max(0, (e.clientY - r.top) / r.height))]; };
  const flush = () => { if (buf && buf.p.length) { pnet.send({ t: "ink", pid: ME.id, s: buf }); const l = buf.p.slice(-2); buf = { id: buf.id, c: buf.c, w: buf.w, p: [] }; buf.last = l; } };
  cv.onpointerdown = e => { e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (err) {} const p = pos(e); last = p; sid++; buf = { id: ME.id + sid, c: pen.c, w: pen.w, p: [+p[0].toFixed(4), +p[1].toFixed(4)] }; mine = { c: pen.c, w: pen.w, p: [p[0], p[1]] }; myInk.push(mine); ctx.strokeStyle = pen.c; ctx.lineWidth = pen.w; ctx.beginPath(); ctx.moveTo(p[0] * 800, p[1] * 600); ctx.lineTo(p[0] * 800 + .1, p[1] * 600); ctx.stroke(); clearInterval(flushT); flushT = setInterval(flush, 100); };
  cv.onpointermove = e => { if (!last || !buf) return; const p = pos(e); ctx.strokeStyle = buf.c; ctx.lineWidth = buf.w; ctx.beginPath(); ctx.moveTo(last[0] * 800, last[1] * 600); ctx.lineTo(p[0] * 800, p[1] * 600); ctx.stroke(); last = p; buf.p.push(+p[0].toFixed(4), +p[1].toFixed(4)); mine && mine.p.push(p[0], p[1]); };
  const up = () => { if (!last) return; last = null; flush(); clearInterval(flushT); buf = null; };
  cv.onpointerup = up; cv.onpointercancel = up; cv.onpointerleave = up;
}

// Microfoon (optionele stemscore) en bewegingssensor
const Mic = {
  an: null, rms: [], iv: 0, s: null, c: null,
  async on() { try { const s = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false } }); const c = new (window.AudioContext || window.webkitAudioContext)(); const an = c.createAnalyser(); an.fftSize = 1024; c.createMediaStreamSource(s).connect(an); this.s = s; this.c = c; this.an = an; return true; } catch (e) { return false; } },
  off() { try { this.s.getTracks().forEach(t => t.stop()); this.c.close(); } catch (e) {} this.an = null; clearInterval(this.iv); },
  begin() { this.rms = []; clearInterval(this.iv); if (!this.an) return; const buf = new Float32Array(this.an.fftSize); this.iv = setInterval(() => { this.an.getFloatTimeDomainData(buf); let s = 0; for (let i = 0; i < buf.length; i++) s += buf[i] * buf[i]; this.rms.push(Math.sqrt(s / buf.length)); }, 100); },
  end() { clearInterval(this.iv); const r = this.rms; if (!this.an || r.length < 10) return null; const so = [...r].sort((a, b) => a - b), thr = Math.max(.015, so[Math.floor(so.length * .1)] * 2.5); const out = Math.round(Math.min(100, r.filter(x => x > thr).length / r.length * 110)); this.off(); return out; }
};
const Dance = {
  on: false, seen: false, buf: [], taps: [], key: "", iv: 0,
  h(e) { const a = e.acceleration; let m; if (a && a.x != null) m = Math.hypot(a.x || 0, a.y || 0, a.z || 0); else { const g = e.accelerationIncludingGravity; if (!g) return; m = Math.abs(Math.hypot(g.x || 0, g.y || 0, g.z || 0) - 9.81); } Dance.seen = true; Dance.buf.push([now(), m]); if (Dance.buf.length > 900) Dance.buf.shift(); },
  async enable() { try { if (typeof DeviceMotionEvent !== "undefined" && DeviceMotionEvent.requestPermission) { if ((await DeviceMotionEvent.requestPermission()) !== "granted") return false; } if (!this.on) { addEventListener("devicemotion", this.h); this.on = true; } return typeof DeviceMotionEvent !== "undefined"; } catch (e) { return false; } },
  score(def, m, taps) {
    if (!Dance.seen) { if (def.hi < 1) return taps === 0 ? 100 : Math.max(0, 60 - taps * 20); return taps >= 3 ? 95 : taps === 2 ? 75 : taps === 1 ? 45 : 5; }
    const dist = m < def.lo ? def.lo - m : m > def.hi ? m - def.hi : 0;
    return Math.max(0, Math.round(100 - 100 * dist / (def.lo * .6 + 1.5)));
  },
  run(g, endLocal) {
    clearInterval(this.iv); const start = endLocal - g.dur, bt = g.beat, n = g.moves.length, scores = [], lag = 250; let sent = false;
    this.iv = setInterval(() => {
      const t = now() - start, mv = document.getElementById("dpMove"), tp = document.getElementById("pTap");
      if (tp) tp.hidden = Dance.seen;
      const mi = Math.floor((t - g.lead * bt) / (2 * bt));
      if (mv) { if (t < g.lead * bt) mv.innerHTML = `<div class="dnum">${g.lead - Math.floor(t / bt)}</div>`; else if (mi < n) { const m = LB.moves[g.moves[mi]]; mv.innerHTML = `<div class="demo-e">${m.e}</div><div class="dname">${esc(m.n)}</div>`; } else mv.innerHTML = `<div class="dname">Klaar!</div>`; }
      while (scores.length < n && t > g.lead * bt + (scores.length + 1) * 2 * bt + lag) {
        const i = scores.length, a = start + g.lead * bt + i * 2 * bt + lag, b = a + 2 * bt;
        const sm = Dance.buf.filter(x => x[0] >= a && x[0] < b).map(x => x[1]), m = sm.length ? sm.reduce((x, y) => x + y, 0) / sm.length : 0;
        scores.push(Dance.score(LB.moves[g.moves[i]], m, Dance.taps.filter(x => x >= a && x < b).length));
        const sc = document.getElementById("dpSc"); if (sc) sc.textContent = `Vorige beweging: ${scores[i]}%`;
      }
      if (!sent && scores.length >= n) { sent = true; clearInterval(this.iv); send("dance", scores); }
    }, 80);
  }
};
function phoneHooks() {
  const g = S && S.g; if (!g || !ME) return;
  const key = g.type === "dance" && g.st === "q" ? "d" + g.gid + g.i : g.type === "karaoke" && g.st === "sing" && g.singer === ME.id ? "k" + g.gid + g.i : "";
  if (key === Dance.key) return;
  Dance.key = key; clearInterval(Dance.iv);
  if (key[0] === "d") { Dance.taps = []; Dance.run(g, localEnd); }
  if (key[0] === "k") Mic.begin();
}
app.addEventListener("change", e => {
  if (H || !ME || !S || e.target.id !== "pFoto" || !e.target.files[0]) return;
  const inp = e.target; inp.disabled = true;
  shrink(inp.files[0], 360).then(img => { if (!img) { inp.disabled = false; return toast("Die foto kon niet worden gelezen."); } send("ans", img); toast("Foto verstuurd!"); });
});
app.addEventListener("change", e => {
  if (H || e.target.id !== "pKfile" || !e.target.files[0]) return;
  const f = e.target.files[0]; if (f.size > 200000) return toast("Dat bestand is te groot.");
  const r = new FileReader(); r.onload = () => { $("#pKlyr").value = String(r.result).replace(/\[\d+:\d+(?:[.:]\d+)?\]/g, "").replace(/\[[a-z]+:[^\]]*\]/gi, "").trim().slice(0, 3000); }; r.readAsText(f);
});
// Spelleider-telefoon: host-instellingen (dezelfde acties als op de tv, via hostOp)
function hostPhone() {
  if (!pHost) return `<div class="vip" style="margin-top:14px"><button id="pHostOpen" class="ghost">Host-instellingen ★</button> <button id="pBord" class="ghost">Bordspellen bijhouden</button></div>`;
  const kick = S.kick || {}, off = S.off || {}, lobby = !S.g;
  return `<div class="vip hostp" style="margin-top:14px;text-align:left">
    <div class="hph"><b>Host-instellingen ★</b><button id="pHostClose" class="ghost sm">Sluiten</button></div>
    <p class="small" style="margin:8px 0"><button id="pBord" class="ghost">Bordspellen bijhouden</button></p>
    <h3 class="small" style="margin:12px 0 4px">Welke spellen</h3>
    ${GROUPS.map(x => `<p class="small" style="margin:8px 0 2px"><b>${x.n}</b></p>${x.g.map(k => `<label class="hchk"><input type="checkbox" data-hoff="${k}" ${off[k] ? "" : "checked"}> ${esc(GAMES[k].n)}</label>`).join("")}`).join("")}
    <h3 class="small" style="margin:12px 0 4px">Spelers</h3>
    ${S.pl.map(p => `<div class="hrow"><span class="hnm">${esc(p.n)}${p.ph ? "" : " <span class='small'>(zonder telefoon)</span>"}</span>
      <input data-prn="${esc(p.id)}" value="${esc(pDraft[p.id] !== undefined ? pDraft[p.id] : p.n)}" maxlength="16" aria-label="Naam of bijnaam">
      <button class="ghost sm" data-hop="rename" data-id="${esc(p.id)}">Bewaar</button>
      <input type="number" min="0" data-psc="${esc(p.id)}" value="${p.s || 0}" aria-label="Score"><button class="ghost sm" data-hop="score" data-id="${esc(p.id)}">Zet score</button>
      ${p.id !== S.vip && (p.ph ? lobby : true) ? `<button class="ghost sm" data-hop="kick" data-id="${esc(p.id)}">Verwijder</button>` : ""}</div>`).join("")}
    <div class="hrow"><input id="pAdd" placeholder="Naam zonder telefoon" maxlength="16"><button class="ghost sm" data-hop="add">Voeg toe</button></div>
    ${Object.keys(kick).length ? `<h3 class="small" style="margin:12px 0 4px">Uit de kamer gezet</h3>${Object.entries(kick).map(([id, n]) => `<div class="hrow"><span class="hnm">${esc(n)}</span><button class="ghost sm" data-hop="unkick" data-id="${esc(id)}">Terugzetten</button></div>`).join("")}` : ""}
    <h3 class="small" style="margin:12px 0 4px">Tijd per ronde</h3>
    <div class="hrow">${[["Kort", 0.6], ["Normaal", 1], ["Lang", 1.6]].map(([n, f]) => `<button class="${(S.tf || 1) === f ? "co" : "ghost"} sm" data-hop="tf" data-f="${f}">${n}</button>`).join("")}</div>
    ${S.g && S.tl ? `<div class="hrow"><button class="ghost sm" data-hop="skip">Sla dit spel over</button></div>` : ""}
    ${S.g ? `<div class="hrow"><button class="ghost sm" data-hop="pause">${S.pz ? "Verder gaan ▶" : "Pauze ⏸"}</button></div>` : ""}
    ${S.tl ? tourPhone() : ""}
  </div>`;
}
function tourPhone() {
  const t = S.tl, up = t.list.map((k, j) => j).filter(j => j > t.idx);
  if (!up.length) return "";
  return `<h3 class="small" style="margin:12px 0 4px">Volgende spellen in het toernooi</h3>${up.map(j => `<div class="hrow"><span class="hnm">${j - t.idx}. ${esc(GAMES[t.list[j]].n)}</span><button class="ghost sm" data-hop="tu" data-i="${j}" data-d="-1" ${j > t.idx + 1 ? "" : "disabled"} aria-label="Omhoog">↑</button><button class="ghost sm" data-hop="tu" data-i="${j}" data-d="1" ${j < t.list.length - 1 ? "" : "disabled"} aria-label="Omlaag">↓</button><button class="ghost sm" data-hop="tu" data-i="${j}" data-x="x" aria-label="Schrap">✕</button></div>`).join("")}`;
}
function hostPhoneClick(b) {
  const d = b.dataset, id = d.id;
  if (d.hop === "rename") { if (!(id in pDraft)) return; const v = pDraft[id].trim(); delete pDraft[id]; return send("hset", { op: "rename", id, n: v }); }
  if (d.hop === "score") { const inp = [...document.querySelectorAll("input[data-psc]")].find(i => i.dataset.psc === id); return send("hset", { op: "score", id, s: inp ? inp.value : 0 }); }
  if (d.hop === "add") { const v = (($("#pAdd") || {}).value || "").trim(); if (v) send("hset", { op: "add", n: v }); return; }
  if (d.hop === "kick") return send("hset", { op: "kick", id });
  if (d.hop === "unkick") return send("hset", { op: "unkick", id });
  if (d.hop === "tf") return send("hset", { op: "tf", f: +d.f });
  if (d.hop === "tu") return send("hset", { op: "tu", i: +d.i, d: +d.d || 0, x: d.x || "" });
  if (d.hop === "skip") return send("hset", { op: "skip" });
  if (d.hop === "pause") return send("pause", {});}
app.addEventListener("input", e => { const t = e.target; if (!H && t.dataset && t.dataset.prn) pDraft[t.dataset.prn] = t.value; });
app.addEventListener("change", e => { const t = e.target; if (H || !S || !t.dataset || !t.dataset.hoff) return; send("hset", { op: "off", k: t.dataset.hoff, on: t.checked }); });

// telefoon klikken
app.addEventListener("click", e => {
  if (H || !ME) return;
  const b = e.target.closest("button"); if (!b) return;
  if (b.dataset.re) { if (S) { ac(); send("re", b.dataset.re); } return; }
  if (b.id === "pBack") { st("lb_me").removeItem("lb_me"); location.href = location.pathname + (LOCAL ? "?local" : ""); return; }
  if (!S) return;
  if (b.dataset.start) return send("start", b.dataset.start);
  if (b.dataset.cat) return send("cat", b.dataset.cat);
  if (b.dataset.mode) return send("mode", b.dataset.mode);
  if (b.id === "pGo") return send("go");
  if (b.id === "pBord") return window.open(bordUrl(ME.code), "_blank");
  if (b.id === "pBordSp") return window.open(bordUrl(ME.code, ME.n), "_blank");
  if (b.id === "pHostOpen" || b.id === "pHostClose") { pHost = b.id === "pHostOpen"; return renderPhone(); }
  if (b.dataset.hop) return hostPhoneClick(b);
  if (b.id === "pTour") return send("tour");
  if (b.id === "pTourEnd") return send("tourend");
  if (b.id === "pFin") { b.disabled = true; return send("fin"); }
  if (b.id === "pSkipW") return send("skip");
  if (b.id === "pDraw") return send("draw");
  if (b.id === "pCatOk") return send("ok");
  if (b.id === "pCatPass") { b.disabled = true; return send("pass"); }
  if (b.id === "pGossipB") { const v = $("#pGossip").value.trim(); if (!v) return toast("Schrijf eerst iets!"); b.disabled = true; return send("ans", v); }
  if (b.id === "pHit") { b.disabled = true; return send("hit"); }
  if (b.id === "pGive") { b.disabled = true; return send("giveup"); }
  if (b.id === "pStoryB") { const v = $("#pStory").value.trim(); if (!v) return toast("Schrijf eerst iets!"); b.disabled = true; return send("ans", v); }
  if (b.id === "pOwnB") { const v = $("#pOwn").value.trim(); if (!v) return toast("Schrijf eerst iets!"); b.disabled = true; return send("ans", v); }
  if (b.dataset.pad != null) {
    memTaps.push(+b.dataset.pad); const d = $("#mdots"); if (d) d.textContent = "●".repeat(memTaps.length) + "○".repeat(Math.max(0, S.g.len - memTaps.length));
    if (memTaps.length >= S.g.len) { document.querySelectorAll("[data-pad]").forEach(x => x.disabled = true); send("ans", memTaps.join("")); }
    return;
  }
  if (b.id === "pKsearch") { const q = ($("#pKq").value.trim() || "") + " karaoke"; window.open("https://www.youtube.com/results?search_query=" + encodeURIComponent(q.trim()), "_blank", "noopener"); return; }
  if (b.id === "pKmic") { if (Mic.an) { Mic.off(); b.textContent = "Microfoonbonus: uit"; } else Mic.on().then(ok => { b.textContent = ok ? "Microfoonbonus: aan" : "Microfoon niet beschikbaar"; }); return; }
  if (b.id === "pKgo") { const vid = $("#pKlink").value.trim(), lyr = $("#pKlyr").value.trim(); if (!ytId(vid) && !lyr) return toast("Plak een YouTube-link of typ eerst een tekst."); b.disabled = true; return send("song", { vid, lyrics: lyr, title: $("#pKq").value.trim() }); }
  if (b.dataset.demo != null) { document.querySelectorAll("[data-demo]").forEach(x => x.disabled = true); return send("song", { demo: +b.dataset.demo }); }
  if (b.id === "pKDone") { b.disabled = true; return send("kdone", Mic.end()); }
  if (b.id === "pMotion") { Dance.enable().then(ok => { b.textContent = ok ? "Beweging staat aan ✔" : "Geen sensor: tik mee op de maat"; b.disabled = true; }); return; }
  if (b.id === "pTap") { Dance.taps.push(now()); return; }
  if (b.id === "pNext") return send("next");
  if (b.id === "pJamB") {
    const u = ($("#pJam").value || "").trim();
    if (!/^https:\/\/(open\.spotify\.com|spotify\.link)\//.test(u)) return toast("Dat lijkt geen Spotify-link. Die begint met https://open.spotify.com/ of https://spotify.link/");
    toast("Link verstuurd naar de tv");
    return send("jam", u);
  }
  if (b.id === "pStop") { if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = "Zeker? Tik nog eens"; return; } return send("stop"); }
  if (b.id === "pRoll") { b.disabled = true; return send("roll"); }
  if (b.dataset.ans != null) { b.classList.add("sel"); document.querySelectorAll("[data-ans]").forEach(x => x.disabled = true); return send("ans", +b.dataset.ans); }
  if (b.dataset.who) { document.querySelectorAll("[data-who]").forEach(x => x.disabled = true); return send("ans", b.dataset.who); }
  if (b.dataset.y) { const r = $("#yr"); r.value = +r.value + +b.dataset.y; $("#yv").textContent = r.value; return; }
  if (b.id === "pYear") { b.disabled = true; return send("ans", +$("#yr").value); }
  if (b.id === "pEst") { const v = $("#pNum").value.trim().replace(/\./g, "").replace(",", "."); if (v === "" || !isFinite(+v)) return toast("Vul een getal in"); b.disabled = true; return send("ans", +v); }
  if (b.id === "pBluff") { const v = $("#pFake").value.trim(); if (!v) return toast("Verzin eerst iets!"); b.disabled = true; return send("ans", v); }
  if (b.id === "pGuessB") { const i = $("#pGuess"); const v = i.value.trim(); if (!v) return; send("guess", v); i.value = ""; i.focus(); return; }
  if (b.dataset.col) { pen.c = b.dataset.col; if (pen.w === 40) pen.w = 6; document.querySelectorAll("[data-col]").forEach(x => x.classList.toggle("sel", x === b)); return; }
  if (b.dataset.w) { pen.w = +b.dataset.w; if (pen.w === 40) pen.c = "#ffffff"; return; }
  if (b.id === "pClear") { myInk = []; const cv = $("#pad"); const c = cv.getContext("2d"); c.fillStyle = "#fff"; c.fillRect(0, 0, 800, 600); return send("clear"); }
  if (b.id === "pSkip") return send("skip");
});
app.addEventListener("input", e => { if (!H && e.target.id === "yr") $("#yv").textContent = e.target.value; });
app.addEventListener("keydown", e => {
  if (H || !ME || e.key !== "Enter") return;
  const map = { pGuess: "pGuessB", pFake: "pBluff", pNum: "pEst", pOwn: "pOwnB" };
  const b = map[e.target.id] && document.getElementById(map[e.target.id]); if (b) { e.preventDefault(); b.click(); }
});

// =====================================================================
// PROEFMODUS: nepspelers (bots) en een scherm op één telefoon
// =====================================================================
let botFor = "";
const rnd = a => a[Math.floor(Math.random() * a.length)];
function botLoop() {
  setInterval(() => {
    if (!S || lastKey === botFor) return;
    botFor = lastKey; const k = lastKey;
    setTimeout(() => { if (lastKey === k) botAct(); }, 1200 + Math.random() * 4500);
  }, 600);
}
function botAct() {
  const g = S && S.g; if (!g) return;
  const q = s => document.querySelector(s), qa = s => [...document.querySelectorAll(s)].filter(x => !x.disabled);
  let el;
  if ((el = q("#pRoll:not(.ghost)"))) return el.click();
  if (g.type === "dance" && g.st === "q") { return void setTimeout(() => send("dance", g.moves.map(() => 40 + Math.floor(Math.random() * 55))), Math.max(0, localEnd - now() - 1800)); }
  if (g.type === "karaoke" && g.st === "pick" && (el = q("[data-demo]"))) return el.click();
  if (g.type === "karaoke" && g.st === "sing" && (el = q("#pKDone"))) return void setTimeout(() => el.isConnected && el.click(), 6000);
  if (g.type === "mem" && qa("[data-pad]").length) { for (let i = 0; i < g.len; i++) rnd(qa("[data-pad]")).click(); return; }
  if ((el = rnd(qa("[data-ans]")))) return el.click();
  if ((el = rnd(qa("[data-who]")))) return el.click();
  if ((el = q("#yr"))) { el.value = 1965 + Math.floor(Math.random() * 55); el.dispatchEvent(new Event("input", { bubbles: true })); return q("#pYear").click(); }
  if ((el = q("#pNum"))) { el.value = String(Math.floor(Math.random() * 3000)); return q("#pEst").click(); }
  if ((el = q("#pFake"))) { el.value = rnd(["de koning", "een pinguïn", "drie dagen", "banaan", "Frankrijk", "zeventien"]); return q("#pBluff").click(); }
  if ((el = q("#pStory"))) { el.value = rnd(["Toen begon de hond opeens te zingen.", "Niemand durfde nog iets te zeggen.", "Het bleek de buurman te zijn.", "Ze namen snel de benen naar de keuken."]); return q("#pStoryB").click(); }
  if ((el = q("#pGuess"))) { el.value = rnd(["huis", "boom", "auto", "hond"]); return q("#pGuessB").click(); }
  if ((el = q("#pad"))) {
    const r = el.getBoundingClientRect(), pt = (x, y, t) => el.dispatchEvent(new PointerEvent(t, { pointerId: 7, clientX: r.left + x * r.width, clientY: r.top + y * r.height, bubbles: true }));
    pt(.2, .3, "pointerdown"); for (let i = 1; i <= 12; i++) pt(.2 + i * .05, .3 + Math.sin(i) * .2, "pointermove"); pt(.8, .5, "pointerup"); return;
  }
  if ((el = q("#pHit")) && Math.random() < .5) return el.click();
  if ((el = q("#pGive")) && Math.random() < .3) return el.click();
}
function demoHome() {
  const code = genCode(), n = Math.max(1, Math.min(5, +qs.get("bots") || 3)), names = ["Bram", "Sanne", "Daan", "Fleur", "Jip"];
  const base = location.pathname + "?local&demo=1";
  app.innerHTML = `<div class="demo"><div class="dbar"><b>Proefmodus</b>
    <span class="dtabs"><button id="tTv" class="sel">Scherm</button><button id="tPh">Mijn telefoon</button></span>
    <label class="small">Nepspelers <select id="dBots">${[1, 2, 3, 4, 5].map(i => `<option ${i === n ? "selected" : ""}>${i}</option>`).join("")}</select></label>
    <button id="dRe" class="ghost">Opnieuw</button><a class="small" href="${location.pathname}">Sluiten</a></div>
    <div class="dwrap" id="dwrap" data-tab="tv"><iframe class="dtv" id="fTv" title="Tv-scherm" allow="autoplay"></iframe><iframe class="dph" id="fPh" title="Mijn telefoon"></iframe></div>
    <div class="dbots" id="dbots"></div>
    <p class="small dnote">Jij bent speler 1 en spelleider (★). De nepspelers doen vanzelf mee en geven willekeurige antwoorden. Hoor je geen geluid? Tik één keer op het scherm.</p></div>`;
  $("#fTv").src = base + "&host=" + code;
  setTimeout(() => { $("#fPh").src = base + "&c=" + code + "&pid=human&name=Jij"; }, 900);
  for (let i = 0; i < n; i++) setTimeout(() => { const f = document.createElement("iframe"); f.title = "Nepspeler"; f.src = base + "&c=" + code + "&bot=1&pid=bot" + i + "&name=" + encodeURIComponent(names[i]); $("#dbots").appendChild(f); }, 1800 + i * 500);
  const tab = t => { $("#dwrap").dataset.tab = t; $("#tTv").classList.toggle("sel", t === "tv"); $("#tPh").classList.toggle("sel", t === "ph"); };
  $("#tTv").onclick = () => tab("tv"); $("#tPh").onclick = () => tab("ph");
  $("#dBots").onchange = e => { location.search = "?demo&local&bots=" + e.target.value; };
  $("#dRe").onclick = () => location.reload();
}

// =====================================================================
// START
// =====================================================================
function home() {
  if (DEMO) {
    const c = (qs.get("c") || "").toUpperCase();
    if (qs.get("host")) return startHost(false);
    if (qs.get("pid") && c) return startPlayer(c, qs.get("name") || "Speler");
    return demoHome();
  }
  const code = (qs.get("c") || "").toUpperCase().replace(/[^A-Z]/g, "").slice(0, 4);
  if (code && qs.get("pid") && qs.get("name")) return startPlayer(code, qs.get("name").slice(0, 16));
  const me = load("lb_me");
  const old = load("lb_host");
  const canResume = old && now() - old.saved < 12 * 3600e3;
  const joinCard = `<form class="card" id="fJoin"><h2>${LB.t("joinTitle")}</h2>
      <label class="small" for="jc">${LB.t("codeLabel")}</label><input id="jc" maxlength="4" autocomplete="off" autocapitalize="characters" value="${esc(code || (me && now() - me.t < 12 * 3600e3 ? me.code : ""))}" style="text-transform:uppercase;letter-spacing:6px;font-size:26px">
      <label class="small" for="jn">${LB.t("nameLabel")}</label><input id="jn" maxlength="16" autocomplete="nickname" value="${esc(me ? me.n : "")}">
      <button class="co" type="submit">${LB.t("join")}</button><p class="err" id="jerr"></p></form>`;
  const hostCard = `<div class="card"><h2>${LB.t("hostTitle")}</h2><p class="small">${LB.t("hostText")}</p>
      <button id="hNew">${LB.t("newGame")}</button><button id="hBord" class="ghost">${LB.t("boardGames")}</button>${canResume ? `<button id="hRes" class="ghost">${LB.t("resume", { code: esc(old.code) })}</button>` : ""}</div>`;
  const NAMES = ["Slimme Uil", "Gekke Gans", "Vrolijke Vos", "Dappere Das", "Lieve Lama", "Stoere Stier", "Snelle Slak", "Koele Kikker", "Grappige Giraf", "Blije Beer", "Wilde Wolf", "Zachte Zebra"];
  if (code) {
    const sugg = me && me.n ? me.n : rnd(NAMES);
    app.innerHTML = `<section class="home"><span class="hometh">${THEME_BTN()}</span><img class="brand-mark" src="icons/icon.svg" alt="" width="96" height="96"><h1 class="logo">Spelbende</h1>
      <form class="card bigjoin" id="fJoin"><h2>${LB.t("joinHi")}</h2><p class="small">${LB.t("joinFor", { code: esc(code) })}</p>
      <label for="jn" class="step">${LB.t("askName")}</label>
      <input id="jn" maxlength="16" autocomplete="nickname" value="${esc(sugg)}">
      <input id="jc" type="hidden" value="${esc(code)}">
      <button class="co bigbtn" type="submit">${LB.t("join")}</button><p class="err" id="jerr"></p>
      <p class="small"><a href="${location.pathname}" style="color:var(--mut)">${LB.t("wrongCode")}</a></p></form></section>`;
    const jn = $("#jn"); jn.onfocus = () => jn.select();
    $("#fJoin").onsubmit = e => { e.preventDefault(); const n = jn.value.trim(); if (!n) return $("#jerr").textContent = LB.t("enterName"); startPlayer(code, n.slice(0, 16)); };
    if (me && me.code === code && me.n && now() - me.t < 12 * 3600e3) startPlayer(code, me.n);
    return;
  }
  app.innerHTML = `<section class="home"><span class="hometh">${THEME_BTN()}</span><img class="brand-mark" src="icons/icon.svg" alt="" width="96" height="96"><h1 class="logo">Spelbende</h1>
    <p class="tag">${LB.t("tag")}</p>
    <div class="choice">${code ? joinCard + hostCard : hostCard + joinCard}</div>
    <a class="card" href="bordspel.html" style="display:block;text-decoration:none;color:inherit;margin:16px auto;max-width:520px;text-align:center;border:2px solid #ffd23f"><h2 style="margin:4px 0">🎲 ${LB.t("boardGames")}</h2><p class="small" style="margin:4px 0">${LB.t("bordDesc")}</p></a>
    <p><button id="hDemo" class="ghost">${LB.t("demo")}</button></p>
    <div class="games">${Object.values(GAMES).map(g => `<span>${g.n}</span>`).join("")}</div>
    <p class="small">${LB.t("footer")}</p>
    ${LB.prefsHtml()}</section>`;
  LB.wirePrefs(app, home);
  $("#hNew").onclick = () => startHost(false);
  $("#hBord").onclick = () => { location.href = new URL("bordspel.html", location.href).href; };
  $("#hDemo").onclick = () => { location.href = location.pathname + "?demo&local"; };
  if ($("#hRes")) $("#hRes").onclick = () => startHost(true);
  $("#fJoin").onsubmit = e => {
    e.preventDefault();
    const c = $("#jc").value.toUpperCase().replace(/[^A-Z]/g, ""), n = $("#jn").value.trim();
    if (c.length !== 4) return $("#jerr").textContent = "De code heeft 4 letters.";
    if (!n) return $("#jerr").textContent = "Vul je naam in.";
    startPlayer(c, n.slice(0, 16));
  };
  if (code && me && me.code === code && me.n && now() - me.t < 12 * 3600e3) startPlayer(code, me.n);
}
home();
}
