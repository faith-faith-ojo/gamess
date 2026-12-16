/* ================================================================
   GAME NIGHT – RULES & HOW TO PLAY
   One file for every game.
   - Shows the rules automatically when a game is opened
   - Any button with  data-rules  opens them again
   Each page sets  <body data-game="imposter">  (the key below).
   To change a game's rules, edit its entry in RULES.
   ================================================================ */
const RULES = {
  "truth-or-dare": {
    title: "Truth or Dare", color: "#e6b85c",
    intro: "Answer honestly or do the dare. Chicken out and you get punished.",
    how: [
      "Add everyone: name, girl/boy and an icon.",
      "Pick your categories. Spicy, Couples and 24+ are for adults only (age check).",
      "On your turn, choose Truth or Dare, or tap Random if you can't decide.",
      "Answer the truth honestly, or do the dare, then tap Done.",
      "The phone moves on to the next player.",
    ],
    rules: [
      "2 truths in a row → the next player MUST take a dare.",
      "You get a few free skips. Use them wisely.",
      "Anything physical needs a YES from the other person.",
      "Group votes: decide together. A 'No' counts as chickening out.",
    ],
    punish: [
      "Chicken out 🐔 → you get a punishment.",
      "3 chickens in 10 rounds → you're OUT. The last one standing wins.",
      "At the end: awards for the bravest, the biggest chicken and the spiciest.",
    ],
  },

  imposter: {
    title: "Imposter", color: "#ff4f7b",
    intro: "Everyone knows the secret word, except the imposter. Find them before they figure it out.",
    how: [
      "Add at least 3 players, pick a category and how many imposters.",
      "Pass the phone. Each player holds the card to secretly see their role.",
      "Civilians see the secret word. The imposter only sees the category (and a small hint, if hints are on).",
      "Starting with the chosen player, everyone says ONE word that fits the secret word.",
      "When the timer ends, discuss and vote: tap + / − until every player has voted once.",
      "Reveal the imposter.",
    ],
    rules: [
      "Never say the secret word itself.",
      "Don't be too obvious, the imposter is listening.",
      "Only look at the phone on your own turn.",
      "A tie means you talk again and re-vote.",
    ],
    punish: [
      "Imposter not caught → each imposter gets +2 points.",
      "Imposter caught but guesses the word → imposter gets +1.",
      "Imposter caught and guesses wrong → every civilian gets +1.",
      "Want more fun? The loser of each round does a mini dare chosen by the winner.",
    ],
    online: {
      how: [
        "Your phone shows your secret role. Only you can see it.",
        "Civilians get the secret word. The imposter only gets the category (and a hint, if on).",
        "Starting with the chosen player, everyone says ONE word that fits, out loud.",
        "When the timer ends, everyone votes on their own phone. Votes are secret.",
        "The host reveals the imposter. If caught, the imposter gets one guess at the word.",
      ],
      rules: [
        "Never say the secret word itself.",
        "Don't show your screen to anyone.",
        "A tie means you talk again and vote again.",
      ],
    },
  },

  "never-have-i-ever": {
    title: "Never Have I Ever", color: "#e6b85c",
    intro: "Done it? Put a finger down. Lose all your fingers and you're out.",
    how: [
      "Add at least 2 players, pick a pack and how many fingers everyone starts with.",
      "Read the statement out loud: \"Never have I ever…\"",
      "Everyone who HAS done it confesses. Tap their names.",
      "Tap Next. Everyone tapped loses a finger.",
    ],
    rules: [
      "Be honest. Lying ruins the game.",
      "Tap Skip if a statement doesn't fit your group.",
      "Spicy 18+ is for adults only.",
    ],
    punish: [
      "Lose your last finger → you're OUT and must tell the story of your last confession.",
      "The last one standing is Most Innocent. The first one out is the Wildest One.",
      "Optional house rule: take a sip or do 5 squats every time you put a finger down.",
    ],
  },

  "most-likely-to": {
    title: "Most Likely To", color: "#6f95ff",
    intro: "Who is most likely to…? Point at someone, count the votes and crown the winner.",
    how: [
      "Add at least 3 players, pick a question pack and how many questions.",
      "Read the question out loud.",
      "Count down 3, 2, 1, and everyone points at someone at the same time.",
      "Tap Count votes and add the votes with + / −.",
      "Show the result. The player with the most votes wins that question.",
    ],
    rules: [
      "Everyone votes exactly once. The total must equal the number of players.",
      "You can point at yourself.",
      "A tie means both players win the question.",
      "Spicy 18+ is for adults only.",
    ],
    punish: [
      "The winner of each question gets +1. The final verdict shows who was picked the most.",
      "Optional house rule: whoever gets picked has to explain why the group is wrong (or right).",
    ],
    online: {
      how: [
        "The same question shows on every phone.",
        "Count down 3, 2, 1, then everyone taps a name on their own phone.",
        "Votes are secret. Nobody sees who voted for whom.",
        "When everyone has voted, the result shows on all phones.",
        "Anyone can tap ✍️ Ask your own and type a question like “Who is the prettiest here?”. It comes up next, and nobody sees who asked.",
      ],
      rules: [
        "One vote per phone. You can vote for yourself.",
        "A tie means both players win the question.",
        "No peeking at other people's screens!",
      ],
    },
  },

  "hot-potato": {
    title: "Hot Potato", color: "#ff8a3d",
    intro: "The phone is a bomb with a hidden timer. Answer, tap and pass before it blows up.",
    how: [
      "Add at least 2 players, pick categories, the timer and the game type.",
      "Sit in a circle. The starting player taps Light the fuse.",
      "Say something that fits the category, tap the screen and pass the phone to the right.",
      "Keep going until BOOM! Then tap who was holding the phone.",
    ],
    rules: [
      "No repeats. Every answer must be new this round.",
      "You must say your answer BEFORE you pass.",
      "If you freeze or repeat, the group can make you keep the phone.",
      "Throwing the phone is not allowed. Hand it over!",
      "The bomb pauses when the Menu is open or the phone locks.",
    ],
    punish: [
      "Whoever holds the bomb when it explodes loses the round.",
      "Points game: the most explosions makes you the Walking Bomb.",
      "Elimination: you explode, you're out. The last one standing wins.",
      "Penalties on: the loser must do the small dare shown on screen.",
    ],
  },

  paranoia: {
    title: "Paranoia", color: "#b49bff",
    intro: "A secret question, a name said out loud, and a coin that decides if anyone ever finds out.",
    how: [
      "Add at least 3 players, pick your sections, and choose Solo or Show it.",
      "SOLO: on your turn, read the question silently and say a NAME out loud. Only you know the question.",
      "SHOW IT: read the question, show the phone only to the next player, and THEY say a name out loud. Now two people know.",
      "The named person flips the coin. Heads: the question is read out to everyone. Tails: it stays secret forever.",
      "The phone goes to the next player for the next round.",
    ],
    rules: [
      "Only the reader (and in Show it, the answerer) may look at the question. No peeking!",
      "Answer honestly, and only with the name of someone playing.",
      "Each player has a few skips to refuse a question.",
      "Spicy is flirty. Adult 25+ only unlocks when everyone is 25+ and okay with it.",
      "What happens in Paranoia stays in Paranoia.",
    ],
    punish: [
      "Refuse to answer with no skips left → take a dare from the group or a drink, your choice.",
      "If you peek at a question that isn't yours, you answer the next one too.",
    ],
    online: {
      how: [
        "Each turn, one player gets a secret question on their phone. Only they see it.",
        "SOLO: they tap the name of who it's about (and say it out loud). SHOW IT: the question also goes to the next player, and THEY pick the name.",
        "Everyone's phone shows the name that was picked. That person flips the coin on their phone.",
        "Heads: the question shows on every phone. Tails: it stays secret forever.",
        "The host taps Next turn and the next player gets a question.",
      ],
      rules: [
        "Answer honestly, and only with the name of someone playing.",
        "Don't show your screen. Don't screenshot.",
        "Each player has a few skips (the host sets how many) to refuse a question.",
        "Spicy is flirty. Adult 25+ only unlocks when everyone is 25+ and okay with it. Everyone confirms it on their own phone.",
        "What happens in Paranoia stays in Paranoia.",
      ],
      punish: [
        "Refuse to answer with no skips left → take a dare from the group or a drink, your choice.",
        "Got named but don't want to flip? Too bad, you flip anyway.",
      ],
    },
  },
};

