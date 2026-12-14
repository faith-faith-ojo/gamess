// ================================================================
//  GAME NIGHT – shared settings, sounds, vibration and the 3D coin
//  Every page loads this file first.  Use:
//    GN.play("win")        play a sound (only if sound is on)
//    GN.buzz([60, 40, 60]) vibrate (only if vibration is on)
//    GN.coin(el, heads, done)   toss the 3D coin inside el
// ================================================================
window.GN = (function () {
  const KEY = "gn_settings";
  const DEFAULTS = { sound: true, vibe: true, theme: "midnight", anim: true };
  let S = { ...DEFAULTS };
  try { S = { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) || "{}") }; } catch {}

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
  ["pointerdown", "keydown"].forEach((ev) => document.addEventListener(ev, () => { if (S.sound) audio(); }, { capture: true, passive: true }));

  function tone(a, freq, start, dur, { type = "sine", vol = 0.15, to = null } = {}) {
    const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + start;
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + dur + 0.02);
  }
  function noise(a, start, dur, { vol = 0.4, from = 2000, to = 200, type = "lowpass", q = 1 } = {}) {
    const len = Math.floor(a.sampleRate * dur), buf = a.createBuffer(1, len, a.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2);
    const src = a.createBufferSource(); src.buffer = buf;
    const f = a.createBiquadFilter(), t = a.currentTime + start; f.type = type; f.Q.value = q;
    f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, t + dur);
    const g = a.createGain(); g.gain.value = vol;
    src.connect(f); f.connect(g); g.connect(a.destination); src.start(t);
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
  };
  function applyTheme() {
    const t = THEMES[S.theme] ? S.theme : "midnight";
    const T = THEMES[t], r = document.documentElement;
    r.dataset.theme = t;
    r.style.setProperty("--bg1", T.bg1); r.style.setProperty("--bg2", T.bg2);
    r.style.setProperty("--orb1", T.orbs[0]); r.style.setProperty("--orb2", T.orbs[1]); r.style.setProperty("--orb3", T.orbs[2]);
    r.style.background = T.bg1;
    const m = document.querySelector('meta[name="theme-color"]'); if (m) m.content = T.bg1;
  }
  applyTheme();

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
  body.t-fun .gn-bg, body.t-curiosity .gn-bg, body.t-spicy .gn-bg, body.t-adult .gn-bg, body.hot .gn-bg, body.boom .gn-bg { opacity: .45; }
  @media (prefers-reduced-motion: reduce) { .gn-bg .orb, .gn-bg .st { animation: none; } .screen.active { animation: none !important; } }`;
  const lk = document.createElement("style"); lk.id = "gn-look-css"; lk.textContent = lookCSS; document.head.appendChild(lk);

  function addBackground() {
    if (!S.anim || document.querySelector(".gn-bg") || document.documentElement.dataset.nobg !== undefined) return;
    const bg = document.createElement("div"); bg.className = "gn-bg"; bg.setAttribute("aria-hidden", "true");
    let h = `<i class="orb o1"></i><i class="orb o2"></i><i class="orb o3"></i>`;
    for (let i = 0; i < 26; i++) {
      const s = (Math.random() * 2 + 1.5).toFixed(1);
      h += `<i class="st" style="left:${(Math.random() * 100).toFixed(1)}%;top:${(Math.random() * 100).toFixed(1)}%;width:${s}px;height:${s}px;animation-duration:${(Math.random() * 4 + 3).toFixed(1)}s;animation-delay:-${(Math.random() * 5).toFixed(1)}s"></i>`;
    }
    bg.innerHTML = h;
    document.body.prepend(bg);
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
  function playAll(name) { if (name === "win") confetti(); playSound(name); }

  function setLook(k, v) {
    set(k, v);
    if (k === "theme") applyTheme();
    if (k === "anim") { const b = document.querySelector(".gn-bg"); if (b) b.remove(); if (v) addBackground(); }
  }

  return { get, set: setLook, buzz, play: playAll, coin, coinSetup, confetti, THEMES, DEFAULTS };
})();
