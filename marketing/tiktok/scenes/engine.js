// Deterministic animation engine for the TikTok scenes.
// Every animated element carries data attributes; window.seek(t) puts the whole page in its state at time t (seconds),
// so the renderer can screenshot exact frames. Open a scene in Chrome and add ?play to preview it in real time.
//
//   data-in="1.2"         when the element appears (seconds)
//   data-fx="pop"         entrance: pop | up | down | left | right | fade | drop | stamp | zoom | none
//   data-dur="0.45"       entrance length
//   data-out="5"          when it leaves (optional); data-outfx="fade" | "up" | "left" | "right" | "down"
//   data-rot="-4"         resting rotation in degrees
//   data-float="8"        gentle bob amplitude in px (keeps still frames alive)
//   data-strike="3.1"     time a strike-through line is drawn across it
//   data-type="2"         type the text out starting at 2s (uses data-cps chars/sec, default 28)

(() => {
  const clamp = (v) => Math.max(0, Math.min(1, v));
  const ease = {
    out: (p) => 1 - Math.pow(1 - p, 3),
    back: (p) => {
      const c1 = 1.9, c3 = c1 + 1;
      return 1 + c3 * Math.pow(p - 1, 3) + c1 * Math.pow(p - 1, 2);
    },
  };

  function enter(kind, p) {
    const e = ease.out(p), b = ease.back(p);
    switch (kind) {
      case "pop": return { o: clamp(p * 3), t: `scale(${0.55 + 0.45 * b})` };
      case "zoom": return { o: clamp(p * 3), t: `scale(${0.15 + 0.85 * b})` };
      case "up": return { o: clamp(p * 2.5), t: `translateY(${(1 - e) * 90}px)` };
      case "down": return { o: clamp(p * 2.5), t: `translateY(${-(1 - e) * 90}px)` };
      case "left": return { o: clamp(p * 2.5), t: `translateX(${-(1 - e) * 160}px)` };
      case "right": return { o: clamp(p * 2.5), t: `translateX(${(1 - e) * 160}px)` };
      case "drop": return { o: clamp(p * 4), t: `translateY(${-(1 - b) * 900}px)` };
      case "stamp": return { o: clamp(p * 4), t: `scale(${1 + (1 - e) * 1.6})` };
      case "fade": return { o: e, t: "" };
      default: return { o: 1, t: "" };
    }
  }

  function leave(kind, p) {
    const e = ease.out(p);
    switch (kind) {
      case "up": return { o: 1 - e, t: `translateY(${-e * 90}px)` };
      case "down": return { o: 1 - e, t: `translateY(${e * 90}px)` };
      case "left": return { o: 1 - e, t: `translateX(${-e * 200}px)` };
      case "right": return { o: 1 - e, t: `translateX(${e * 200}px)` };
      case "shrink": return { o: 1 - e, t: `scale(${1 - e * 0.4})` };
      default: return { o: 1 - e, t: "" };
    }
  }

  // Times can be numbers or voice cues: "@id" = when line id starts, "@id.end" = when it ends, plus offsets ("@id.end+0.3").
  // The renderer sets window.CUES = { id: { s, e } } from the real clip lengths, then calls window.reindex().
  window.CUES = window.CUES ?? {};
  const T = (window.T = (v) => {
    if (v == null) return null;
    if (typeof v === "number") return v;
    const s = String(v).trim();
    const m = s.match(/^@([A-Za-z0-9_]+)(\.end)?((?:\s*[+-]\s*[\d.]+)*)$/);
    if (!m) return parseFloat(s);
    const cue = window.CUES[m[1]];
    if (!cue) return 9999; // cue not known yet (no voices): keep hidden
    const offs = (m[3].match(/[+-]\s*[\d.]+/g) ?? []).reduce((a, x) => a + parseFloat(x.replace(/\s/g, "")), 0);
    return (m[2] ? cue.e : cue.s) + offs;
  });

  let nodes = [];
  function index() {
    nodes = [...document.querySelectorAll("[data-in],[data-strike],[data-type]")].map((el) => ({
      el,
      tin: T(el.dataset.in ?? "0"),
      fx: el.dataset.fx ?? "up",
      dur: parseFloat(el.dataset.dur ?? (el.dataset.fx === "fade" ? "0.35" : "0.5")),
      tout: el.dataset.out != null ? T(el.dataset.out) : null,
      outfx: el.dataset.outfx ?? "fade",
      rot: parseFloat(el.dataset.rot ?? "0"),
      float: parseFloat(el.dataset.float ?? "0"),
      phase: Math.random() * 6.28,
      strike: el.dataset.strike != null ? T(el.dataset.strike) : null,
      type: el.dataset.type != null ? T(el.dataset.type) : null,
      cps: parseFloat(el.dataset.cps ?? "28"),
      text: el.dataset.type != null ? (el.dataset.fulltext ??= el.textContent) : null,
      // Chat bubbles (and anything with data-collapse) stop taking up space once they've left.
      collapse: el.hasAttribute("data-collapse") || Boolean(el.parentElement?.classList.contains("chat")),
    }));
    // Deterministic float phases (Math.random above is replaced so renders repeat exactly).
    nodes.forEach((n, i) => (n.phase = (i * 2.399) % 6.283));
  }

  window.seek = (t) => {
    for (const n of nodes) {
      const s = n.el.style;
      if (n.el.dataset.in != null) {
        let { o, t: tr } = t < n.tin ? { o: 0, t: "" } : enter(n.fx, clamp((t - n.tin) / n.dur));
        if (n.tout != null && t >= n.tout) {
          const l = leave(n.outfx, clamp((t - n.tout) / 0.35));
          o *= l.o;
          tr = `${tr} ${l.t}`;
        }
        const bob = n.float ? `translateY(${Math.sin(t * 2.2 + n.phase) * n.float}px)` : "";
        s.opacity = o.toFixed(3);
        s.visibility = o <= 0.001 ? "hidden" : "visible";
        s.transform = `${tr} ${bob} rotate(${n.rot}deg)`.trim();
        if (n.collapse) s.display = n.tout != null && t >= n.tout + 0.35 ? "none" : "";
      }
      if (n.strike != null) s.setProperty("--strike", clamp((t - n.strike) / 0.35).toFixed(3));
      if (n.type != null) {
        const count = Math.max(0, Math.floor((t - n.type) * n.cps));
        n.el.textContent = n.text.slice(0, count);
        n.el.classList.toggle("typing", count < n.text.length && t >= n.type);
      }
    }
    if (typeof window.onSeek === "function") window.onSeek(t);
    document.documentElement.style.setProperty("--t", t.toFixed(3));
  };

  window.DURATION = T(document.body.dataset.duration ?? "15");
  /** Re-resolve every time after window.CUES changes. */
  window.reindex = () => {
    index();
    window.DURATION = T(document.body.dataset.duration ?? "15");
    window.seek(0);
  };

  window.ready = (async () => {
    await document.fonts.ready;
    await Promise.all([...document.images].map((img) => (img.complete ? null : img.decode().catch(() => null))));
    index();
    window.seek(0);
  })();

  if (location.search.includes("play")) {
    window.ready.then(() => {
      const start = performance.now();
      const tick = () => {
        const t = ((performance.now() - start) / 1000) % window.DURATION;
        window.seek(t);
        requestAnimationFrame(tick);
      };
      tick();
    });
  }
})();

