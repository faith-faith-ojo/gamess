/* ================================================================
   GAME NIGHT – CHARACTERS
   Draws a character head from a few numbers, e.g.
     { skin: 3, hair: 2, hairColor: 1, eyes: 0, mouth: 1, hat: 0, glasses: 0, ears: 0, bg: 2 }
   Used by the character builder, the Game Night menu and (later) online rooms.
   To add a new hat / hair / etc: add one entry to its list below.
   ================================================================ */
(function () {
  const SKIN = ["#ffe0bd", "#ffdbac", "#f1c27d", "#e0ac69", "#c68642", "#a0662f", "#8d5524", "#5c3a21"];
  const HAIR_COLOR = ["#1b1210", "#4a2c17", "#7a4a22", "#c58c3a", "#e6c27a", "#c0392b", "#7d6bff", "#e8e3dc"];
  const BG = ["#6f95ff", "#e6b85c", "#b49bff", "#ff8a3d", "#34c79a", "#ff4f7b", "#5ac8fa", "#8e8aa0"];
  const INK = "#1b1220";

  // hair: [back layer (behind head), front layer]   c = hair colour
  const HAIR = [
    { name: "Bald",      back: () => "", front: () => "" },
    { name: "Buzz",      back: () => "", front: (c) => `<path d="M26 46 Q28 27 50 27 Q72 27 74 46 Q62 36 50 36 Q38 36 26 46 Z" fill="${c}" opacity=".9"/>` },
    { name: "Short",     back: () => "", front: (c) => `<path d="M24 50 Q22 24 50 24 Q78 24 76 50 Q70 36 54 34 Q40 40 24 50 Z" fill="${c}"/>` },
    { name: "Curly",     back: () => "", front: (c) => `<g fill="${c}"><circle cx="30" cy="36" r="9"/><circle cx="42" cy="28" r="10"/><circle cx="58" cy="28" r="10"/><circle cx="70" cy="36" r="9"/><circle cx="50" cy="31" r="9"/><circle cx="26" cy="46" r="6"/><circle cx="74" cy="46" r="6"/></g>` },
    { name: "Long",      back: (c) => `<path d="M20 52 Q18 20 50 18 Q82 20 80 52 L82 86 Q66 92 50 90 Q34 92 18 86 Z" fill="${c}"/>`, front: (c) => `<path d="M24 52 Q24 24 50 24 Q76 24 76 52 Q66 34 50 33 Q34 34 24 52 Z" fill="${c}"/>` },
    { name: "Bun",       back: (c) => `<circle cx="50" cy="19" r="10" fill="${c}"/>`, front: (c) => `<path d="M24 50 Q24 26 50 26 Q76 26 76 50 Q70 36 50 35 Q30 36 24 50 Z" fill="${c}"/>` },
    { name: "Afro",      back: (c) => `<circle cx="50" cy="40" r="33" fill="${c}"/>`, front: (c) => `<path d="M25 46 Q30 32 50 31 Q70 32 75 46 Q64 38 50 38 Q36 38 25 46 Z" fill="${c}"/>` },
    { name: "Mohawk",    back: () => "", front: (c) => `<path d="M42 40 Q40 14 50 10 Q60 14 58 40 Q50 34 42 40 Z" fill="${c}"/><path d="M27 48 Q28 40 34 37 M73 48 Q72 40 66 37" stroke="${c}" stroke-width="3" opacity=".6"/>` },
    { name: "Ponytail",  back: (c) => `<path d="M68 34 Q90 40 84 70 Q80 58 72 50 Z" fill="${c}"/>`, front: (c) => `<path d="M24 50 Q24 24 50 24 Q76 24 76 48 Q62 30 40 34 Q30 38 24 50 Z" fill="${c}"/>` },
    { name: "Side part", back: () => "", front: (c) => `<path d="M24 52 Q20 24 48 22 Q78 22 77 48 Q72 30 46 30 Q38 42 24 52 Z" fill="${c}"/>` },
  ];
  const EYES = [
    { name: "Normal",    d: `<circle cx="41" cy="52" r="3.6" fill="${INK}"/><circle cx="59" cy="52" r="3.6" fill="${INK}"/><circle cx="42.2" cy="50.8" r="1.1" fill="#fff"/><circle cx="60.2" cy="50.8" r="1.1" fill="#fff"/>` },
    { name: "Happy",     d: `<path d="M37 53 Q41 48 45 53 M55 53 Q59 48 63 53" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>` },
    { name: "Wink",      d: `<circle cx="41" cy="52" r="3.6" fill="${INK}"/><path d="M55 52 Q59 49 63 52" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>` },
    { name: "Sleepy",    d: `<path d="M37 52 Q41 55 45 52 M55 52 Q59 55 63 52" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>` },
    { name: "Wide",      d: `<circle cx="41" cy="52" r="5" fill="#fff" stroke="${INK}" stroke-width="1.5"/><circle cx="59" cy="52" r="5" fill="#fff" stroke="${INK}" stroke-width="1.5"/><circle cx="41" cy="52" r="2.4" fill="${INK}"/><circle cx="59" cy="52" r="2.4" fill="${INK}"/>` },
    { name: "Angry",     d: `<circle cx="41" cy="53" r="3.2" fill="${INK}"/><circle cx="59" cy="53" r="3.2" fill="${INK}"/><path d="M35 45 L46 48 M65 45 L54 48" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>` },
  ];
  const MOUTH = [
    { name: "Smile",     d: `<path d="M42 63 Q50 70 58 63" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>` },
    { name: "Grin",      d: `<path d="M41 62 Q50 73 59 62 Z" fill="${INK}"/><path d="M44 63 L56 63" stroke="#fff" stroke-width="2"/>` },
    { name: "Tongue",    d: `<path d="M42 62 Q50 69 58 62" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/><path d="M47 65 Q50 72 53 65 Z" fill="#ff5a68"/>` },
    { name: "Surprised", d: `<ellipse cx="50" cy="65" rx="3.6" ry="4.6" fill="${INK}"/>` },
    { name: "Smirk",     d: `<path d="M43 65 Q52 66 58 61" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>` },
    { name: "Flat",      d: `<path d="M43 65 L57 65" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>` },
  ];
  const HAT = [
    { name: "None",       d: "" },
    { name: "Cap",        d: `<path d="M23 44 Q24 22 50 22 Q76 22 77 44 Z" fill="#ff4f7b"/><path d="M50 40 Q72 38 88 44 Q72 48 50 45 Z" fill="#d93a64"/><circle cx="50" cy="22" r="3" fill="#d93a64"/>` },
    { name: "Beanie",     d: `<path d="M23 46 Q23 18 50 18 Q77 18 77 46 Z" fill="#34c79a"/><rect x="21" y="40" width="58" height="9" rx="4.5" fill="#2aa37f"/><circle cx="50" cy="15" r="6" fill="#e6f7f1"/>` },
    { name: "Crown",      d: `<path d="M31 30 L34 14 L42 24 L50 10 L58 24 L66 14 L69 30 Z" fill="#e6b85c" stroke="#a8792a" stroke-width="1.5"/><circle cx="50" cy="20" r="2.4" fill="#ff4f7b"/>` },
    { name: "Party hat",  d: `<path d="M40 30 L50 4 L60 30 Z" fill="#b49bff"/><circle cx="50" cy="5" r="4" fill="#e6b85c"/><path d="M43 22 L57 22 M45 15 L55 15" stroke="#e6b85c" stroke-width="2.5"/>` },
    { name: "Headphones", d: `<path d="M22 54 Q22 18 50 18 Q78 18 78 54" fill="none" stroke="${INK}" stroke-width="5"/><rect x="16" y="48" width="12" height="18" rx="5" fill="#34c79a"/><rect x="72" y="48" width="12" height="18" rx="5" fill="#34c79a"/>` },
    { name: "Bandana",    d: `<path d="M24 42 Q26 26 50 26 Q74 26 76 42 Z" fill="#6f95ff"/><path d="M74 40 L86 36 L82 46 Z" fill="#4f73d9"/><circle cx="38" cy="34" r="1.6" fill="#fff"/><circle cx="52" cy="31" r="1.6" fill="#fff"/><circle cx="64" cy="35" r="1.6" fill="#fff"/>` },
    { name: "Cowboy",     d: `<ellipse cx="50" cy="34" rx="36" ry="7" fill="#a0662f"/><path d="M32 34 Q32 14 50 14 Q68 14 68 34 Z" fill="#b97a3d"/><rect x="32" y="27" width="36" height="4" fill="#5c3a21"/>` },
  ];
  const GLASSES = [
    { name: "None",       d: "" },
    { name: "Round",      d: `<g fill="rgba(255,255,255,.15)" stroke="${INK}" stroke-width="2.4"><circle cx="41" cy="52" r="7.5"/><circle cx="59" cy="52" r="7.5"/></g><path d="M48.5 52 L51.5 52 M33.5 51 L26 49 M66.5 51 L74 49" stroke="${INK}" stroke-width="2.4"/>` },
    { name: "Shades",     d: `<path d="M31 47 L49 47 L47 57 Q40 60 33 57 Z M51 47 L69 47 L67 57 Q60 60 53 57 Z" fill="${INK}"/><path d="M49 49 L51 49 M31 48 L25 47 M69 48 L75 47" stroke="${INK}" stroke-width="2.4"/>` },
    { name: "Hearts",     d: `<path d="M41 59 L33 51 Q31 45 36 45 Q39 45 41 48 Q43 45 46 45 Q51 45 49 51 Z M59 59 L51 51 Q49 45 54 45 Q57 45 59 48 Q61 45 64 45 Q69 45 67 51 Z" fill="#ff4f7b"/><path d="M49 50 L51 50" stroke="${INK}" stroke-width="2"/>` },
    { name: "Square",     d: `<g fill="rgba(255,255,255,.12)" stroke="${INK}" stroke-width="2.4"><rect x="33" y="46" width="15" height="11" rx="2"/><rect x="52" y="46" width="15" height="11" rx="2"/></g><path d="M48 51 L52 51 M33 50 L26 49 M67 50 L74 49" stroke="${INK}" stroke-width="2.4"/>` },
  ];
  const EARS = [
    { name: "None",       d: "" },
    { name: "Studs",      d: `<circle cx="24.5" cy="60" r="2.4" fill="#e6b85c"/><circle cx="75.5" cy="60" r="2.4" fill="#e6b85c"/>` },
    { name: "Hoops",      d: `<circle cx="24.5" cy="63" r="4.5" fill="none" stroke="#e6b85c" stroke-width="1.8"/><circle cx="75.5" cy="63" r="4.5" fill="none" stroke="#e6b85c" stroke-width="1.8"/>` },
    { name: "Freckles",   d: `<g fill="#a0662f" opacity=".55"><circle cx="35" cy="58" r="1"/><circle cx="38" cy="60" r="1"/><circle cx="34" cy="61" r="1"/><circle cx="65" cy="58" r="1"/><circle cx="62" cy="60" r="1"/><circle cx="66" cy="61" r="1"/></g>` },
  ];

  const PARTS = {
    skin: SKIN, hair: HAIR, hairColor: HAIR_COLOR, eyes: EYES, mouth: MOUTH,
    hat: HAT, glasses: GLASSES, ears: EARS, bg: BG,
  };
  const KEYS = Object.keys(PARTS);
  const pick = (list, i) => list[((+i || 0) % list.length + list.length) % list.length];

  function svg(a, size, label) {
    a = a || {};
    const skin = pick(SKIN, a.skin), hc = pick(HAIR_COLOR, a.hairColor), hair = pick(HAIR, a.hair);
    const bg = a.bg === -1 ? "transparent" : pick(BG, a.bg);
    const lab = label ? ` role="img" aria-label="${String(label).replace(/"/g, "&quot;")}"` : ` aria-hidden="true"`;
    return `<svg width="${size}" height="${size}" viewBox="0 0 100 100"${lab} style="display:block;flex:none;border-radius:50%">
      <circle cx="50" cy="50" r="50" fill="${bg}"/>
      ${hair.back(hc)}
      <rect x="42" y="72" width="16" height="14" rx="6" fill="${skin}"/>
      <path d="M24 100 Q26 82 50 82 Q74 82 76 100 Z" fill="rgba(0,0,0,.25)"/>
      <circle cx="24.5" cy="54" r="5" fill="${skin}"/><circle cx="75.5" cy="54" r="5" fill="${skin}"/>
      <circle cx="50" cy="52" r="26" fill="${skin}"/>
      ${hair.front(hc)}
      ${pick(EYES, a.eyes).d}
      ${pick(MOUTH, a.mouth).d}
      <circle cx="34" cy="60" r="3.5" fill="#ff7a8a" opacity=".3"/><circle cx="66" cy="60" r="3.5" fill="#ff7a8a" opacity=".3"/>
      ${pick(EARS, a.ears).d}
      ${pick(GLASSES, a.glasses).d}
      ${pick(HAT, a.hat).d}
    </svg>`;
  }

  function random() {
    const r = (n) => Math.floor(Math.random() * n);
    const a = {};
    KEYS.forEach((k) => (a[k] = r(PARTS[k].length)));
    if (Math.random() < .45) a.hat = 0;       // not everyone wears a hat
    if (Math.random() < .6) a.glasses = 0;
    if (Math.random() < .5) a.ears = 0;
    if (a.hair === 0 && Math.random() < .7) a.hair = 2;
    return a;
  }

  // a stable character for any name (for players without their own)
  function forName(name) {
    let h = 2166136261;
    for (const ch of String(name)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; }
    const a = {};
    KEYS.forEach((k, i) => (a[k] = (h >>> (i * 3)) % PARTS[k].length));
    a.hat = (h >>> 5) % 3 === 0 ? (h >>> 9) % HAT.length : 0;
    a.glasses = (h >>> 7) % 4 === 0 ? (h >>> 11) % GLASSES.length : 0;
    if (a.hair === 0) a.hair = 2;
    return a;
  }

  // the phone owner's profile
  const KEY = "gn_profile";
  function load() { try { return JSON.parse(localStorage.getItem(KEY) || "null"); } catch { return null; } }
  function save(p) { try { localStorage.setItem(KEY, JSON.stringify(p)); } catch {} }

  window.GNAvatar = { PARTS, KEYS, svg, random, forName, load, save };
})();
