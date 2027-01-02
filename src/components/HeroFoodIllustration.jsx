// Bespoke editorial still-life food illustration for the NutriVue hero
export default function HeroFoodIllustration() {
  return (
    <svg
      viewBox="0 0 520 340"
      className="hero-still-life"
      role="img"
      aria-label="Editorial still life of a ceramic yogurt bowl with sliced figs, berries, oats, and a copper spoon"
    >
      <defs>
        <radialGradient id="bowlGlow" cx="50%" cy="50%" r="55%">
          <stop offset="0%" stopColor="#84bd93" stopOpacity="0.32" />
          <stop offset="100%" stopColor="#e8f2e7" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="ceramicRim" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#dce6db" />
        </linearGradient>
        <linearGradient id="yogurtGrad" x1="20%" y1="15%" x2="85%" y2="85%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#f2f6ef" />
        </linearGradient>
        <linearGradient id="figOuter" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#587f5d" />
          <stop offset="100%" stopColor="#264b37" />
        </linearGradient>
        <radialGradient id="figInner" cx="50%" cy="58%" r="48%">
          <stop offset="0%" stopColor="#e28562" />
          <stop offset="65%" stopColor="#c96a42" />
          <stop offset="100%" stopColor="#f4dbc9" />
        </radialGradient>
        <linearGradient id="copperSpoon" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#e08960" />
          <stop offset="55%" stopColor="#c96a42" />
          <stop offset="100%" stopColor="#9c4b2a" />
        </linearGradient>
        <linearGradient id="linenPlate" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#d3e5d3" />
          <stop offset="100%" stopColor="#bdd6be" />
        </linearGradient>
      </defs>

      {/* Soft ambient warmth */}
      <ellipse cx="265" cy="175" rx="220" ry="145" fill="url(#bowlGlow)" />

      {/* Ceramic Charger Plate */}
      <ellipse cx="262" cy="182" rx="166" ry="132" fill="url(#linenPlate)" opacity="0.88" />
      <ellipse cx="262" cy="182" rx="154" ry="120" fill="none" stroke="#18352b" strokeOpacity="0.14" strokeWidth="1.2" />

      {/* Copper Serving Spoon resting at top-right */}
      <g transform="translate(362 56) rotate(36)">
        <rect x="-5" y="28" width="10" height="128" rx="5" fill="url(#copperSpoon)" />
        <ellipse cx="0" cy="16" rx="19" ry="26" fill="url(#copperSpoon)" />
        <ellipse cx="-2" cy="14" rx="13" ry="19" fill="#9e5832" opacity="0.45" />
      </g>

      {/* Side ceramic dish with almonds & honey */}
      <g transform="translate(88 238)">
        <ellipse cx="0" cy="6" rx="54" ry="44" fill="#18352b" opacity="0.12" />
        <circle cx="0" cy="0" r="46" fill="url(#ceramicRim)" />
        <circle cx="0" cy="0" r="38" fill="#efe6da" />
        <ellipse cx="-14" cy="-8" rx="12" ry="7" transform="rotate(-24 -14 -8)" fill="#9c6239" />
        <ellipse cx="10" cy="-14" rx="11" ry="6.5" transform="rotate(18 10 -14)" fill="#b07244" />
        <ellipse cx="16" cy="8" rx="12" ry="7" transform="rotate(-10 16 8)" fill="#8a522e" />
        <ellipse cx="-6" cy="14" rx="11" ry="6.5" transform="rotate(28 -6 14)" fill="#a86b3f" />
        <ellipse cx="0" cy="0" rx="10" ry="6" transform="rotate(8)" fill="#b97b4c" />
      </g>

      {/* Main Cream Ceramic Bowl */}
      <ellipse cx="256" cy="190" rx="124" ry="104" fill="#18352b" opacity="0.12" />
      <circle cx="256" cy="176" r="122" fill="url(#ceramicRim)" />
      <circle cx="256" cy="176" r="106" fill="url(#yogurtGrad)" />

      {/* Yogurt swirls */}
      <path d="M174 166 C198 118, 286 98, 336 144" fill="none" stroke="#e5d9c9" strokeWidth="7" strokeLinecap="round" opacity="0.7" />
      <path d="M188 212 C226 244, 304 236, 338 192" fill="none" stroke="#e5d9c9" strokeWidth="6" strokeLinecap="round" opacity="0.65" />

      {/* Golden rolled oats scatter */}
      <g fill="#d6b47c" opacity="0.92">
        <ellipse cx="212" cy="118" rx="9" ry="5" transform="rotate(-25 212 118)" />
        <ellipse cx="232" cy="112" rx="8" ry="4.5" transform="rotate(15 232 112)" />
        <ellipse cx="252" cy="122" rx="9" ry="5" transform="rotate(-10 252 122)" />
        <ellipse cx="196" cy="138" rx="8.5" ry="4.5" transform="rotate(30 196 138)" />
        <ellipse cx="222" cy="136" rx="8" ry="4" transform="rotate(-40 222 136)" />
        <ellipse cx="298" cy="222" rx="8.5" ry="4.8" transform="rotate(22 298 222)" />
        <ellipse cx="274" cy="236" rx="8" ry="4.5" transform="rotate(-18 274 236)" />
        <ellipse cx="246" cy="232" rx="7.5" ry="4.5" transform="rotate(12 246 232)" />
        <ellipse cx="318" cy="204" rx="8" ry="4.5" transform="rotate(-32 318 204)" />
      </g>

      {/* Sliced Ripe Fig 1 */}
      <g transform="translate(226 184) rotate(-18)">
        <ellipse cx="0" cy="4" rx="34" ry="38" fill="#462040" opacity="0.18" />
        <ellipse cx="0" cy="0" rx="32" ry="36" fill="url(#figOuter)" />
        <ellipse cx="0" cy="2" rx="25" ry="29" fill="url(#figInner)" />
        <circle cx="-6" cy="-4" r="1.4" fill="#f7e2d5" />
        <circle cx="5" cy="-6" r="1.3" fill="#f7e2d5" />
        <circle cx="8" cy="5" r="1.5" fill="#f7e2d5" />
        <circle cx="-8" cy="8" r="1.4" fill="#f7e2d5" />
        <circle cx="0" cy="13" r="1.4" fill="#f7e2d5" />
        <circle cx="1" cy="2" r="1.3" fill="#f7e2d5" />
      </g>

      {/* Sliced Ripe Fig 2 */}
      <g transform="translate(296 154) rotate(22)">
        <ellipse cx="0" cy="4" rx="31" ry="35" fill="#462040" opacity="0.18" />
        <ellipse cx="0" cy="0" rx="29" ry="33" fill="url(#figOuter)" />
        <ellipse cx="0" cy="2" rx="22" ry="26" fill="url(#figInner)" />
        <circle cx="-5" cy="-4" r="1.3" fill="#f7e2d5" />
        <circle cx="6" cy="-3" r="1.3" fill="#f7e2d5" />
        <circle cx="5" cy="9" r="1.3" fill="#f7e2d5" />
        <circle cx="-6" cy="10" r="1.3" fill="#f7e2d5" />
      </g>

      {/* Fresh Blackberries & Raspberries */}
      <g>
        <circle cx="268" cy="116" r="9.5" fill="#2c1733" />
        <circle cx="265" cy="113" r="3" fill="#5e3b68" opacity="0.6" />
        <circle cx="286" cy="106" r="8.5" fill="#3a1c42" />
        <circle cx="284" cy="103" r="2.6" fill="#704878" opacity="0.55" />
        <circle cx="332" cy="176" r="9" fill="#2b1630" />
        <circle cx="272" cy="212" r="10" fill="#a84355" />
        <circle cx="269" cy="209" r="3" fill="#e68a98" opacity="0.55" />
        <circle cx="250" cy="216" r="8.5" fill="#b84e62" />
        <circle cx="204" cy="156" r="8" fill="#36193f" />
      </g>

      {/* Honey Drizzle Ribbon */}
      <path
        d="M196 184 C228 168, 258 196, 286 176 C306 162, 326 150, 342 152"
        fill="none"
        stroke="#e09c44"
        strokeWidth="4.2"
        strokeLinecap="round"
        opacity="0.88"
      />
      <path
        d="M196 183 C228 167, 258 195, 286 175"
        fill="none"
        stroke="#ffd48a"
        strokeWidth="1.4"
        strokeLinecap="round"
        opacity="0.7"
      />

      {/* Fresh Thyme / Herb Sprig */}
      <g transform="translate(154 88) rotate(-28)" stroke="#6c8f68" strokeWidth="2.2" fill="none">
        <path d="M0 0 C18 22, 34 38, 48 64" />
        <ellipse cx="10" cy="16" rx="7" ry="3.5" transform="rotate(-30 10 16)" fill="#587d56" stroke="none" />
        <ellipse cx="22" cy="22" rx="7" ry="3.5" transform="rotate(40 22 22)" fill="#6f946b" stroke="none" />
        <ellipse cx="24" cy="36" rx="7" ry="3.5" transform="rotate(-30 24 36)" fill="#4e704c" stroke="none" />
        <ellipse cx="36" cy="44" rx="7" ry="3.5" transform="rotate(35 36 44)" fill="#70966c" stroke="none" />
      </g>

      {/* Loose fresh fig & berry on the table */}
      <g transform="translate(426 242)">
        <ellipse cx="0" cy="6" rx="34" ry="26" fill="#18352b" opacity="0.12" />
        <ellipse cx="0" cy="0" rx="28" ry="24" fill="url(#figOuter)" />
        <ellipse cx="0" cy="-1" rx="19" ry="16" fill="url(#figInner)" />
        <circle cx="-5" cy="-2" r="1.2" fill="#f7e2d5" />
        <circle cx="5" cy="2" r="1.2" fill="#f7e2d5" />
        <circle cx="0" cy="6" r="1.2" fill="#f7e2d5" />
      </g>

      <circle cx="152" cy="198" r="7" fill="#3a1c42" opacity="0.92" />
      <circle cx="384" cy="276" r="8" fill="#a84355" opacity="0.9" />
    </svg>
  );
}
