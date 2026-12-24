// Spelbende – vertalingen (nl, en, de), taalkeuze en toegankelijkheid (grotere letters, hoog contrast).
// Nieuwe tekst toevoegen: zet hem in alle drie de talen in STR, en gebruik LB.t("sleutel") in de code.
// Tekst in data-i18n="sleutel" op een element wordt automatisch vertaald bij het laden.
(function () {
  const STR = {
    nl: {
      loading: "Laden…", tag: "Partyspellen voor op de bank. Eén scherm, iedereen speelt mee met de telefoon.",
      hostTitle: "Op de tv of laptop", hostText: "Open Spelbende op het grote scherm. Iedereen doet mee met de telefoon via de code of QR-code.",
      newGame: "Nieuw spel starten", boardGames: "Bordspellen bijhouden", resume: "Doorgaan met kamer {code}",
      joinTitle: "Meedoen met je telefoon", codeLabel: "Code van het scherm", nameLabel: "Jouw naam", join: "Meedoen ▶",
      demo: "Proefmodus: alles alleen uitproberen op deze telefoon", footer: "Gratis, zonder account. Werkt het best met 2 tot 10 spelers.",
      bordDesc: "Scores van je bordspellen op je telefoon, de stand op de tv. Tik hier.",
      prefs: "Taal en toegankelijkheid", lang: "Taal", big: "Grotere letters", contrast: "Hoog contrast",
      theme: "Licht of donker thema", enterName: "Vul een naam in.", joinHi: "Doe mee!",
      joinFor: "Je doet mee aan het spel op het grote scherm (code {code}).", askName: "Hoe heet je? Pas de naam aan of laat hem staan.",
      wrongCode: "Verkeerde code? Terug"
    },
    en: {
      loading: "Loading…", tag: "Party games for the sofa. One screen, and everyone plays along on their phone.",
      hostTitle: "On the TV or laptop", hostText: "Open Spelbende on the big screen. Everyone joins on their phone with the code or QR code.",
      newGame: "Start a new game", boardGames: "Keep track of board games", resume: "Continue with room {code}",
      joinTitle: "Join with your phone", codeLabel: "Code on the screen", nameLabel: "Your name", join: "Join ▶",
      demo: "Practice mode: try everything alone on this phone", footer: "Free, no account needed. Works best with 2 to 10 players.",
      bordDesc: "Scores for your board games on your phone, the standings on the TV. Tap here.",
      prefs: "Language and accessibility", lang: "Language", big: "Larger text", contrast: "High contrast",
      theme: "Light or dark theme", enterName: "Please enter a name.", joinHi: "Join in!",
      joinFor: "You're joining the game on the big screen (code {code}).", askName: "What's your name? Change it or keep it.",
      wrongCode: "Wrong code? Go back"
    },
    de: {
      loading: "Lädt…", tag: "Partyspiele für die Couch. Ein Bildschirm, und alle machen mit dem Handy mit.",
      hostTitle: "Auf dem Fernseher oder Laptop", hostText: "Öffne Spelbende auf dem großen Bildschirm. Alle machen mit dem Handy mit, über den Code oder QR-Code.",
      newGame: "Neues Spiel starten", boardGames: "Brettspiele festhalten", resume: "Mit Raum {code} weitermachen",
      joinTitle: "Mit deinem Handy mitmachen", codeLabel: "Code vom Bildschirm", nameLabel: "Dein Name", join: "Mitmachen ▶",
      demo: "Übungsmodus: alles allein auf diesem Handy ausprobieren", footer: "Kostenlos, ohne Konto. Am besten mit 2 bis 10 Spielern.",
      bordDesc: "Punkte deiner Brettspiele auf dem Handy, der Stand auf dem Fernseher. Hier tippen.",
      prefs: "Sprache und Barrierefreiheit", lang: "Sprache", big: "Größere Schrift", contrast: "Hoher Kontrast",
      theme: "Helles oder dunkles Design", enterName: "Bitte gib einen Namen ein.", joinHi: "Mach mit!",
      joinFor: "Du machst beim Spiel auf dem großen Bildschirm mit (Code {code}).", askName: "Wie heißt du? Ändere den Namen oder lass ihn so.",
      wrongCode: "Falscher Code? Zurück"
    }
  };
  const LANGS = { nl: "Nederlands", en: "English", de: "Deutsch" };
  const get = k => { try { return localStorage.getItem(k) || ""; } catch (e) { return ""; } };
  const put = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
  const get_s = k => { try { return sessionStorage.getItem(k) || ""; } catch (e) { return ""; } };

  // Taal: eerst de keuze van de gebruiker, dan de browsertaal, anders Nederlands.
  function lang() {
    const s = get("lb_lang");
    if (STR[s]) return s;
    const b = (navigator.language || "nl").slice(0, 2);
    return STR[b] ? b : "nl";
  }
  function t(key, vars) {
    const l = lang();
    let s = (STR[l] && STR[l][key]) || STR.nl[key] || key;
    if (vars) for (const k in vars) s = s.split("{" + k + "}").join(vars[k]);
    return s;
  }
  // Past vertaalde teksten toe op de pagina (data-i18n, en data-i18n-title / data-i18n-aria voor attributen).
  function applyDom(root) {
    root = root || document;
    document.documentElement.lang = lang();
    root.querySelectorAll("[data-i18n]").forEach(el => { el.textContent = t(el.dataset.i18n); });
    root.querySelectorAll("[data-i18n-title]").forEach(el => { el.title = t(el.dataset.i18nTitle); });
    root.querySelectorAll("[data-i18n-aria]").forEach(el => { el.setAttribute("aria-label", t(el.dataset.i18nAria)); });
  }
  function setLang(l) { if (STR[l]) put("lb_lang", l); applyDom(); }
  function applyAccess() {
    const d = document.documentElement;
    d.classList.toggle("big", get("lb_size") === "large");
    d.classList.toggle("hc", get("lb_contrast") === "on");
  }
  // Het blokje "Taal en toegankelijkheid" op het startscherm.
  function prefsHtml() {
    const opts = Object.keys(LANGS).map(k => `<option value="${k}"${lang() === k ? " selected" : ""}>${LANGS[k]}</option>`).join("");
    const big = get("lb_size") === "large", hc = get("lb_contrast") === "on";
    const open = get_s("lbPOpen") === "1" ? " open" : "";
    return `<details class="card prefs"${open}><summary class="prefsum"><span>${t("prefs")}</span></summary>
      <label class="small" for="lbLang">${t("lang")}</label><select id="lbLang">${opts}</select>
      <label class="check"><input type="checkbox" id="lbBig"${big ? " checked" : ""}> ${t("big")}</label>
      <label class="check"><input type="checkbox" id="lbHc"${hc ? " checked" : ""}> ${t("contrast")}</label></details>`;
  }
  // Koppelt het blokje aan de knoppen. onLang wordt aangeroepen als de taal verandert (bijv. het startscherm opnieuw tekenen).
  function wirePrefs(root, onLang) {
    const sel = root.querySelector("#lbLang"), big = root.querySelector("#lbBig"), hc = root.querySelector("#lbHc");
    if (!sel) return;
    // Onthoud of het blokje open stond, ook als het startscherm opnieuw getekend wordt.
    const det = root.querySelector("details.prefs");
    det.addEventListener("toggle", () => { try { sessionStorage.setItem("lbPOpen", det.open ? "1" : ""); } catch (e) {} });
    sel.onchange = () => { setLang(sel.value); if (onLang) onLang(); };
    big.onchange = () => { put("lb_size", big.checked ? "large" : "normal"); applyAccess(); };
    hc.onchange = () => { put("lb_contrast", hc.checked ? "on" : "off"); applyAccess(); };
  }

  applyAccess();
  Object.assign(window.LB, { t, lang, setLang, applyDom, applyAccess, prefsHtml, wirePrefs, LANGS });
  document.addEventListener("DOMContentLoaded", () => applyDom());
})();
