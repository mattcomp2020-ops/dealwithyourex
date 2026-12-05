// Recurring cast for the "Every Other Weekend" mini-series: Jess, Marcus and their kid Milo.
// Original characters, drawn as SVG in the brand style (flat color, thick ink outline).
//
// Usage in a scene (after engine.js):
//   <div class="actor" id="jess" style="left:80px; top:980px; width:380px" data-in="2" data-fx="up"></div>
//   <script>cast("jess", { who: "jess", phone: true,
//     faces: [[0, "neutral"], [4.6, "annoyed"], [7, "twitch"]],   // expression from each time on
//     talk:  [[2.6, 3.4]] })</script>                                // mouth flaps during these spans
//
// Expressions: neutral, happy, annoyed, twitch, dead, worried, shocked, smug, sleep

(() => {
  const INK = "#1d1022";
  const people = {
    jess: { skin: "#c98a5e", skinShade: "#a86c45", hair: "#2a1a1f", top: "#ff5c93", topShade: "#c8185a", kind: "adult", hairStyle: "bun" },
    marcus: { skin: "#f0c29b", skinShade: "#d9a27a", hair: "#6b3b22", top: "#2cc5b4", topShade: "#0a7268", kind: "adult", hairStyle: "short", beard: true },
    milo: { skin: "#dda57c", skinShade: "#c08560", hair: "#3b2318", top: "#ffd34e", topShade: "#d9a91c", kind: "kid", hairStyle: "cap" },
    // Second series: Sam (the client) and Tyler (the ex).
    sam: { skin: "#8d5a3b", skinShade: "#6f4229", hair: "#1d1022", top: "#ffd34e", topShade: "#d9a91c", kind: "adult", hairStyle: "curly" },
    tyler: { skin: "#f3c9a5", skinShade: "#dba883", hair: "#c9892f", top: "#7a3f9e", topShade: "#44195a", kind: "adult", hairStyle: "swoop" },
  };

  const mouths = {
    smile: `<path d="M-26 -4 Q0 20 26 -4" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>`,
    grin: `<path d="M-34 -10 Q0 36 34 -10 Z" fill="${INK}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/><path d="M-24 -4 Q0 6 24 -4" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/>`,
    flat: `<path d="M-22 0 L22 0" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>`,
    frown: `<path d="M-24 10 Q0 -10 24 10" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>`,
    open: `<ellipse cx="0" cy="4" rx="17" ry="14" fill="${INK}"/><ellipse cx="0" cy="11" rx="9" ry="5" fill="#ff8fb3"/>`,
    o: `<circle cx="0" cy="4" r="10" fill="${INK}"/>`,
    grimace: `<path d="M-30 0 l10 -7 l10 7 l10 -7 l10 7 l10 -7" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`,
    side: `<path d="M-20 4 Q8 12 26 -8" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>`,
  };

  // brows: [left angle, right angle, lift px]; eyes: open amount 0..1.3; mouth key; extras
  const faces = {
    neutral: { brows: [0, 0, 0], eyes: 1, mouth: "smile" },
    happy: { brows: [-8, 8, -8], eyes: 1, mouth: "grin" },
    annoyed: { brows: [16, -16, 4], eyes: 0.7, mouth: "flat" },
    twitch: { brows: [20, -20, 6], eyes: 0.75, mouth: "grimace", twitch: true, vein: true },
    dead: { brows: [0, 0, 6], eyes: 0.12, mouth: "flat" },
    worried: { brows: [-16, 16, -4], eyes: 1, mouth: "grimace", sweat: true },
    shocked: { brows: [-6, 6, -16], eyes: 1.3, mouth: "o" },
    smug: { brows: [10, -16, 0], eyes: 0.8, mouth: "side" },
    sleep: { brows: [0, 0, 6], eyes: 0.08, mouth: "o", zzz: true },
  };

  function hair(p) {
    if (p.hairStyle === "bun")
      return {
        back: `<circle cx="150" cy="58" r="44" fill="${p.hair}" stroke="${INK}" stroke-width="6"/>
               <circle cx="112" cy="70" r="20" fill="${p.hair}" stroke="${INK}" stroke-width="6"/><circle cx="190" cy="68" r="20" fill="${p.hair}" stroke="${INK}" stroke-width="6"/>`,
        front: `<path d="M70 168 C64 96 110 78 150 78 C196 78 238 96 230 168 C214 128 186 110 150 112 C116 112 88 128 70 168 Z" fill="${p.hair}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>`,
      };
    if (p.hairStyle === "curly")
      return {
        back: [[92, 120, 34], [124, 88, 34], [164, 82, 36], [202, 104, 34], [222, 140, 28], [80, 156, 26]]
          .map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${p.hair}" stroke="${INK}" stroke-width="6"/>`).join(""),
        front: `<path d="M80 146 C84 112 114 96 150 96 C188 96 218 112 222 146 C204 126 182 118 150 120 C118 118 96 126 80 146 Z" fill="${p.hair}"/>`,
      };
    if (p.hairStyle === "swoop")
      return {
        back: "",
        front: `<path d="M70 160 C62 92 112 66 156 70 C206 74 240 104 230 160 C226 134 214 120 196 114 C176 132 120 150 74 160 Z" fill="${p.hair}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
               <path d="M110 92 C140 80 186 84 210 104" fill="none" stroke="#e8b25a" stroke-width="6" stroke-linecap="round"/>`,
      };
    if (p.hairStyle === "short")
      return {
        back: "",
        front: `<path d="M72 150 C70 92 112 72 152 72 C196 72 232 92 228 150 C222 124 206 112 188 108 C170 120 128 120 110 108 C90 114 78 128 72 150 Z" fill="${p.hair}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>`,
      };
    // cap
    return {
      back: "",
      front: `<path d="M74 140 C74 82 112 66 150 66 C190 66 226 82 226 140 Z" fill="#ffd34e" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
              <path d="M150 140 C190 134 236 138 262 150 C238 160 190 156 150 150 Z" fill="#f4b400" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
              <circle cx="150" cy="66" r="9" fill="#ff5c93" stroke="${INK}" stroke-width="5"/>`,
    };
  }

  function svg(id, p, opts) {
    const h = hair(p);
    const kid = p.kind === "kid";
    const beard = p.beard
      ? `<path d="M84 196 C90 250 120 268 150 268 C180 268 210 250 216 196 C206 228 184 240 150 240 C116 240 94 228 84 196 Z" fill="${p.hair}" opacity="0.55"/>`
      : "";
    const phone = opts.phone
      ? `<g class="arm">
           <path d="M226 300 C250 330 236 372 196 380" fill="none" stroke="${INK}" stroke-width="46" stroke-linecap="round"/>
           <path d="M226 300 C250 330 236 372 196 380" fill="none" stroke="${p.top}" stroke-width="34" stroke-linecap="round"/>
           <rect x="150" y="318" width="54" height="92" rx="10" fill="${INK}" transform="rotate(-12 177 364)"/>
           <rect x="157" y="326" width="40" height="70" rx="5" fill="#ccf3ed" transform="rotate(-12 177 364)"/>
           <circle cx="196" cy="384" r="17" fill="${p.skin}" stroke="${INK}" stroke-width="5"/>
         </g>`
      : "";
    return `
<svg viewBox="0 0 300 440" class="actor-svg" xmlns="http://www.w3.org/2000/svg" overflow="visible">
  <g class="whole">
    <!-- body -->
    <path d="M${kid ? 62 : 44} 440 C${kid ? 62 : 44} 330 ${kid ? 96 : 84} 286 150 286 C${kid ? 204 : 216} 286 ${kid ? 238 : 256} 330 ${kid ? 238 : 256} 440 Z" fill="${p.top}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
    <path d="M118 290 Q150 318 182 290" fill="none" stroke="${p.topShade}" stroke-width="8" stroke-linecap="round"/>
    <rect x="132" y="250" width="36" height="44" fill="${p.skinShade}" stroke="${INK}" stroke-width="6"/>
    ${phone}
    <g class="head">
      ${h.back}
      <circle cx="68" cy="178" r="18" fill="${p.skin}" stroke="${INK}" stroke-width="6"/>
      <circle cx="232" cy="178" r="18" fill="${p.skin}" stroke="${INK}" stroke-width="6"/>
      <ellipse cx="150" cy="172" rx="84" ry="92" fill="${p.skin}" stroke="${INK}" stroke-width="6"/>
      ${beard}
      ${h.front}
      <circle cx="104" cy="206" r="14" fill="#ff5c93" opacity="0.28"/>
      <circle cx="196" cy="206" r="14" fill="#ff5c93" opacity="0.28"/>
      <g class="eye eye-l" transform="translate(118 176)"><g class="lid"><ellipse rx="17" ry="20" fill="#fff" stroke="${INK}" stroke-width="5"/><circle class="pupil" cx="2" cy="3" r="8" fill="${INK}"/></g></g>
      <g class="eye eye-r" transform="translate(182 176)"><g class="lid"><ellipse rx="17" ry="20" fill="#fff" stroke="${INK}" stroke-width="5"/><circle class="pupil" cx="2" cy="3" r="8" fill="${INK}"/></g></g>
      <g class="brow brow-l" transform="translate(118 144)"${kid ? " opacity=\"0\"" : ""}><path d="M-20 0 L20 0" stroke="${INK}" stroke-width="8" stroke-linecap="round"/></g>
      <g class="brow brow-r" transform="translate(182 144)"${kid ? " opacity=\"0\"" : ""}><path d="M-20 0 L20 0" stroke="${INK}" stroke-width="8" stroke-linecap="round"/></g>
      <g class="mouth" transform="translate(150 224)"></g>
      <g class="vein" transform="translate(206 112)" opacity="0"><path d="M-12 -4 Q0 -2 -2 -14 M4 -14 Q2 -2 14 -4 M14 6 Q2 4 4 16 M-2 16 Q0 4 -12 6" fill="none" stroke="#c8185a" stroke-width="5" stroke-linecap="round"/></g>
      <g class="sweat" transform="translate(234 128)" opacity="0"><path d="M0 -18 C8 -4 12 4 12 10 a12 12 0 0 1 -24 0 C-12 4 -8 -4 0 -18 Z" fill="#ccf3ed" stroke="${INK}" stroke-width="4"/></g>
      <g class="zzz" opacity="0"><text x="236" y="70" font-family="Bricolage Grotesque, sans-serif" font-weight="800" font-size="44" fill="${INK}">z</text><text x="262" y="34" font-family="Bricolage Grotesque, sans-serif" font-weight="800" font-size="32" fill="${INK}">z</text></g>
    </g>
  </g>
</svg>`;
  }

  const actors = [];
  window.cast = (id, opts) => {
    const el = document.getElementById(id);
    const p = people[opts.who];
    el.innerHTML = svg(id, p, opts);
    const q = (s) => el.querySelector(s);
    actors.push({
      el, opts,
      whole: q(".whole"), head: q(".head"),
      eyeL: q(".eye-l .lid"), eyeR: q(".eye-r .lid"),
      browL: q(".brow-l"), browR: q(".brow-r"),
      mouth: q(".mouth"), vein: q(".vein"), sweat: q(".sweat"), zzz: q(".zzz"),
      lastMouth: null,
      seed: actors.length * 1.37,
    });
  };

  const faceAt = (list, t) => {
    let f = list?.[0]?.[1] ?? "neutral";
    for (const [at, name] of list ?? []) if (t >= window.T(at)) f = name;
    return faces[f] ?? faces.neutral;
  };
  const talking = (spans, t) => (spans ?? []).some(([a, b]) => t >= window.T(a) && t < window.T(b));
  // Voice clips from the renderer: window.VOICE_SPANS = [{ who, start, end }]. An actor speaks for its voice (opts.voice ?? opts.who).
  const voiced = (a, t) => (window.VOICE_SPANS ?? []).some((s) => s.who === (a.opts.voice ?? a.opts.who) && t >= s.start && t < s.end - 0.05);

  const hooks = [];
  window.onFrame = (fn) => hooks.push(fn);

  window.onSeek = (t) => {
    for (const a of actors) {
      const f = faceAt(a.opts.faces, t);
      // breathing + optional shake
      const shake = f.twitch ? Math.sin(t * 60) * 2.5 : 0;
      a.whole.setAttribute("transform", `translate(${shake} ${Math.sin(t * 2.4 + a.seed) * 3}) `);
      a.head.setAttribute("transform", `rotate(${Math.sin(t * 1.7 + a.seed) * 2.2} 150 250)`);
      // eyes + blink (every ~3.3s, 0.12s long)
      const blinkPhase = (t + a.seed) % 3.3;
      const blink = blinkPhase < 0.12 ? 0.08 : 1;
      const open = Math.min(f.eyes, f.eyes * blink);
      a.eyeL.setAttribute("transform", `scale(${f.eyes > 1 ? f.eyes : 1} ${open})`);
      const tw = f.twitch && Math.floor(t * 12) % 3 === 0 ? 0.25 : 1;
      a.eyeR.setAttribute("transform", `scale(${f.eyes > 1 ? f.eyes : 1} ${open * tw})`);
      const [bl, br, lift] = f.brows;
      a.browL.setAttribute("transform", `translate(118 ${144 + lift - (f.eyes > 1 ? 10 : 0)}) rotate(${bl})`);
      a.browR.setAttribute("transform", `translate(182 ${144 + lift - (f.eyes > 1 ? 10 : 0)}) rotate(${br})`);
      // mouth (flaps between open and the face's mouth while talking)
      const m = (talking(a.opts.talk, t) || voiced(a, t)) && Math.floor(t * 8) % 2 === 0 ? "open" : f.mouth;
      if (m !== a.lastMouth) {
        a.mouth.innerHTML = mouths[m];
        a.lastMouth = m;
      }
      a.vein.setAttribute("opacity", f.vein ? String(0.6 + 0.4 * Math.abs(Math.sin(t * 6))) : "0");
      a.sweat.setAttribute("opacity", f.sweat ? "1" : "0");
      a.sweat.setAttribute("transform", `translate(234 ${128 + ((t * 30) % 30)})`);
      a.zzz.setAttribute("opacity", f.zzz ? String(0.5 + 0.5 * Math.sin(t * 3)) : "0");
    }
    for (const fn of hooks) fn(t);
  };

  /** Swap an element's text over time: steps(el, [[t, "text"], ...]) */
  window.steps = (id, list) =>
    window.onFrame((t) => {
      let txt = list[0][1];
      for (const [at, s] of list) if (t >= window.T(at)) txt = s;
      const el = document.getElementById(id);
      if (el.textContent !== txt) el.textContent = txt;
    });
})();
