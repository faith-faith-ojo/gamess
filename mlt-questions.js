// ================================================================
//  MOST LIKELY TO – QUESTIONS
//  Write each one so it finishes "Who is most likely to…"
//  Add a new line:  "do something funny",
// ================================================================
const MLT_PACKS = {
  Funny: [
    "forget their own birthday",
    "cry at a kids' movie",
    "fall asleep at a party",
    "get lost with Google Maps open",
    "laugh at their own joke before finishing it",
    "trip over nothing",
    "talk to animals like they're people",
    "eat something that fell on the floor",
    "send a voice note longer than 5 minutes",
    "lose their phone while holding it",
    "start dancing when nobody else is",
    "accidentally like an old photo while stalking",
    "burn water while cooking",
    "fight with a vending machine",
    "wave back at someone who wasn't waving at them",
    "be late to their own wedding",
    "get scared by their own reflection",
    "argue with a referee on TV",
    "sing the wrong lyrics loudly",
    "reply 'ok' to a long message",
  ],
  Friends: [
    "keep a secret forever",
    "spill a secret by accident",
    "be the first to answer in the group chat",
    "leave someone on read",
    "plan the next trip",
    "cancel plans last minute",
    "show up with snacks for everyone",
    "give the best advice",
    "take 100 photos and post none",
    "stay friends with an ex",
    "start drama without meaning to",
    "pick the restaurant and then hate it",
    "forget to pay someone back",
    "remember everyone's birthday",
    "fall asleep during a movie night",
    "defend a friend in a fight",
    "borrow clothes and never return them",
    "know all the gossip first",
  ],
  Future: [
    "become famous",
    "become a millionaire",
    "move to another country",
    "get married first",
    "have the most kids",
    "become a teacher",
    "start their own business",
    "go viral on TikTok",
    "write a book",
    "live on a farm",
    "become a politician",
    "end up on a reality show",
    "win the lottery and lose it all",
    "travel to space",
    "still be partying at 60",
    "become a famous chef",
    "invent something useful",
    "be the coolest grandparent",
  ],
  "Spicy 18+": [
    "kiss a stranger tonight",
    "text their ex after midnight",
    "have a secret crush in this room",
    "go on a date with two people in one week",
    "flirt with a waiter for a free drink",
    "get caught checking someone out",
    "slide into someone's DMs first",
    "get back with their ex",
    "fall in love on holiday",
    "have the wildest dating app story",
    "ghost someone after a great date",
    "marry someone they just met",
    "have a secret relationship",
    "kiss someone at a wedding",
    "be the best kisser",
    "lie about their body count",
  ],
};

// your own questions (added on the setup screen, saved on this phone)
if (window.GN) GN.custom("most-likely-to", (l) => { if (l.length) MLT_PACKS.Mine = l; else delete MLT_PACKS.Mine; });

// A question can be a normal ending ("eat the last slice") or a full question of your own
// that starts with "Who" ("Who is the prettiest here?"). These helpers show both the right way.
const MLTQ = {
  full: (q) => /^who\b/i.test(q || ""),
  fq: (q) => { q = q.replace(/\?*$/, "?"); return q[0].toUpperCase() + q.slice(1); },
  lead: (q) => (MLTQ.full(q) ? "" : "Who is most likely to…"),
  main: (q) => (MLTQ.full(q) ? MLTQ.fq(q) : q + "?"),
  // the line under the winner's name
  result: (q, many) => (MLTQ.full(q) ? `got the most votes for “${MLTQ.fq(q)}”` : `${many ? "are" : "is"} most likely to ${q}`),
  // "Most likely to A and B" on the final screen
  list: (qs) => {
    const t = (qs.length > 2 ? qs.slice(0, 2) : qs).map((q) => (MLTQ.full(q) ? `“${MLTQ.fq(q)}”` : `most likely to ${q}`));
    if (!t.length) return "";
    const s = t.join(qs.length > 2 ? ", " : " and ") + (qs.length > 2 ? " and more" : "");
    return s[0].toUpperCase() + s.slice(1);
  },
};