/** Shared end card: logo, tagline, URL. Insert with endCard(startSeconds[, bg[, { line, size }]]). */
window.endCard = (start, bg = "var(--cream)", opts = {}) => {
  // start may be a number or a cue string; later offsets are appended as "+n".
  const at = (off) => (typeof start === "number" ? start + off : `${start}+${off}`);
  const line = opts.line ?? "Your ex.<br/>Our <u>problem.</u>";
  const size = opts.size ?? 168;
  const html = `
  <section class="scene endcard" style="background:${bg}" data-in="${at(0)}" data-fx="fade" data-dur="0.3">
    <div class="endcard-inner">
      <div class="brand" data-in="${at(0.15)}" data-fx="pop">
        <svg viewBox="0 0 40 40" class="mark" aria-hidden="true">
          <rect x="1.5" y="1.5" width="37" height="37" rx="11" fill="#ffd34e" stroke="#1d1022" stroke-width="3"/>
          <path d="M20 31.5s-10.5-6.3-10.5-13.4a5.6 5.6 0 0 1 10.5-2.8 5.6 5.6 0 0 1 10.5 2.8c0 7.1-10.5 13.4-10.5 13.4z" fill="#ff5c93" stroke="#1d1022" stroke-width="2.6" stroke-linejoin="round"/>
          <path d="M20 15.3l-2.2 4.4 3.4 3-2.4 4.2 1.2 4.6" stroke="#1d1022" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
        <span>Deal With Your <b>Ex</b></span>
      </div>
      <h2 class="endline" style="font-size:${size}px" data-in="${at(0.45)}" data-fx="up">${line}</h2>
      <div class="url" data-in="${at(0.9)}" data-fx="pop" data-rot="-3" data-float="6">dealwithyourex.com</div>
      <p class="small" data-in="${at(1.3)}" data-fx="fade">Discreet. Judgment-free. Link in bio.</p>
    </div>
  </section>`;
  document.currentScript.insertAdjacentHTML("beforebegin", html);
};
