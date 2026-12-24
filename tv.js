// Spelbende – pijltjestoetsen en afstandsbediening: loop met de pijltjes langs de knoppen,
// Enter (of OK op de afstandsbediening) past de knop toe. Werkt zonder muis of hover.
(function () {
  const SEL = 'button, a[href], [tabindex]:not([tabindex="-1"]), summary, select, input[type=checkbox]';
  const visible = el => {
    if (el.disabled || el.closest("[hidden]")) return false;
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== "hidden";
  };
  const DIR = {
    ArrowRight: (dx) => dx > 2 ? dx : null,
    ArrowLeft: (dx) => dx < -2 ? -dx : null,
    ArrowDown: null, ArrowUp: null
  };
  function center(el) { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }

  document.addEventListener("keydown", e => {
    if (!/^Arrow(Up|Down|Left|Right)$/.test(e.key)) return;
    const a = document.activeElement;
    // In tekstvelden en keuzelijsten houden de pijltjes hun gewone betekenis.
    if (a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) && a.type !== "checkbox") return;
    const list = [...document.querySelectorAll(SEL)].filter(visible);
    if (!list.length) return;
    e.preventDefault();
    if (!list.includes(a)) { list[0].focus(); return; }
    const [cx, cy] = center(a);
    let best = null, score = Infinity;
    for (const el of list) {
      if (el === a) continue;
      const [x, y] = center(el), dx = x - cx, dy = y - cy;
      let s = null;
      if (e.key === "ArrowRight" && dx > 2) s = dx + 2 * Math.abs(dy);
      if (e.key === "ArrowLeft" && dx < -2) s = -dx + 2 * Math.abs(dy);
      if (e.key === "ArrowDown" && dy > 2) s = dy + 2 * Math.abs(dx);
      if (e.key === "ArrowUp" && dy < -2) s = -dy + 2 * Math.abs(dx);
      if (s !== null && s < score) { score = s; best = el; }
    }
    if (best) { best.focus(); best.scrollIntoView({ block: "nearest", inline: "nearest" }); }
  });
})();
