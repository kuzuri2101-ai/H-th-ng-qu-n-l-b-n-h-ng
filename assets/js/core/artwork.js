(function (global) {
  function toDataUri(svg) {
    return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg.trim().replace(/\s+/g, ' '));
  }

  const ARTWORK = {
    brandMark: toDataUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
        <defs>
          <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#E31C3D"/>
            <stop offset="100%" stop-color="#A80D26"/>
          </linearGradient>
        </defs>
        <rect width="64" height="64" rx="16" fill="url(#bg)"/>
        <path d="M19 25c0-8 26-8 26 0v4H19z" fill="#FFFDF7"/>
        <rect x="21" y="27" width="22" height="4" rx="2" fill="#FFB81C"/>
        <circle cx="32" cy="40" r="14" fill="#FFFDF7"/>
        <circle cx="27" cy="38" r="2.4" fill="#18181B"/>
        <circle cx="37" cy="38" r="2.4" fill="#18181B"/>
        <circle cx="22.5" cy="41.5" r="2.4" fill="#FDA4AF"/>
        <circle cx="41.5" cy="41.5" r="2.4" fill="#FDA4AF"/>
        <path d="M26 44c3 3.5 9 3.5 12 0" stroke="#C8102E" stroke-width="2.6" fill="none" stroke-linecap="round"/>
      </svg>
    `),

    heroPlatter: toDataUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 280">
        <defs>
          <linearGradient id="hb" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#FFF5EB"/>
            <stop offset="100%" stop-color="#FFE4CC"/>
          </linearGradient>
          <linearGradient id="chk" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#F59E0B"/>
            <stop offset="100%" stop-color="#B45309"/>
          </linearGradient>
        </defs>
        <rect width="420" height="280" rx="24" fill="url(#hb)"/>
        <circle cx="340" cy="54" r="70" fill="#FFB81C" opacity="0.22"/>
        <circle cx="64" cy="230" r="56" fill="#C8102E" opacity="0.12"/>

        <ellipse cx="210" cy="222" rx="166" ry="26" fill="#D97706" opacity="0.16"/>

        <g transform="translate(292,50)">
          <rect x="26" y="0" width="6" height="36" rx="3" fill="#18181B" transform="rotate(12 26 20)"/>
          <path d="M6 28h48l-6 78H12z" fill="#FFFFFF" stroke="#C8102E" stroke-width="3"/>
          <rect x="3" y="22" width="54" height="10" rx="5" fill="#C8102E"/>
          <circle cx="30" cy="67" r="12" fill="#C8102E"/>
          <circle cx="30" cy="67" r="6" fill="#FFB81C"/>
        </g>

        <g transform="translate(46,74)">
          <rect x="14" y="6" width="9" height="44" rx="4" fill="#FACC15" transform="rotate(-10 18 28)"/>
          <rect x="26" y="0" width="9" height="50" rx="4" fill="#F59E0B"/>
          <rect x="38" y="4" width="9" height="46" rx="4" fill="#FACC15" transform="rotate(6 42 26)"/>
          <rect x="50" y="10" width="9" height="40" rx="4" fill="#EAB308" transform="rotate(14 54 30)"/>
          <path d="M8 38h58l-7 56H15z" fill="#C8102E"/>
          <path d="M18 66c12 10 26 10 38 0" stroke="#FFB81C" stroke-width="4" fill="none" stroke-linecap="round"/>
        </g>

        <g transform="translate(88,128)">
          <circle cx="66" cy="56" r="56" fill="#C8102E"/>
          <circle cx="66" cy="56" r="46" fill="#FFFFFF"/>
          <circle cx="66" cy="56" r="39" fill="#FDE68A"/>
          <path d="M36 52c16-22 44-22 60 0-12 24-48 24-60 0z" fill="#DC2626"/>
          <circle cx="52" cy="52" r="6" fill="#FCA5A5"/>
          <circle cx="76" cy="48" r="6" fill="#FCA5A5"/>
          <circle cx="66" cy="64" r="5.5" fill="#FCA5A5"/>
          <circle cx="80" cy="60" r="4" fill="#FEF08A"/>
          <circle cx="58" cy="42" r="3.5" fill="#FEF08A"/>
        </g>

        <g transform="translate(198,118)">
          <ellipse cx="86" cy="68" rx="76" ry="52" fill="#FFFFFF" stroke="#E7E2DA" stroke-width="3"/>
          <ellipse cx="86" cy="68" rx="62" ry="40" fill="#FFFBEB"/>
          <ellipse cx="64" cy="58" rx="34" ry="21" transform="rotate(-14 64 58)" fill="url(#chk)"/>
          <ellipse cx="108" cy="66" rx="32" ry="20" transform="rotate(12 108 66)" fill="#D97706"/>
          <ellipse cx="82" cy="84" rx="28" ry="16" fill="#EA580C"/>

          <circle cx="132" cy="36" r="15" fill="#FFFFFF" stroke="#E5E7EB" stroke-width="2"/>
          <circle cx="132" cy="36" r="10" fill="#B91C1C"/>
        </g>
      </svg>
    `),

    comboCay: toDataUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 240">
        <defs>
          <linearGradient id="g1" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#FFF1EB"/>
            <stop offset="100%" stop-color="#FFE0D1"/>
          </linearGradient>
        </defs>
        <rect width="320" height="240" fill="url(#g1)"/>
        <circle cx="270" cy="40" r="56" fill="#FFB81C" opacity="0.22"/>
        <circle cx="96" cy="148" r="56" fill="#C8102E"/>
        <circle cx="96" cy="148" r="46" fill="#FDE68A"/>
        <path d="M62 146c18-20 50-20 68 0-16 22-52 22-68 0z" fill="#DC2626"/>
        <circle cx="84" cy="142" r="5" fill="#FCA5A5"/>
        <circle cx="108" cy="146" r="5" fill="#FCA5A5"/>
        <circle cx="218" cy="150" r="56" fill="#FFFFFF" stroke="#E7E2DA" stroke-width="3"/>
        <ellipse cx="204" cy="142" rx="28" ry="17" transform="rotate(-12 204 142)" fill="#D97706"/>
        <ellipse cx="230" cy="160" rx="26" ry="16" transform="rotate(10 230 160)" fill="#DC2626"/>
        <rect x="148" y="56" width="28" height="46" rx="5" fill="#FFFFFF" stroke="#C8102E" stroke-width="2.5"/>
        <rect x="242" y="52" width="28" height="48" rx="5" fill="#FFFFFF" stroke="#C8102E" stroke-width="2.5"/>
      </svg>
    `),

    comboHitHa: toDataUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 240">
        <rect width="320" height="240" fill="#FFF7ED"/>
        <circle cx="270" cy="40" r="54" fill="#FFB81C" opacity="0.25"/>
        <circle cx="110" cy="140" r="60" fill="#FFFFFF" stroke="#E7E2DA" stroke-width="3"/>
        <ellipse cx="110" cy="138" rx="36" ry="22" transform="rotate(-10 110 138)" fill="#EA580C"/>
        <circle cx="216" cy="146" r="54" fill="#C8102E"/>
        <circle cx="216" cy="146" r="44" fill="#FDE68A"/>
        <path d="M184 144c18-18 46-18 64 0-16 20-48 20-64 0z" fill="#B91C1C"/>
        <rect x="200" y="34" width="32" height="54" rx="6" fill="#FFFFFF" stroke="#C8102E" stroke-width="3"/>
        <rect x="213" y="16" width="5" height="20" fill="#18181B"/>
      </svg>
    `),

    gaGion: toDataUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 240">
        <rect width="320" height="240" fill="#FFFBEB"/>
        <ellipse cx="160" cy="172" rx="112" ry="34" fill="#E7E2DA"/>
        <ellipse cx="160" cy="166" rx="110" ry="32" fill="#FFFFFF"/>
        <ellipse cx="118" cy="138" rx="44" ry="26" transform="rotate(-14 118 138)" fill="#D97706"/>
        <ellipse cx="200" cy="140" rx="44" ry="26" transform="rotate(14 200 140)" fill="#B45309"/>
        <ellipse cx="158" cy="108" rx="46" ry="27" fill="#F59E0B"/>
        <circle cx="84" cy="158" r="14" fill="#FEF3C7" stroke="#F59E0B" stroke-width="2"/>
        <circle cx="236" cy="158" r="14" fill="#FEE2E2" stroke="#C8102E" stroke-width="2"/>
      </svg>
    `),

    miY: toDataUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 240">
        <rect width="320" height="240" fill="#FFF1F2"/>
        <circle cx="160" cy="124" r="82" fill="#C8102E"/>
        <circle cx="160" cy="124" r="70" fill="#FFFFFF"/>
        <circle cx="160" cy="124" r="60" fill="#FDE68A"/>
        <path d="M112 118c24-28 72-28 96 0-20 32-76 32-96 0z" fill="#DC2626"/>
        <circle cx="138" cy="116" r="8" fill="#FCA5A5"/>
        <circle cx="182" cy="118" r="8" fill="#FCA5A5"/>
        <circle cx="160" cy="100" r="8" fill="#FCA5A5"/>
        <circle cx="152" cy="132" r="5" fill="#FEF08A"/>
        <circle cx="172" cy="130" r="5" fill="#FEF08A"/>
      </svg>
    `),

    gaSotCay: toDataUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 240">
        <rect width="320" height="240" fill="#FEF2F2"/>
        <ellipse cx="160" cy="166" rx="104" ry="34" fill="#FFFFFF" stroke="#E7E2DA" stroke-width="3"/>
        <ellipse cx="132" cy="134" rx="44" ry="26" transform="rotate(-12 132 134)" fill="#B91C1C"/>
        <ellipse cx="192" cy="142" rx="42" ry="25" transform="rotate(10 192 142)" fill="#DC2626"/>
        <ellipse cx="160" cy="112" rx="38" ry="22" fill="#991B1B"/>
        <circle cx="146" cy="108" r="4" fill="#FDE68A"/>
        <circle cx="170" cy="116" r="3.5" fill="#FDE68A"/>
        <circle cx="188" cy="136" r="3.5" fill="#FDE68A"/>
        <circle cx="128" cy="134" r="4" fill="#FDE68A"/>
      </svg>
    `),

    khoaiNuoc: toDataUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 240">
        <rect width="320" height="240" fill="#FEFCE8"/>
        <g transform="translate(56,42)">
          <rect x="16" y="12" width="14" height="72" rx="5" fill="#FACC15" transform="rotate(-8 20 40)"/>
          <rect x="34" y="0" width="14" height="84" rx="5" fill="#EAB308"/>
          <rect x="52" y="8" width="14" height="76" rx="5" fill="#FACC15" transform="rotate(6 58 40)"/>
          <rect x="68" y="18" width="14" height="66" rx="5" fill="#F59E0B" transform="rotate(12 74 44)"/>
          <path d="M8 62h82l-10 86H18z" fill="#C8102E"/>
          <path d="M24 106c16 14 34 14 50 0" stroke="#FFB81C" stroke-width="5" fill="none" stroke-linecap="round"/>
        </g>
        <g transform="translate(184,38)">
          <rect x="30" y="0" width="7" height="44" rx="3.5" fill="#18181B" transform="rotate(10 32 22)"/>
          <path d="M6 34h60l-8 118H14z" fill="#FFFFFF" stroke="#C8102E" stroke-width="4"/>
          <rect x="2" y="26" width="68" height="12" rx="6" fill="#C8102E"/>
          <circle cx="36" cy="94" r="16" fill="#C8102E"/>
          <circle cx="36" cy="94" r="8" fill="#FFB81C"/>
        </g>
      </svg>
    `),

    burger: toDataUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 240">
        <rect width="320" height="240" fill="#FFF7ED"/>
        <ellipse cx="160" cy="184" rx="96" ry="20" fill="#E7E2DA"/>
        <path d="M84 118c0-44 152-44 152 0z" fill="#F59E0B"/>
        <circle cx="132" cy="94" r="4" fill="#FEF3C7"/>
        <circle cx="160" cy="88" r="4" fill="#FEF3C7"/>
        <circle cx="188" cy="96" r="4" fill="#FEF3C7"/>
        <rect x="78" y="118" width="164" height="14" rx="7" fill="#22C55E"/>
        <rect x="82" y="132" width="156" height="12" rx="4" fill="#FACC15"/>
        <rect x="80" y="142" width="160" height="22" rx="10" fill="#7C2D12"/>
        <path d="M84 164h152v12c0 12-152 12-152 0z" fill="#D97706"/>
      </svg>
    `)
  };

  global.JollyArt = ARTWORK;
})(window);
