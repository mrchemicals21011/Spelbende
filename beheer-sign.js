// Spelbende: ondertekende beheer-opdrachten (stop het spel op een kamer).
// De beheerpagina ondertekent elke opdracht met een geheime sleutel die alleen in die browser staat
// (IndexedDB, niet exporteerbaar). De tv's controleren de handtekening met de openbare sleutel in
// beheer-sleutel.js. Een opdracht is geldig voor 2 minuten, en elke opdracht mag maar één keer.
(function () {
  "use strict";
  const WINDOW_MS = 120000;
  const CURVE = { name: "ECDSA", namedCurve: "P-256" };
  const SIGN = { name: "ECDSA", hash: "SHA-256" };
  const enc = new TextEncoder();
  const b64 = buf => btoa(String.fromCharCode(...new Uint8Array(buf)));
  const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  // Wat ondertekend wordt: actie, kamercode, tijdstip en een eenmalig nummer. Zo kan een opdracht niet
  // naar een andere kamer of actie worden verplaatst.
  const canon = (act, code, ts, n) => ["cmd", act, code, ts, n].join("|");

  // ---------- Beheerpagina: sleutel bewaren in deze browser ----------
  const DB = "lb_beheer_sleutel";
  function db() {
    return new Promise((res, rej) => {
      const r = indexedDB.open(DB, 1);
      r.onupgradeneeded = () => r.result.createObjectStore("k");
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
    });
  }
  async function idb(mode, fn) {
    const d = await db();
    return new Promise((res, rej) => {
      const t = d.transaction("k", mode);
      const q = fn(t.objectStore("k"));
      t.oncomplete = () => res(q && q.result !== undefined ? q.result : undefined);
      t.onerror = () => rej(t.error);
    });
  }
  // Geeft het sleutelpaar van deze browser; maakt er één als die nog niet bestaat.
  async function adminKey() {
    const bestaand = await idb("readonly", s => s.get("paar"));
    if (bestaand) return bestaand;
    const kp = await crypto.subtle.generateKey(CURVE, false, ["sign", "verify"]);
    const pub = await crypto.subtle.exportKey("jwk", kp.publicKey);
    const paar = { priv: kp.privateKey, pub: { kty: pub.kty, crv: pub.crv, x: pub.x, y: pub.y, ext: true } };
    await idb("readwrite", s => s.put(paar, "paar"));
    return paar;
  }
  async function adminKeyBestaat() { return !!(await idb("readonly", s => s.get("paar"))); }
  async function adminKeyWis() { await idb("readwrite", s => s.delete("paar")); }

  // Ondertekent één opdracht. act is bijvoorbeeld "stop".
  async function signCmd(act, code) {
    const paar = await idb("readonly", s => s.get("paar"));
    if (!paar) throw new Error("Geen beheersleutel in deze browser");
    const ts = Date.now();
    const n = crypto.randomUUID();
    const sig = await crypto.subtle.sign(SIGN, paar.priv, enc.encode(canon(act, code, ts, n)));
    return { t: "cmd", k: act, code, ts, n, sig: b64(sig) };
  }

  // ---------- Tv: controle ----------
  // Nummers die al gebruikt zijn, bewaard in deze tab zodat een herlaad ze niet vergeet.
  const SEEN_KEY = "lb_beheer_gezien";
  function gezien() {
    try { return JSON.parse(sessionStorage.getItem(SEEN_KEY)) || {}; } catch (e) { return {}; }
  }
  function bewaarGezien(g) {
    try { sessionStorage.setItem(SEEN_KEY, JSON.stringify(g)); } catch (e) {}
  }
  // Geeft true alleen als de opdracht geldig, nieuw en van de juiste sleutel is.
  async function verifyCmd(pubJwk, m, now) {
    if (!pubJwk || !m || m.t !== "cmd") return false;
    if (typeof m.code !== "string" || typeof m.k !== "string" || typeof m.n !== "string" ||
        typeof m.sig !== "string" || typeof m.ts !== "number") return false;
    if (Math.abs(now - m.ts) > WINDOW_MS) return false;
    const g = gezien();
    for (const nr of Object.keys(g)) if (now - g[nr] > WINDOW_MS) delete g[nr];
    if (g[m.n] !== undefined) return false;
    let key;
    try { key = await crypto.subtle.importKey("jwk", pubJwk, CURVE, false, ["verify"]); }
    catch (e) { return false; }
    let ok = false;
    try { ok = await crypto.subtle.verify(SIGN, key, unb64(m.sig), enc.encode(canon(m.k, m.code, m.ts, m.n))); }
    catch (e) { ok = false; }
    if (!ok) { bewaarGezien(g); return false; }
    g[m.n] = now;
    bewaarGezien(g);
    return true;
  }

  window.LBBeheer = { adminKey, adminKeyBestaat, adminKeyWis, signCmd, verifyCmd, WINDOW_MS };
})();