(function () {
  const game = document.body.dataset.game;
  const r = RULES[game];
  if (!r) return;
  const SKIP_KEY = "gn_rules_skip_" + game;
  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const css = document.createElement("style");
  css.textContent = `
  .gn-rules { position: fixed; inset: 0; z-index: 50; display: flex; justify-content: center; background: linear-gradient(160deg, var(--bg1, #120b1f), var(--bg2, #2a1238)); overflow-y: auto; -webkit-overflow-scrolling: touch; }
  .gn-rules[hidden] { display: none; }
  .gn-rules .wrap { width: 100%; max-width: 460px; padding: calc(env(safe-area-inset-top) + 22px) 22px calc(env(safe-area-inset-bottom) + 24px); display: flex; flex-direction: column; gap: 16px; font-family: "Nunito", system-ui, sans-serif; font-weight: 800; color: #f4eefc; animation: gnIn .3s ease both; }
  @keyframes gnIn { from { opacity: 0; transform: translateY(14px); } }
  .gn-rules .kicker { font-size: 13px; letter-spacing: 1.5px; text-transform: uppercase; color: #b9adc9; }
  .gn-rules h1 { font-family: "Bagel Fat One", "Arial Black", sans-serif; font-weight: 400; font-size: clamp(36px, 11vw, 46px); line-height: 1; color: var(--rc); margin-top: 4px; }
  .gn-rules .intro { font-size: 16px; line-height: 1.45; color: #e7dff3; }
  .gn-rules section { padding: 16px; border-radius: 20px; background: rgba(255,255,255,.07); border: 1.5px solid rgba(255,255,255,.14); display: flex; flex-direction: column; gap: 10px; }
  .gn-rules h2 { display: flex; align-items: center; gap: 8px; font-size: 13px; letter-spacing: 1.5px; text-transform: uppercase; color: var(--rc); font-weight: 900; }
  .gn-rules ol, .gn-rules ul { margin: 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 10px; }
  .gn-rules li { display: flex; gap: 12px; font-size: 15px; line-height: 1.4; }
  .gn-rules ol li::before { content: counter(gnstep); counter-increment: gnstep; flex: none; display: grid; place-items: center; width: 26px; height: 26px; border-radius: 50%; background: var(--rc); color: #16101f; font-size: 13px; }
  .gn-rules ol { counter-reset: gnstep; }
  .gn-rules ul li::before { content: ""; flex: none; width: 8px; height: 8px; margin-top: 7px; border-radius: 50%; background: var(--rc); }
  .gn-rules section.punish { background: rgba(255,79,123,.08); border-color: rgba(255,79,123,.35); }
  .gn-rules section.punish h2 { color: #ff8aa6; }
  .gn-rules section.punish li::before { background: #ff8aa6; }
  .gn-rules .go { display: flex; align-items: center; justify-content: center; min-height: 58px; border: none; border-radius: 18px; background: var(--rc); color: #16101f; font: inherit; font-size: 19px; font-weight: 900; cursor: pointer; }
  .gn-rules .go:active { transform: scale(.97); }
  .gn-rules .skip { display: flex; align-items: center; justify-content: center; gap: 10px; min-height: 44px; font-size: 14px; color: #b9adc9; cursor: pointer; }
  .gn-rules .skip input { width: 20px; height: 20px; accent-color: var(--rc); }
  .gn-rules .back { align-self: flex-start; color: #b9adc9; text-decoration: none; font-size: 15px; padding: 10px 0; }
  .gn-rules-btn { display: inline-flex; align-items: center; gap: 6px; min-height: 44px; padding: 0 14px; border-radius: 12px; border: none; background: rgba(255,255,255,.12); color: #f4eefc; font: inherit; font-size: 15px; font-weight: 800; cursor: pointer; }
  @media (prefers-reduced-motion: reduce) { .gn-rules .wrap { animation: none; } }`;
  document.head.appendChild(css);

  const icon = (d) => `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const el = document.createElement("div");
  el.className = "gn-rules";
  el.hidden = true;
  el.setAttribute("role", "dialog");
  el.setAttribute("aria-modal", "true");
  el.setAttribute("aria-labelledby", "gn-rules-title");
  el.style.setProperty("--rc", r.color);
  el.innerHTML = `<div class="wrap">
    <a class="back" href="index.html" id="gn-rules-home">‹ Game Night</a>
    <div>
      <p class="kicker">Rules &amp; how to play</p>
      <h1 id="gn-rules-title">${esc(r.title)}</h1>
    </div>
    <p class="intro">${esc(r.intro)}</p>
    <section><h2>${icon('<path d="M5 12l5 5L20 7"/>')}How to play</h2><ol>${r.how.map((x) => `<li>${esc(x)}</li>`).join("")}</ol></section>
    <section><h2>${icon('<path d="M4 4h16v16H4z"/><path d="M8 9h8M8 13h8M8 17h5"/>')}Rules</h2><ul>${r.rules.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></section>
    <section class="punish"><h2>${icon('<path d="M12 2l1.8 5.2L19 5l-2.2 5.1L22 12l-5.2 1.8L19 19l-5.2-2.2L12 22l-1.8-5.2L5 19l2.2-5.2L2 12l5.2-1.9L5 5l5.2 2.2z"/>')}Points &amp; punishments</h2><ul>${r.punish.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></section>
    <button type="button" class="go" id="gn-rules-go">Got it, let's play</button>
    <label class="skip"><input type="checkbox" id="gn-rules-skip" /> Don't show this automatically next time</label>
  </div>`;
  document.body.appendChild(el);

  let lastFocus = null;
  function open(auto) {
    lastFocus = document.activeElement;
    $skip().checked = localStorage.getItem(SKIP_KEY) === "1";
    $home().style.display = auto ? "" : "none";
    $go().textContent = auto ? "Got it, let's play" : "Back to the game";
    el.hidden = false;
    el.scrollTop = 0;
    $go().focus({ preventScroll: true });
  }
  function close() {
    el.hidden = true;
    try { localStorage.setItem(SKIP_KEY, $skip().checked ? "1" : "0"); } catch {}
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  const $go = () => document.getElementById("gn-rules-go");
  const $skip = () => document.getElementById("gn-rules-skip");
  const $home = () => document.getElementById("gn-rules-home");
  $go().addEventListener("click", close);
  $skip().addEventListener("change", () => { try { localStorage.setItem(SKIP_KEY, $skip().checked ? "1" : "0"); } catch {} });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !el.hidden) close(); });
  document.addEventListener("click", (e) => { if (e.target.closest("[data-rules]")) { e.preventDefault(); open(false); } });

  window.GNRules = { open: () => open(false) };

  // show automatically when the game is opened (unless turned off)
  let skip = false;
  try { skip = localStorage.getItem(SKIP_KEY) === "1"; } catch {}
  if (!skip) open(true);
})();
