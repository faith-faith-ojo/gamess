// ================================================================
//  GAME NIGHT – shared settings, sounds, vibration and the 3D coin
//  Every page loads this file first.  Use:
//    GN.play("win")        play a sound (only if sound is on)
//    GN.buzz([60, 40, 60]) vibrate (only if vibration is on)
//    GN.coin(el, heads, done)   toss the 3D coin inside el
// ================================================================
window.GN = (function () {
  const KEY = "gn_settings";
  const DEFAULTS = { sound: true, volume: 80, vibe: true, theme: "midnight", anim: true, confetti: true, calm: false, big: false, awake: true, reacts: true, music: true, musicVol: 60 };
  let S = { ...DEFAULTS };
  try { S = { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) || "{}") }; } catch {}

  // ---------- login gate: nothing opens before you log in ----------
  const leaving = (function gate() {
    const r = document.documentElement;
    if (r.hasAttribute("data-nogate")) return false;
    let acc = null; try { acc = JSON.parse(localStorage.getItem("gn_account") || "null"); } catch {}
    if (!acc || !acc.uid || localStorage.getItem("gn_banned")) {
      r.style.visibility = "hidden";
      const here = (location.pathname.split("/").pop() || "index.html") + location.search;
      location.replace("login.html?next=" + encodeURIComponent(here));
      return true;
    }
    return false;
  })();

  function get(k) { return S[k]; }
  function set(k, v) { S[k] = v; try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} }

  // ---------- vibration ----------
  function buzz(p) { if (!S.vibe) return; try { navigator.vibrate && navigator.vibrate(p); } catch {} }

  // ---------- sound (made with WebAudio, no files needed) ----------
  let ctx = null;
  function audio() {
    try {
      if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
      if (ctx.state === "suspended") ctx.resume();
    } catch { ctx = null; }
    return ctx;
  }
  // phones only allow sound after the first touch
  ["pointerdown", "keydown"].forEach((ev) => document.addEventListener(ev, () => { if (S.sound || S.music) { audio(); musicApply(); } }, { capture: true, passive: true }));

  let master = null;
  function out(a) {
    if (!master || master.context !== a) { master = a.createGain(); master.connect(a.destination); }
    master.gain.value = Math.max(0, Math.min(100, S.volume)) / 100 * 1.25;
    return master;
  }
  const vol = () => Math.max(0, Math.min(100, S.volume)) / 100;
  function tone(a, freq, start, dur, { type = "sine", vol = 0.15, to = null } = {}) {
    const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + start;
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(out(a)); o.start(t); o.stop(t + dur + 0.02);
  }
  function noise(a, start, dur, { vol = 0.4, from = 2000, to = 200, type = "lowpass", q = 1 } = {}) {
    const len = Math.floor(a.sampleRate * dur), buf = a.createBuffer(1, len, a.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2);
    const src = a.createBufferSource(); src.buffer = buf;
    const f = a.createBiquadFilter(), t = a.currentTime + start; f.type = type; f.Q.value = q;
    f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, t + dur);
    const g = a.createGain(); g.gain.value = vol;
    src.connect(f); f.connect(g); g.connect(out(a)); src.start(t);
  }
  const SOUNDS = {
    tap:    (a) => tone(a, 520, 0, 0.05, { vol: 0.05 }),
    pop:    (a) => tone(a, 380, 0, 0.09, { to: 900, vol: 0.12 }),
    lock:   (a) => { tone(a, 523, 0, 0.09, { vol: 0.12 }); tone(a, 784, 0.08, 0.16, { vol: 0.12 }); },
    turn:   (a) => { tone(a, 660, 0, 0.12, { vol: 0.14, type: "triangle" }); tone(a, 990, 0.12, 0.22, { vol: 0.14, type: "triangle" }); },
    card:   (a) => noise(a, 0, 0.16, { vol: 0.18, from: 5000, to: 900, type: "bandpass", q: 0.8 }),
    reveal: (a) => [523, 659, 784, 1047].forEach((f, i) => tone(a, f, i * 0.08, 0.28, { vol: 0.11, type: "triangle" })),
    secret: (a) => { tone(a, 330, 0, 0.35, { vol: 0.12, type: "triangle", to: 220 }); tone(a, 247, 0.2, 0.5, { vol: 0.1, type: "triangle", to: 165 }); },
    win:    (a) => { [523, 659, 784].forEach((f, i) => tone(a, f, i * 0.11, 0.18, { vol: 0.13, type: "square" })); tone(a, 1047, 0.36, 0.5, { vol: 0.13, type: "square" }); },
    lose:   (a) => [392, 330, 262].forEach((f, i) => tone(a, f, i * 0.16, 0.3, { vol: 0.13, type: "triangle" })),
    tick:   (a) => tone(a, 1000, 0, 0.04, { vol: 0.07, type: "square" }),
    beep:   (a) => tone(a, 880, 0, 0.22, { vol: 0.12, type: "square" }),
    boom:   (a) => { noise(a, 0, 1.2, { vol: 0.9, from: 1800, to: 120 }); tone(a, 90, 0, 0.9, { to: 30, vol: 0.6 }); },
    whoosh: (a) => noise(a, 0, 0.45, { vol: 0.35, from: 600, to: 4000, type: "bandpass", q: 1.2 }),
    flick:  (a) => { tone(a, 2600, 0, 0.06, { vol: 0.08 }); noise(a, 0, 0.5, { vol: 0.25, from: 900, to: 3500, type: "bandpass", q: 1.5 }); },
    clink:  (a) => { [[2350, 0], [3520, 0], [2350, 0.13], [3520, 0.13], [2350, 0.22]].forEach(([f, s], i) => tone(a, f, s, 0.25 - i * 0.03, { vol: i < 2 ? 0.09 : 0.04 })); },
  };
  function play(name) {
    if (!S.sound || !SOUNDS[name]) return;
    const a = audio(); if (!a) return;
    try { SOUNDS[name](a); } catch {}
  }

  // ---------- background music (a playlist of your GarageBand songs) ----------
  //  The songs play one after another by themselves. On menus at full music volume,
  //  inside games at 30 % so people can still talk. The song keeps its place when you
  //  change pages. Phones only allow sound after the first touch (Apple/Google rule),
  //  so it starts right away where the browser allows it, otherwise at the first touch.
  const SONGS = {
    main: "music-main.m4a", bg2: "music-bg2.m4a", bg3: "music-bg3.m4a",
    bg4: "music-bg4.m4a", chinese: "music-chinese.m4a", choir: "music-choir.m4a",
  };
  const THEME_SONG = { tokyo: "chinese", dark: "choir" };   // a theme can pick the first song
  const GAME_LEVEL = 0.3;                                    // 30 % inside games
  const M = { on: false, duck: 1, cur: null, gain: null, el: null, starting: false };
  const mLevel = () => (S.music ? Math.max(0, Math.min(100, S.musicVol)) / 100 * 0.55 * M.duck : 0);
  function mGain(a) {
    if (!M.gain || M.gain.context !== a) { M.gain = a.createGain(); M.gain.gain.value = 0; M.gain.connect(a.destination); }
    return M.gain;
  }
  function mFade(v, t) {
    if (!ctx || !M.gain) return;
    const g = M.gain.gain, n = ctx.currentTime;
    g.cancelScheduledValues(n); g.setValueAtTime(g.value, n); g.linearRampToValueAtTime(v, n + (t == null ? 0.9 : t));
  }
  // the order of songs for this visit (theme song first, the rest shuffled)
  function mState() {
    let st = null; try { st = JSON.parse(sessionStorage.getItem("gn_music") || "null"); } catch {}
    if (!st || !Array.isArray(st.order) || !st.order.every((k) => SONGS[k])) {
      const first = THEME_SONG[S.theme] || "main";
      const rest = Object.keys(SONGS).filter((k) => k !== first).sort(() => Math.random() - 0.5);
      st = { order: [first, ...rest], i: 0, pos: 0, at: Date.now() };
    }
    return st;
  }
  function mSave(st) {
    st = st || mState();
    if (M.el && M.cur) { st.i = st.order.indexOf(M.cur); st.pos = M.el.currentTime || 0; st.at = Date.now(); }
    try { sessionStorage.setItem("gn_music", JSON.stringify(st)); } catch {}
  }
  function mStop(t) {
    const el = M.el; M.el = null; M.cur = null;
    mFade(0, t == null ? 0.4 : t);
    setTimeout(() => { try { el && el.pause(); } catch {} }, 500);
  }
  function mPlay(st) {
    const a = ctx; if (!a || a.state !== "running" || M.starting) return;
    const key = st.order[((st.i % st.order.length) + st.order.length) % st.order.length];
    const el = new Audio(SONGS[key]); el.preload = "auto"; el.crossOrigin = "anonymous";
    a.createMediaElementSource(el).connect(mGain(a));
    // continue where it was (as if it kept playing while the page changed)
    const off = st.pos + (Date.now() - st.at) / 1000;
    if (off > 0.5) el.addEventListener("loadedmetadata", () => {
      if (off < el.duration - 1) { try { el.currentTime = off; } catch {} } else next();
    }, { once: true });
    const next = () => {
      if (M.el !== el) return;
      const s2 = mState(); s2.i = (s2.order.indexOf(key) + 1) % s2.order.length; s2.pos = 0; s2.at = Date.now();
      try { sessionStorage.setItem("gn_music", JSON.stringify(s2)); } catch {}
      M.el = null; M.cur = null; try { el.pause(); } catch {}
      mPlay(s2);
    };
    el.addEventListener("ended", next);
    el.addEventListener("error", () => setTimeout(next, 1500));
    M.starting = true;
    el.play().then(() => {
      M.el = el; M.cur = key; mFade(mLevel(), 1.2);
      st.i = st.order.indexOf(key); st.pos = el.currentTime || 0; st.at = Date.now(); mSave(st);
    }).catch(() => {}).finally(() => { M.starting = false; });
  }
  function musicApply() {
    const want = S.music && M.on && !document.hidden;
    if (!want) { if (M.el) { mSave(); mStop(); } return; }
    if (!ctx || ctx.state !== "running") return;
    if (M.el) { mFade(mLevel(), 0.6); return; }
    mPlay(mState());
  }
  // pages: GN.music(true | false, duck)  duck = 1 on menus, 0.3 in games
  function music(on, duck) {
    M.on = !!on; if (duck != null) M.duck = duck;
    musicApply();
  }
  function pageMusic() {
    const b = document.body; if (!b) return;
    if (b.dataset.music === "manual") return;               // the room page decides itself
    if (/admin\.html/.test(location.pathname)) return music(false);
    music(true, b.dataset.game ? GAME_LEVEL : 1);
  }
  // try to start without a touch (works on computers and phones that allow it)
  function tryAutoplay() {
    if (!S.music) return;
    try { const a = audio(); if (a && a.state !== "running") a.resume().then(musicApply).catch(() => {}); else musicApply(); } catch {}
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => { pageMusic(); tryAutoplay(); });
  else { pageMusic(); tryAutoplay(); }
  ["touchstart", "click"].forEach((ev) => document.addEventListener(ev, () => { if (S.music) { audio(); musicApply(); } }, { capture: true, passive: true }));
  document.addEventListener("visibilitychange", () => { if (document.hidden) { mSave(); if (M.el) mStop(0.2); } else musicApply(); });
  window.addEventListener("pagehide", () => mSave());
  const GAME_MUSIC_LEVEL = GAME_LEVEL;

  // soft click on every big button
  document.addEventListener("click", (e) => { const b = e.target.closest(".btn"); if (b && !b.disabled) play("tap"); }, true);

  // ---------- 3D coin ----------
  const css = `
  .gn-coin-stage { position: relative; width: 190px; height: 300px; margin: 0 auto; perspective: 900px; }
  .gn-coin-shadow { position: absolute; left: 50%; bottom: 6px; width: 150px; height: 22px; margin-left: -75px; border-radius: 50%;
    background: radial-gradient(closest-side, rgba(0,0,0,.55), transparent); }
  .gn-coin { position: absolute; left: 50%; bottom: 20px; width: 170px; height: 170px; margin-left: -85px; transform-style: preserve-3d; }
  .gn-coin .gn-face, .gn-coin .gn-edge { position: absolute; inset: 0; border-radius: 50%; }
  .gn-coin .gn-face { backface-visibility: hidden; -webkit-backface-visibility: hidden; display: grid; place-items: center;
    background: radial-gradient(circle at 32% 28%, #fff3c8 0%, #f3cf7a 30%, #e2aa45 62%, #b57a24 100%);
    box-shadow: inset 0 0 0 7px #c98f33, inset 0 0 0 10px #f6dd9a, inset 0 0 0 14px #b98129, inset 0 -10px 24px rgba(90,50,0,.45); }
  .gn-coin .gn-face span { display: flex; flex-direction: column; align-items: center; gap: 2px; color: #5a3608;
    font-family: "Bagel Fat One", "Arial Black", sans-serif; font-size: 28px; letter-spacing: 1px; text-shadow: 0 1px 0 rgba(255,240,200,.8); }
  .gn-coin .gn-face svg { width: 52px; height: 52px; }
  .gn-coin .gn-back { transform: rotateX(180deg); }
  .gn-coin .gn-edge { background: #a8701e; }
  .gn-coin .gn-shine { position: absolute; inset: 0; border-radius: 50%; pointer-events: none; backface-visibility: hidden;
    background: linear-gradient(115deg, transparent 35%, rgba(255,255,255,.55) 48%, transparent 60%); background-size: 260% 100%; background-position: 100% 0; }
  .gn-coin.landed .gn-shine { animation: gnshine 1s .1s ease-out; }
  @keyframes gnshine { to { background-position: -60% 0; } }`;
  function addCSS() {
    if (document.getElementById("gn-coin-css")) return;
    const s = document.createElement("style"); s.id = "gn-coin-css"; s.textContent = css; document.head.appendChild(s);
  }
  const EYE = `<svg viewBox="0 0 24 24" fill="none" stroke="#5a3608" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3" fill="#5a3608"/></svg>`;
  const LOCK = `<svg viewBox="0 0 24 24" fill="none" stroke="#5a3608" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="11" width="16" height="10" rx="2" fill="#5a3608"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>`;

  // build (or reset) a coin inside el, showing heads
  function coinSetup(el, labels) {
    addCSS();
    const L = { heads: "HEADS", tails: "TAILS", ...(labels || {}) };
    let edges = "";
    for (let i = -6; i <= 6; i++) edges += `<div class="gn-edge" style="transform:translateZ(${i * 0.7}px)"></div>`;
    el.innerHTML = `<div class="gn-coin-stage" role="img" aria-label="Coin">
      <div class="gn-coin-shadow"></div>
      <div class="gn-coin">${edges}
        <div class="gn-face gn-front" style="transform:translateZ(4.5px)"><span>${EYE}${L.heads}</span></div>
        <div class="gn-face gn-back" style="transform:rotateX(180deg) translateZ(4.5px)"><span>${LOCK}${L.tails}</span></div>
        <div class="gn-shine" style="transform:translateZ(4.6px)"></div>
      </div></div>`;
    el._gnRot = 0;
    return el;
  }

  // toss the coin: it flies up, flips end over end, lands with a bounce on the right side
  function coin(el, heads, done, labels) {
    if (!el.querySelector(".gn-coin")) coinSetup(el, labels);
    const c = el.querySelector(".gn-coin"), sh = el.querySelector(".gn-coin-shadow"), shine = el.querySelector(".gn-shine");
    c.classList.remove("landed");
    shine.style.transform = heads ? "translateZ(4.6px)" : "rotateX(180deg) translateZ(4.6px)";
    const turns = 6 + Math.floor(Math.random() * 2);
    const end = turns * 360 + (heads ? 0 : 180);
    const tilt = (Math.random() * 16 - 8).toFixed(1);
    const D = 1900;
    play("flick"); buzz(15);
    if (!c.animate) {               // very old browser: just show the side
      c.style.transform = `rotateX(${end}deg)`; play("clink"); done && setTimeout(done, 300); return;
    }
    c.animate([
      { transform: `translateY(0) rotateX(0deg) rotateZ(0deg)`, offset: 0, easing: "cubic-bezier(.2,.65,.4,1)" },
      { transform: `translateY(-150px) rotateX(${end * 0.55}deg) rotateZ(${tilt}deg) scale(1.08)`, offset: 0.45, easing: "cubic-bezier(.6,0,.9,.5)" },
      { transform: `translateY(0) rotateX(${end - 25}deg) rotateZ(${tilt / 2}deg)`, offset: 0.82, easing: "ease-out" },
      { transform: `translateY(-16px) rotateX(${end + 8}deg) rotateZ(0deg)`, offset: 0.91, easing: "ease-in" },
      { transform: `translateY(0) rotateX(${end}deg) rotateZ(0deg)`, offset: 1 },
    ], { duration: D, fill: "forwards" });
    sh.animate([
      { transform: "scale(1)", opacity: 1 },
      { transform: "scale(.45)", opacity: .35, offset: 0.45 },
      { transform: "scale(1)", opacity: 1, offset: 0.82 },
      { transform: "scale(.85)", opacity: .8, offset: 0.91 },
      { transform: "scale(1)", opacity: 1 },
    ], { duration: D, fill: "forwards" });
    setTimeout(() => { play("clink"); buzz([30, 60, 20]); }, D * 0.82);
    setTimeout(() => { c.classList.add("landed"); done && done(); }, D + 150);
  }

  // ---------- themes ----------
  const THEMES = {
    midnight: { name: "Midnight", bg1: "#120b1f", bg2: "#3a1238", orbs: ["#ff4f7b", "#6f95ff", "#e6b85c"] },
    neon:     { name: "Neon",     bg1: "#060818", bg2: "#24094f", orbs: ["#00e5ff", "#ff2bd6", "#7c4dff"] },
    sunset:   { name: "Sunset",   bg1: "#22081a", bg2: "#6e2416", orbs: ["#ff8a3d", "#ff4f7b", "#ffd166"] },
    ocean:    { name: "Ocean",    bg1: "#031423", bg2: "#0c4257", orbs: ["#34c79a", "#4fc3ff", "#6f95ff"] },
    // picture themes (background art + their own floating particles)
    tokyo:    { name: "Tokyo",    bg1: "#140826", bg2: "#3a1146", orbs: ["#ff4f7b", "#7ee0ff", "#ffd37a"], art: "theme-tokyo.svg", fx: "petals" },
    science:  { name: "Science",  bg1: "#030b16", bg2: "#0a2a4a", orbs: ["#4fc3ff", "#34c79a", "#7ee0ff"], art: "theme-science.svg", fx: "bubbles" },
    elements: { name: "Elements", bg1: "#0d0a16", bg2: "#2a1d3a", orbs: ["#ff9a3d", "#4fc3ff", "#34c79a"], art: "theme-elements.svg", fx: "embers" },
    dark:     { name: "Dark",     bg1: "#040306", bg2: "#140914", orbs: ["#5a3a6e", "#ff3b4f", "#2a1a33"], art: "theme-dark.svg", fx: "fog" },
  };
  function applyTheme() {
    const t = THEMES[S.theme] ? S.theme : "midnight";
    const T = THEMES[t], r = document.documentElement;
    r.dataset.theme = t;
    r.style.setProperty("--bg1", T.bg1); r.style.setProperty("--bg2", T.bg2);
    r.style.setProperty("--art", T.art ? `url("${T.art}")` : "none");
    r.style.setProperty("--orb1", T.orbs[0]); r.style.setProperty("--orb2", T.orbs[1]); r.style.setProperty("--orb3", T.orbs[2]);
    r.style.background = `linear-gradient(160deg, ${T.bg1}, ${T.bg2}) fixed ${T.bg1}`;
    const m = document.querySelector('meta[name="theme-color"]'); if (m) m.content = T.bg1;
  }
  applyTheme();
  // calm mode (fewer animations) and bigger text
  function applyFlags() {
    const r = document.documentElement;
    if (S.calm) r.dataset.calm = ""; else delete r.dataset.calm;
    if (S.big) r.dataset.big = ""; else delete r.dataset.big;
  }
  applyFlags();

  // ---------- intro animation: once each time the app is opened ----------
  (function splash() {
    if (leaving || /admin\.html/.test(location.pathname)) return;
    try { if (sessionStorage.getItem("gn_splash")) return; sessionStorage.setItem("gn_splash", "1"); } catch { return; }
    ["bagel-fat-one.woff2", "nunito-800.woff2"].forEach((f) => {
      const l = document.createElement("link"); l.rel = "preload"; l.as = "font"; l.type = "font/woff2"; l.crossOrigin = "anonymous"; l.href = f; document.head.appendChild(l);
    });
    const calm = S.calm || (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
    const st = document.createElement("style"); st.id = "gn-splash-css";
    st.textContent = `
    .gn-splash { position: fixed; inset: 0; z-index: 2147483000; display: grid; place-items: center; overflow: hidden; cursor: pointer;
      background: radial-gradient(120% 80% at 50% 40%, var(--bg2, #3a1238) 0%, #1a0f2b 55%, #0b0614 100%);
      font-family: "Nunito", system-ui, sans-serif; font-weight: 800; color: #f4eefc; -webkit-tap-highlight-color: transparent;
      animation: spOut .55s cubic-bezier(.6,0,.4,1) ${calm ? ".7s" : "2.75s"} forwards; }
    .gn-splash.bye { animation: spOut .35s ease forwards !important; }
    @keyframes spOut { to { opacity: 0; transform: scale(1.08); visibility: hidden; } }
    .gn-splash .st { position: absolute; border-radius: 50%; background: #fff; opacity: 0; animation: spTw 2.4s ease-in-out infinite; }
    @keyframes spTw { 0% { opacity: 0; } 30% { opacity: .8; } 60% { opacity: .25; } 100% { opacity: .7; } }
    .gn-splash .glow { position: absolute; width: 520px; height: 520px; border-radius: 50%; background: radial-gradient(closest-side, rgba(255,79,123,.35), transparent); opacity: 0; animation: spGlow 1.6s ease-out .3s forwards; }
    @keyframes spGlow { from { opacity: 0; transform: scale(.4); } to { opacity: 1; transform: scale(1); } }
    .gn-splash .wrap { position: relative; display: flex; flex-direction: column; align-items: center; animation: spLift .5s ease-in 2.6s forwards; }
    @keyframes spLift { to { transform: translateY(-14px) scale(1.04); } }
    .gn-splash .moon { font-size: 70px; line-height: 1; transform: translateY(-60vh) rotate(-40deg); filter: drop-shadow(0 0 24px rgba(230,184,92,.7));
      animation: spMoon .9s cubic-bezier(.3,1.5,.5,1) .15s forwards, spMoonGlow 1.4s ease-in-out 1.05s infinite alternate; }
    @keyframes spMoon { to { transform: translateY(0) rotate(0); } }
    @keyframes spMoonGlow { to { filter: drop-shadow(0 0 40px rgba(230,184,92,1)); } }
    .gn-splash .word { font-family: "Bagel Fat One", "Arial Black", sans-serif; font-size: 72px; line-height: .95; display: flex; }
    .gn-splash .word.n { color: #e6b85c; }
    .gn-splash .word i { font-style: normal; display: inline-block; opacity: 0; transform: scale(0) rotate(-20deg); animation: spPop .5s cubic-bezier(.3,1.8,.5,1) forwards; }
    @keyframes spPop { to { opacity: 1; transform: scale(1) rotate(0); } }
    .gn-splash .ring { position: absolute; left: 50%; top: 50%; width: 0; height: 0; }
    .gn-splash .ring b { position: absolute; font-size: 34px; left: -20px; top: -20px; width: 40px; height: 40px; display: grid; place-items: center; opacity: 0; animation: spOrb .8s cubic-bezier(.2,1.4,.4,1) forwards; }
    @keyframes spOrb { from { opacity: 0; transform: translate(0,0) scale(.2); } to { opacity: 1; transform: translate(var(--x), var(--y)) scale(1); } }
    .gn-splash .ring b span { display: inline-block; animation: spFloat 1.6s ease-in-out infinite alternate; }
    @keyframes spFloat { from { transform: translateY(-5px) rotate(-8deg); } to { transform: translateY(5px) rotate(8deg); } }
    .gn-splash .tag { margin-top: 18px; font-size: 16px; letter-spacing: 2px; text-transform: uppercase; color: #b9adc9; opacity: 0; transform: translateY(10px); animation: spTag .5s ease-out 1.95s forwards; }
    @keyframes spTag { to { opacity: 1; transform: translateY(0); } }
    .gn-splash .skip { position: absolute; bottom: calc(env(safe-area-inset-bottom) + 26px); font-size: 13px; color: rgba(255,255,255,.4); opacity: 0; animation: spTag .4s ease-out .8s forwards; }
    .gn-splash.calm * { animation-duration: .01s !important; animation-delay: 0s !important; }`;
    document.head.appendChild(st);
    const el = document.createElement("div");
    el.className = "gn-splash" + (calm ? " calm" : ""); el.setAttribute("aria-hidden", "true");
    let stars = "";
    for (let i = 0; i < 40; i++) { const z = (Math.random() * 2 + 1).toFixed(1); stars += `<i class="st" style="left:${(Math.random() * 100).toFixed(1)}%;top:${(Math.random() * 100).toFixed(1)}%;width:${z}px;height:${z}px;animation-delay:${(Math.random() * .8).toFixed(2)}s"></i>`; }
    const pop = (w, t0) => [...w].map((c, i) => `<i style="animation-delay:${(t0 + i * .07).toFixed(2)}s">${c}</i>`).join("");
    const icons = ["🎲", "🕵️", "✋", "👑", "💣", "🤫"];
    const ring = icons.map((e, i) => { const a = (i / icons.length) * Math.PI * 2;
      return `<b style="--x:${(Math.cos(a) * 168).toFixed(0)}px;--y:${(Math.sin(a) * 244).toFixed(0)}px;animation-delay:${(1.45 + i * .06).toFixed(2)}s"><span style="animation-delay:-${(i * .3).toFixed(1)}s">${e}</span></b>`; }).join("");
    el.innerHTML = `${stars}<div class="glow"></div><div class="wrap"><div class="moon">🌙</div><div class="word">${pop("Game", .7)}</div><div class="word n">${pop("Night", 1.05)}</div><div class="tag">Party games for your crew</div></div><div class="ring">${ring}</div><div class="skip">Tap to skip</div>`;
    document.documentElement.appendChild(el);
    const done = () => { el.remove(); st.remove(); };
    el.addEventListener("animationend", (e) => { if (e.target === el) done(); });
    el.addEventListener("pointerdown", () => { el.classList.add("bye"); setTimeout(done, 380); }, { once: true });
    setTimeout(done, calm ? 1600 : 3800);   // safety net
  })();

  // ---------- page look: animated background, screen transitions ----------
  const lookCSS = `
  @view-transition { navigation: auto; }
  ::view-transition-old(root) { animation: gnPageOut .22s ease both; }
  ::view-transition-new(root) { animation: gnPageIn .3s ease both; }
  @keyframes gnPageOut { to { opacity: 0; transform: scale(.985); } }
  @keyframes gnPageIn { from { opacity: 0; transform: translateY(10px); } }
  .screen.active { animation: gnScreenIn .4s cubic-bezier(.2,.8,.2,1) both !important; }
  @keyframes gnScreenIn { from { opacity: 0; transform: translateX(26px) scale(.985); } }
  main { position: relative; }
  .gn-bg { position: fixed; inset: 0; z-index: 0; pointer-events: none; overflow: hidden; }
  .gn-bg .orb { position: absolute; width: 75vmax; height: 75vmax; border-radius: 50%; opacity: .22; will-change: transform; }
  .gn-bg .o1 { left: -30vmax; top: -30vmax; background: radial-gradient(closest-side, var(--orb1), transparent); animation: gnDrift1 22s ease-in-out infinite alternate; }
  .gn-bg .o2 { right: -35vmax; top: 20vh; background: radial-gradient(closest-side, var(--orb2), transparent); animation: gnDrift2 28s ease-in-out infinite alternate; }
  .gn-bg .o3 { left: -10vmax; bottom: -45vmax; background: radial-gradient(closest-side, var(--orb3), transparent); opacity: .14; animation: gnDrift3 25s ease-in-out infinite alternate; }
  @keyframes gnDrift1 { to { transform: translate(28vw, 22vh) scale(1.15); } }
  @keyframes gnDrift2 { to { transform: translate(-30vw, 18vh) scale(.9); } }
  @keyframes gnDrift3 { to { transform: translate(22vw, -20vh) scale(1.2); } }
  .gn-bg .st { position: absolute; border-radius: 50%; background: #fff; opacity: .12; animation: gnTw ease-in-out infinite; }
  @keyframes gnTw { 50% { opacity: .65; transform: scale(1.5); } }
  body.p-fun .gn-bg, body.p-curiosity .gn-bg, body.p-spicy .gn-bg, body.p-adult .gn-bg,
  body.t-fun .gn-bg, body.t-curiosity .gn-bg, body.t-spicy .gn-bg, body.t-adult .gn-bg, body.t-mine .gn-bg, body.p-mine .gn-bg, body.hot .gn-bg, body.boom .gn-bg { opacity: .45; }
  html[data-calm] *, html[data-calm] *::before, html[data-calm] *::after { animation-duration: .01s !important; animation-iteration-count: 1 !important; transition-duration: .01s !important; }
  html[data-big] main { zoom: 1.12; width: calc(100vw / 1.12); }
  .gn-bg .art { position: absolute; inset: 0; width: auto; height: auto; border-radius: 0; opacity: 1; animation: none; background: var(--art) center bottom / cover no-repeat; }
  .gn-bg .shade { position: absolute; inset: 0; width: auto; height: auto; background: linear-gradient(180deg, rgba(0,0,0,.12) 0%, rgba(0,0,0,.42) 38%, rgba(0,0,0,.42) 70%, rgba(0,0,0,.2) 100%); }
  .gn-bg .fx { position: absolute; top: 0; pointer-events: none; will-change: transform; }
  .gn-bg .petal { width: 10px; height: 7px; border-radius: 80% 10% 80% 10%; background: #ffb3cf; opacity: .8; animation: gnFall linear infinite; }
  @keyframes gnFall { from { transform: translate(0, -8vh) rotate(0); } 50% { transform: translate(var(--dx), 50vh) rotate(260deg); } to { transform: translate(calc(var(--dx) * -.5), 108vh) rotate(540deg); } }
  .gn-bg .bubble { border-radius: 50%; border: 1.5px solid rgba(126,224,255,.45); background: rgba(126,224,255,.06); animation: gnRise linear infinite; }
  @keyframes gnRise { from { transform: translate(0, 108vh); opacity: 0; } 10% { opacity: 1; } 50% { transform: translate(var(--dx), 50vh); } 90% { opacity: .8; } to { transform: translate(0, -8vh); opacity: 0; } }
  .gn-bg .ember { width: 4px; height: 4px; border-radius: 50%; background: var(--c); box-shadow: 0 0 8px 2px var(--c); animation: gnRise linear infinite; }
  .gn-bg .fog { width: 140vw; height: 30vh; left: -20vw; border-radius: 50%; background: radial-gradient(closest-side, rgba(120,80,150,.18), transparent); animation: gnFog ease-in-out infinite alternate; }
  @keyframes gnFog { from { transform: translateX(-15vw); } to { transform: translateX(15vw); } }
  @media (prefers-reduced-motion: reduce) { .gn-bg .orb, .gn-bg .st, .gn-bg .fx { animation: none; } .screen.active { animation: none !important; } }`;
  const lk = document.createElement("style"); lk.id = "gn-look-css"; lk.textContent = lookCSS; document.head.appendChild(lk);

  function addBackground() {
    const T = THEMES[S.theme] || THEMES.midnight;
    const moving = S.anim && !S.calm;
    if ((!moving && !T.art) || document.querySelector(".gn-bg") || document.documentElement.dataset.nobg !== undefined) return;
    const bg = document.createElement("div"); bg.className = "gn-bg"; bg.setAttribute("aria-hidden", "true");
    const R = (a, b) => (a + Math.random() * (b - a)).toFixed(1);
    if (T.art) {            // picture theme: the art, a shade so text stays readable, and its particles
      let h = `<div class="art"></div><div class="shade"></div>`;
      if (moving) {
        const n = { petals: 18, bubbles: 14, embers: 22, fog: 4 }[T.fx] || 0;
        for (let i = 0; i < n; i++) {
          if (T.fx === "petals") h += `<i class="fx petal" style="left:${R(-5, 100)}%;--dx:${R(-60, 60)}px;animation-duration:${R(9, 16)}s;animation-delay:-${R(0, 16)}s;transform-origin:center;scale:${R(.7, 1.3)}"></i>`;
          if (T.fx === "bubbles") { const z = R(6, 18); h += `<i class="fx bubble" style="left:${R(0, 100)}%;width:${z}px;height:${z}px;--dx:${R(-30, 30)}px;animation-duration:${R(12, 22)}s;animation-delay:-${R(0, 22)}s"></i>`; }
          if (T.fx === "embers") h += `<i class="fx ember" style="left:${R(0, 100)}%;--dx:${R(-40, 40)}px;--c:${["#ff9a3d", "#ffd37a", "#4fc3ff", "#cdeee8", "#ff4f1f"][i % 5]};animation-duration:${R(7, 14)}s;animation-delay:-${R(0, 14)}s"></i>`;
          if (T.fx === "fog") h += `<i class="fx fog" style="top:${R(10, 85)}%;animation-duration:${R(14, 24)}s;animation-delay:-${R(0, 20)}s"></i>`;
        }
      }
      bg.innerHTML = h;
      if (document.body) document.body.prepend(bg);
      return;
    }
    let h = `<i class="orb o1"></i><i class="orb o2"></i><i class="orb o3"></i>`;
    for (let i = 0; i < 26; i++) {
      const s = (Math.random() * 2 + 1.5).toFixed(1);
      h += `<i class="st" style="left:${(Math.random() * 100).toFixed(1)}%;top:${(Math.random() * 100).toFixed(1)}%;width:${s}px;height:${s}px;animation-duration:${(Math.random() * 4 + 3).toFixed(1)}s;animation-delay:-${(Math.random() * 5).toFixed(1)}s"></i>`;
    }
    bg.innerHTML = h;
    if (document.body) document.body.prepend(bg);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", addBackground); else addBackground();

  // ---------- confetti ----------
  function confetti(power) {
    if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const cv = document.createElement("canvas"), W = innerWidth, H = innerHeight, dpr = Math.min(2, devicePixelRatio || 1);
    cv.width = W * dpr; cv.height = H * dpr;
    cv.style.cssText = "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:9999";
    document.body.appendChild(cv);
    const c = cv.getContext("2d"); c.scale(dpr, dpr);
    const cols = ["#e6b85c", "#ff4f7b", "#6f95ff", "#34c79a", "#b49bff", "#ffffff"];
    const N = power || 140, P = [];
    for (let i = 0; i < N; i++) {
      const left = i % 2 === 0;
      P.push({ x: left ? -10 : W + 10, y: H * (0.55 + Math.random() * 0.2),
               vx: (left ? 1 : -1) * (4 + Math.random() * 7), vy: -(9 + Math.random() * 9),
               w: 6 + Math.random() * 6, h: 8 + Math.random() * 8, r: Math.random() * 6, vr: Math.random() * .3 - .15,
               col: cols[i % cols.length], round: Math.random() < .25 });
    }
    const start = performance.now();
    (function frame(t) {
      const age = t - start;
      c.clearRect(0, 0, W, H);
      P.forEach((p) => {
        p.vy += 0.32; p.vx *= 0.985; p.vy *= 0.985; p.x += p.vx; p.y += p.vy; p.r += p.vr;
        c.save(); c.translate(p.x, p.y); c.rotate(p.r); c.globalAlpha = Math.max(0, 1 - Math.max(0, age - 2200) / 800);
        c.fillStyle = p.col;
        if (p.round) { c.beginPath(); c.arc(0, 0, p.w / 2, 0, 7); c.fill(); }
        else c.fillRect(-p.w / 2, -p.h / 2 * Math.abs(Math.cos(p.r * 2)), p.w, p.h * Math.abs(Math.cos(p.r * 2)) + 1);
        c.restore();
      });
      if (age < 3000) requestAnimationFrame(frame); else cv.remove();
    })(start);
  }
  // confetti comes with every "win" sound (even with sound off)
  const playSound = play;
  function playAll(name) { if (name === "win" && S.confetti && !S.calm) confetti(); playSound(name); }

  function setLook(k, v) {
    set(k, v);
    if (k === "theme") { applyTheme(); const b = document.querySelector(".gn-bg"); if (b) b.remove(); addBackground(); }
    if (k === "music" || k === "musicVol") { if (v && k === "music") audio(); musicApply(); }
    if (k === "theme") { try { const st = JSON.parse(sessionStorage.getItem("gn_music") || "null"); if (!st || !M.el) sessionStorage.removeItem("gn_music"); } catch {} }
    if (k === "calm" || k === "big") applyFlags();
    if (k === "calm" || k === "anim") { const b = document.querySelector(".gn-bg"); if (b) b.remove(); addBackground(); }
  }

  // ---------- keep the screen on during games ----------
  let lock = null;
  async function wake() {
    if (!S.awake || !document.body || !("wakeLock" in navigator)) return;
    const isGame = document.body.dataset.game || /room\.html/.test(location.pathname);
    if (!isGame || document.hidden || lock) return;
    try { lock = await navigator.wakeLock.request("screen"); lock.addEventListener("release", () => (lock = null)); } catch {}
  }
  document.addEventListener("visibilitychange", wake);
  document.addEventListener("pointerdown", wake, { passive: true });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", wake); else wake();
  const VERSION = "2.6";

  // ---------- game locks (set by the admin; last known state saved on this phone) ----------
  function lockInfo(game) {
    const L = readJSON("gn_locks", null);
    const g = L && L.games && L.games[game];
    if (!g) return { locked: false };
    if (L.uid && (g.players || []).includes(L.uid)) return { locked: true, code: false };
    if (g.all) {
      if (g.hasCode && L.unlocked && L.unlocked[game] === g.codeV) return { locked: false };
      return { locked: true, code: !!g.hasCode };
    }
    return { locked: false };
  }
  // a locked game page sends you back to the hub
  function guard() {
    const game = document.body && document.body.dataset.game;
    if (game && lockInfo(game).locked) location.replace("index.html?locked=" + encodeURIComponent(game));
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", guard); else guard();

  // ---------- your own questions ----------
  //  saved per game in localStorage "gn_custom_<game>" as a list of lines
  const applyFns = {};
  function customGet(game) { try { const l = JSON.parse(localStorage.getItem("gn_custom_" + game) || "[]"); return Array.isArray(l) ? l : []; } catch { return []; } }
  function customSet(game, list) {
    try { localStorage.setItem("gn_custom_" + game, JSON.stringify(list)); } catch {}
    (applyFns[game] || []).forEach((f) => { try { f(list); } catch {} });
  }
  // a question file registers how to add the custom list into its packs
  function custom(game, apply) { (applyFns[game] = applyFns[game] || []).push(apply); try { apply(customGet(game)); } catch {} }

  const edCSS = `
  .gn-ed { position: fixed; inset: 0; z-index: 80; display: flex; justify-content: center; background: linear-gradient(160deg, var(--bg1, #120b1f), var(--bg2, #3a1238)); overflow-y: auto; }
  .gn-ed-in { width: 100%; max-width: 460px; min-height: 100%; display: flex; flex-direction: column; gap: 14px; padding: calc(env(safe-area-inset-top) + 18px) 22px calc(env(safe-area-inset-bottom) + 22px); color: #f4eefc; font-family: "Nunito", system-ui, sans-serif; font-weight: 800; }
  .gn-ed h2 { font-family: "Bagel Fat One", "Arial Black", sans-serif; font-weight: 400; font-size: 34px; line-height: 1.05; }
  .gn-ed .gn-hint { color: #b9adc9; font-size: 14px; line-height: 1.45; }
  .gn-ed form { display: flex; gap: 8px; }
  .gn-ed input { flex: 1; min-width: 0; height: 52px; border-radius: 14px; border: 1.5px solid rgba(255,255,255,.18); background: rgba(0,0,0,.25); color: #fff; font: inherit; font-size: 16px; padding: 0 14px; }
  .gn-ed input:focus { outline: none; border-color: #e6b85c; }
  .gn-ed form button { flex: none; width: 52px; height: 52px; border-radius: 14px; border: none; background: #e6b85c; color: #16101f; font-size: 26px; cursor: pointer; }
  .gn-ed ul { list-style: none; display: flex; flex-direction: column; gap: 8px; }
  .gn-ed li { display: flex; align-items: center; gap: 10px; padding: 10px 8px 10px 14px; border-radius: 14px; background: rgba(255,255,255,.08); font-size: 15px; line-height: 1.35; }
  .gn-ed li span { flex: 1; min-width: 0; overflow-wrap: anywhere; }
  .gn-ed li small { color: #b9adc9; }
  .gn-ed li button { flex: none; width: 40px; height: 40px; border-radius: 10px; border: none; background: rgba(255,255,255,.08); color: #b9adc9; font-size: 20px; cursor: pointer; }
  .gn-ed .gn-empty { text-align: center; color: #b9adc9; font-size: 14px; padding: 18px 0; }
  .gn-ed .gn-done { min-height: 56px; border-radius: 18px; border: none; background: #e6b85c; color: #16101f; font: inherit; font-size: 18px; font-weight: 900; cursor: pointer; margin-top: auto; }
  .gn-ed .gn-err { color: #ff8aa6; font-size: 13px; min-height: 16px; }
  .gn-ed button:focus-visible, .gn-ed input:focus-visible { outline: 3px solid #e6b85c; outline-offset: 2px; }
  .gn-mine { display: flex; align-items: center; justify-content: center; gap: 8px; width: 100%; min-height: 48px; border-radius: 14px; border: 1.5px dashed rgba(255,255,255,.28); background: rgba(255,255,255,.04); color: inherit; font: inherit; font-size: 15px; cursor: pointer; }
  .gn-mine b { padding: 2px 8px; border-radius: 999px; background: rgba(230,184,92,.2); color: #e6b85c; font-size: 13px; }
  .gn-mine:focus-visible { outline: 3px solid #e6b85c; outline-offset: 2px; }`;
  function edStyle() { if (document.getElementById("gn-ed-css")) return; const s = document.createElement("style"); s.id = "gn-ed-css"; s.textContent = edCSS; document.head.appendChild(s); }
  const escH = (t) => String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  edStyle();   // the dashed "✏️ Add your own" button needs these styles right away
  // opens the "your own questions" screen
  //  o = { title, hint, placeholder, prefix, split (for "word | hint"), onClose }
  const CFG = {
    "most-likely-to": { title: "Who is most likely to…", prefix: "Who is most likely to", clean: (t) => (/^who\b/i.test(t) ? (t[0].toUpperCase() + t.slice(1)).replace(/\?*$/, "?") : t.replace(/\?+$/, "").trim()),
      hint: "Finish the sentence <b>“Who is most likely to…”</b>, or type a full question that starts with <b>Who</b>, like <b>“Who is the funniest here?”</b>. They go into the <b>Mine</b> pack.", placeholder: "e.g. be late to their own wedding" },
    imposter: { title: "Your own words", split: true, clean: (t) => t.split("|").map((x) => x.trim()).filter(Boolean).slice(0, 2).join(" | "),
      hint: "Type a word, then <b>|</b> and a hint for the imposter. The hint is optional. Example: <b>Pizza | Round</b>. They go into the <b>✏️ Mine</b> category.", placeholder: "Word | hint" },
    paranoia: { title: "Your own questions",
      hint: "Write questions that are answered with a <b>name</b>, like <b>“Who here…?”</b>. They go into the <b>Mine</b> section.", placeholder: "e.g. Who here would survive a week without TikTok?" },
  };
  function editCustom(game, o) {
    o = { ...(CFG[game] || {}), ...o };
    edStyle();
    const box = document.createElement("div"); box.className = "gn-ed";
    box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true"); box.setAttribute("aria-label", o.title);
    box.innerHTML = `<div class="gn-ed-in">
      <p class="gn-hint" style="letter-spacing:1.5px;text-transform:uppercase;font-size:13px">Your own</p>
      <h2>${escH(o.title)}</h2>
      <p class="gn-hint">${o.hint}</p>
      <form><input maxlength="${o.split ? 60 : 140}" placeholder="${escH(o.placeholder)}" aria-label="New line" autocomplete="off" /><button type="submit" aria-label="Add">+</button></form>
      <p class="gn-err" role="alert"></p>
      <ul></ul>
      <button type="button" class="gn-done">Done</button></div>`;
    document.body.appendChild(box);
    const inp = box.querySelector("input"), ul = box.querySelector("ul"), err = box.querySelector(".gn-err");
    let list = customGet(game);
    const show = (line) => {
      if (!o.split) return `<span>${o.prefix && !/^who\b/i.test(line) ? `<small>${escH(o.prefix)} </small>` : ""}${escH(line)}</span>`;
      const [w, h] = line.split("|").map((x) => x.trim());
      return `<span>${escH(w)}${h ? ` <small>· hint: ${escH(h)}</small>` : ` <small>· no hint</small>`}</span>`;
    };
    const paint = () => {
      ul.innerHTML = list.length ? list.map((l, i) => `<li>${show(l)}<button type="button" data-i="${i}" aria-label="Delete">×</button></li>`).join("")
        : `<li class="gn-empty" style="background:none;display:block">Nothing yet. Add your first one above.</li>`;
    };
    paint();
    box.querySelector("form").addEventListener("submit", (e) => {
      e.preventDefault();
      let t = inp.value.trim().replace(/\s+/g, " ");
      if (!t) return;
      if (o.prefix && t.toLowerCase().startsWith(o.prefix.toLowerCase())) t = t.slice(o.prefix.length).trim();
      if (o.clean) t = o.clean(t);
      if (!t) return;
      if (list.some((x) => x.toLowerCase() === t.toLowerCase())) { err.textContent = "You already added that one."; return; }
      if (list.length >= 200) { err.textContent = "That's the maximum (200)."; return; }
      list = [t, ...list]; customSet(game, list); paint(); inp.value = ""; err.textContent = ""; play("pop");
    });
    inp.addEventListener("input", () => (err.textContent = ""));
    ul.addEventListener("click", (e) => { const b = e.target.closest("[data-i]"); if (!b) return; list.splice(+b.dataset.i, 1); customSet(game, list); paint(); play("tick"); });
    box.querySelector(".gn-done").onclick = () => { box.remove(); o.onClose && o.onClose(list); };
    setTimeout(() => inp.focus(), 50);
  }
  // the dashed "✏️ Your own …" button text
  const mineLabel = (game, word) => `✏️ Add your own ${word || "questions"} <b>${customGet(game).length}</b>`;

  // ---------- recently played + player stats ----------
  function readJSON(k, d) { try { return JSON.parse(localStorage.getItem(k)) || d; } catch { return d; } }
  function writeJSON(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
  // a game started: remember it for the hub and count a game for every player
  function played(game, players) {
    // one more game on this phone (sent to the player count later)
    try { localStorage.setItem("gn_pending_games", String((parseInt(localStorage.getItem("gn_pending_games") || "0", 10) || 0) + 1)); } catch {}
    if (game) {
      const r = readJSON("gn_recent", []).filter((x) => x.game !== game);
      r.unshift({ game, at: Date.now() }); writeJSON("gn_recent", r.slice(0, 6));
    }
    (players || []).forEach((p) => stat(p, "games"));
  }
  // count something for a player, e.g. GN.stat("Max", "boom")
  function stat(name, key, n) {
    if (!name) return;
    const all = readJSON("gn_stats", {});
    const id = String(name).trim(); if (!id) return;
    const k = Object.keys(all).find((x) => x.toLowerCase() === id.toLowerCase()) || id;
    all[k] = all[k] || {}; all[k][key] = (all[k][key] || 0) + (n || 1);
    writeJSON("gn_stats", all);
  }
  const stats = () => readJSON("gn_stats", {});
  const recent = () => readJSON("gn_recent", []);

  const musicState = () => ({ on: M.on, duck: M.duck, cur: M.cur, pos: M.el ? +M.el.currentTime.toFixed(2) : 0, level: M.gain ? +M.gain.gain.value.toFixed(3) : 0 });
  const _musicSeek = (t) => { if (M.el) M.el.currentTime = t; };
  return { VERSION, music, musicState, _musicSeek, lockInfo, vol, get, set: setLook, buzz, play: playAll, coin, coinSetup, confetti, THEMES, DEFAULTS,
           custom, customGet, customSet, editCustom, mineLabel, played, stat, stats, recent };
})();
