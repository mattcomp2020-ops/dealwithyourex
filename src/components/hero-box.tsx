/** Original illustration: an open moving box of the ex's stuff, stamped "Return to sender". */
export function HeroBox() {
  return (
    <svg viewBox="0 0 420 380" className="h-auto w-full" role="img" aria-label="An open moving box of your ex's stuff, stamped return to sender">
      <ellipse cx="210" cy="352" rx="175" ry="14" className="fill-ink" opacity="0.14" />
      {/* back flaps */}
      <path d="M62 152 L30 108 L188 98 L210 152 Z" fill="#d7955a" className="stroke-ink" strokeWidth="4" strokeLinejoin="round" />
      <path d="M210 152 L232 98 L392 110 L358 152 Z" fill="#d7955a" className="stroke-ink" strokeWidth="4" strokeLinejoin="round" />
      {/* hoodie */}
      <g>
        <path d="M92 160 V108 c0-18 14-30 32-30 h44 c18 0 32 12 32 30 v52 Z" className="fill-teal stroke-ink" strokeWidth="4" strokeLinejoin="round" />
        <path d="M120 80 c0 22 16 34 26 34 s26-12 26-34" className="fill-teal-dark stroke-ink" strokeWidth="4" strokeLinejoin="round" />
        <path d="M136 114 v22 M156 114 v22" className="stroke-ink" strokeWidth="3.5" strokeLinecap="round" />
        <circle cx="136" cy="139" r="3.5" className="fill-ink" />
        <circle cx="156" cy="139" r="3.5" className="fill-ink" />
      </g>
      {/* framed photo, heart crossed out */}
      <g transform="rotate(9 255 105)">
        <rect x="215" y="52" width="82" height="104" rx="6" className="fill-white stroke-ink" strokeWidth="4" />
        <rect x="227" y="64" width="58" height="66" rx="3" className="fill-pink-light stroke-ink" strokeWidth="3" />
        <path d="M256 116 s-15-9-15-19 a8 8 0 0 1 15-4 a8 8 0 0 1 15 4 c0 10 -15 19 -15 19z" className="fill-pink stroke-ink" strokeWidth="3" strokeLinejoin="round" />
        <path d="M236 72 L276 124 M276 72 L236 124" className="stroke-ink" strokeWidth="4" strokeLinecap="round" />
      </g>
      {/* mug */}
      <g transform="rotate(-10 330 125)">
        <path d="M352 112 c16 0 16 26 0 26" fill="none" className="stroke-ink" strokeWidth="4" />
        <rect x="304" y="100" width="50" height="58" rx="6" className="fill-sun stroke-ink" strokeWidth="4" />
        <text x="329" y="135" textAnchor="middle" className="fill-ink font-display" fontSize="13" fontWeight="800">#1</text>
      </g>
      {/* box body */}
      <rect x="62" y="150" width="296" height="192" rx="8" fill="#f2bc84" className="stroke-ink" strokeWidth="4" />
      <path d="M62 178 H358" className="stroke-ink" strokeWidth="3" opacity="0.2" />
      <text x="96" y="214" className="fill-ink font-display" fontSize="30" fontWeight="800" transform="rotate(-3 96 214)">
        EX&apos;S STUFF
      </text>
      <path d="M96 224 q60 -8 128 -6" fill="none" className="stroke-ink" strokeWidth="3" strokeLinecap="round" transform="rotate(-3 96 214)" />
      {/* stamp */}
      <g transform="rotate(-9 255 285)" className="stroke-pink-dark">
        <rect x="158" y="252" width="186" height="64" rx="8" fill="none" strokeWidth="4" />
        <rect x="166" y="260" width="170" height="48" rx="5" fill="none" strokeWidth="2" />
        <text x="251" y="292" textAnchor="middle" className="fill-pink-dark font-display" stroke="none" fontSize="19" fontWeight="800" textLength="150" lengthAdjust="spacingAndGlyphs">
          RETURN TO SENDER
        </text>
      </g>
      {/* this side up arrows */}
      <g className="stroke-ink" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none">
        <path d="M92 300 v-24 m-8 8 l8 -8 l8 8" />
        <path d="M116 300 v-24 m-8 8 l8 -8 l8 8" />
      </g>
    </svg>
  );
}
