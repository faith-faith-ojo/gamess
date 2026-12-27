// =====================================================================
// GAME NIGHT – ONLINE ROOMS (Firebase)
// Same Firebase project as Truth or Dare ("truth-or-dare-565fa").
// Players log in with a USERNAME + PASSWORD (no email). Inside Firebase the username
// becomes "username@players.gamenight.app". Firebase stores passwords scrambled:
// nobody can read them, not even the admin.
//
// Database layout (Firestore):
//   rooms/{CODE}                 host, phase, game, round, createdAt, expireAt
//   rooms/{CODE}/players/{uid}   name, avatar, joinedAt, seen, readyFor
//   rooms/{CODE}/secrets/{uid}   (later) your secret role, only you can read it
//   rooms/{CODE}/votes/{uid}     (later) your vote
// The security rules (firestore.rules) decide who may read/write what.
// =====================================================================
const V = "11.10.0"; // Firebase SDK version (same as Truth or Dare)
const CONFIG = {
  apiKey: "AIzaSyCVUjtJEf3DebPMvtIKh_Jl9FPf5NaIWUw",
  authDomain: "truth-or-dare-565fa.firebaseapp.com",
  projectId: "truth-or-dare-565fa",
  storageBucket: "truth-or-dare-565fa.firebasestorage.app",
  messagingSenderId: "217891890570",
  appId: "1:217891890570:web:20c47af947465c656d1473",
};
const CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no 0/O, 1/I – easy to read aloud

let A, F, auth, db, initializeApp;

// load Firebase. Game Night uses its own Firebase "app" ("gn"), so its login never mixes
// with the Truth or Dare login on the same website.
async function load() {
  if (!db) {
    ({ initializeApp } = await import(`https://www.gstatic.com/firebasejs/${V}/firebase-app.js`));
    A = await import(`https://www.gstatic.com/firebasejs/${V}/firebase-auth.js`);
    F = await import(`https://www.gstatic.com/firebasejs/${V}/firebase-firestore.js`);
    const app = initializeApp(CONFIG, "gn");
    auth = A.getAuth(app);
    db = F.getFirestore(app);
  }
  await auth.authStateReady();
}
// everything online needs a logged-in player
async function init() {
  await load();
  if (!auth.currentUser) throw new Error("nologin");
  return auth.currentUser.uid;
}

// ---------------------------------------------------------------------
//  ACCOUNTS (username + password)
// ---------------------------------------------------------------------
export const USERNAME_RE = /^[A-Za-z0-9_.]{3,14}$/;
const mail = (u) => `${String(u).trim().toLowerCase()}@players.gamenight.app`;
function saveAccount(id, username, avatar) {
  localStorage.setItem("gn_account", JSON.stringify({ uid: id, username }));
  let p = {}; try { p = JSON.parse(localStorage.getItem("gn_profile") || "{}") || {}; } catch {}
  localStorage.setItem("gn_profile", JSON.stringify({ name: username, avatar: avatar || p.avatar || {} }));
}
async function signUp(username, password) {
  await load();
  const u = String(username).trim();
  if (!USERNAME_RE.test(u)) throw Object.assign(new Error("badname"), { code: "badname" });
  const cred = await A.createUserWithEmailAndPassword(auth, mail(u), password);
  const id = cred.user.uid;
  await F.setDoc(F.doc(db, "gnUsers", id), {
    name: u, username: u, avatar: {}, device: deviceLabel(), app: isApp(),
    created: F.serverTimestamp(), lastSeen: F.serverTimestamp(), visits: 1, games: 0,
  });
  saveAccount(id, u, {});
  return { uid: id, username: u };
}
async function logIn(username, password) {
  await load();
  const cred = await A.signInWithEmailAndPassword(auth, mail(username), password);
  const id = cred.user.uid;
  if (await amBanned()) { await A.signOut(auth); throw Object.assign(new Error("banned"), { code: "banned", uid: id }); }
  let d = null; try { const s = await F.getDoc(F.doc(db, "gnUsers", id)); d = s.exists() ? s.data() : null; } catch {}
  const name = (d && d.username) || String(username).trim();
  saveAccount(id, name, d && d.avatar);
  return { uid: id, username: name };
}
async function logOut() {
  await load();
  await A.signOut(auth);
  ["gn_account", "gn_profile", "gn_last_sync", "gn_locks", "gn_access"].forEach((k) => localStorage.removeItem(k));
}
async function whoami() { await load(); return auth.currentUser ? auth.currentUser.uid : null; }
// delete your own account and your entry (Firebase may ask you to log in again first)
async function deleteMyAccount() {
  await init();
  try { await F.deleteDoc(F.doc(db, "gnUsers", uid())); } catch {}
  await auth.currentUser.delete();
  ["gn_account", "gn_profile", "gn_last_sync", "gn_locks", "gn_access"].forEach((k) => localStorage.removeItem(k));
}
// call back as soon as the admin bans this account (also while playing)
async function watchBan(cb) {
  await init();
  return F.onSnapshot(F.doc(db, "gnBans", uid()), (s) => { if (s.exists()) cb(); }, () => {});
}
// approval: is it switched on, and is this account approved?
async function getAccess() {
  await init();
  let approval = false, approved = false;
  try { const s = await F.getDoc(F.doc(db, "gnConfig", "settings")); approval = !!(s.exists() && s.data().approval); } catch {}
  try { approved = (await F.getDoc(F.doc(db, "gnApproved", uid()))).exists(); } catch {}
  const r = { approval, approved, ok: !approval || approved };
  localStorage.setItem("gn_access", JSON.stringify(r));
  return r;
}

const uid = () => auth.currentUser.uid;
const roomRef = (code) => F.doc(db, "rooms", code);
const playerRef = (code, id) => F.doc(db, "rooms", code, "players", id);

function newCode() {
  let c = "";
  for (let i = 0; i < 4; i++) c += CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)];
  return c;
}

// every document gets an "expireAt" time 12 h ahead. With the TTL policies in Firebase
// (see README) old rooms then delete themselves.
const exp = () => F.Timestamp.fromMillis(Date.now() + 12 * 3600e3);
function playerData(profile, extra) {
  return { name: profile.name.slice(0, 14), avatar: profile.avatar, seen: Date.now(), expireAt: exp(), ...extra };
}

async function createRoom(profile) {
  if (await amBanned()) throw new Error("banned");
  if (!(await getAccess()).ok) throw new Error("approval");
  for (let tries = 0; tries < 8; tries++) {
    const code = newCode();
    const snap = await F.getDoc(roomRef(code));
    if (snap.exists() && (snap.data().createdAt || 0) > Date.now() - 12 * 3600e3) continue; // in use
    const now = Date.now();
    await F.setDoc(roomRef(code), {
      code, host: uid(), phase: "lobby", game: null, round: 0,
      createdAt: now, expireAt: F.Timestamp.fromMillis(now + 12 * 3600e3),
    });
    await F.setDoc(playerRef(code, uid()), playerData(profile, { joinedAt: now, readyFor: -1 }));
    return code;
  }
  throw new Error("busy");
}

// is this phone banned by the admin?
async function amBanned() { try { return (await F.getDoc(F.doc(db, "gnBans", uid()))).exists(); } catch { return false; } }
async function joinRoom(code, profile) {
  if (await amBanned()) throw new Error("banned");
  if (!(await getAccess()).ok) throw new Error("approval");
  const snap = await F.getDoc(roomRef(code));
  if (!snap.exists()) throw new Error("notfound");
  const mine = await F.getDoc(playerRef(code, uid()));
  const keep = mine.exists() ? { joinedAt: mine.data().joinedAt, readyFor: mine.data().readyFor ?? -1 } : { joinedAt: Date.now(), readyFor: -1 };
  await F.setDoc(playerRef(code, uid()), playerData(profile, keep));
}

function watchRoom(code, cb) {
  return F.onSnapshot(roomRef(code), (s) => cb(s.exists() ? s.data() : null), () => cb(null));
}
// cb(players, fromServer) – fromServer is false for the quick first copy from the phone's cache,
// which can be incomplete (e.g. only you). Never make decisions on that one.
function watchPlayers(code, cb) {
  return F.onSnapshot(F.collection(db, "rooms", code, "players"), { includeMetadataChanges: true },
    (qs) => cb(qs.docs.map((d) => ({ uid: d.id, ...d.data() })), !qs.metadata.fromCache), () => cb([], false));
}
const updateRoom = (code, patch) => F.updateDoc(roomRef(code), { ...patch, expireAt: exp() });
const updateMe = (code, patch) => F.updateDoc(playerRef(code, uid()), patch);
const removePlayer = (code, id) => F.deleteDoc(playerRef(code, id));
const deleteRoom = (code) => F.deleteDoc(roomRef(code));
const takeHost = (code) => F.updateDoc(roomRef(code), { host: uid() });
// votes: you write only your own; only the host can read them all (see firestore.rules)
const setVote = (code, data) => F.setDoc(F.doc(db, "rooms", code, "votes", uid()), { ...data, expireAt: exp() });
// secrets: the host writes each player's secret role; you can only read your own (see firestore.rules)
const setSecret = (code, id, data) => F.setDoc(F.doc(db, "rooms", code, "secrets", id), { ...data, expireAt: exp() });
async function getSecret(code, id) {
  const snap = await F.getDoc(F.doc(db, "rooms", code, "secrets", id || uid()));
  return snap.exists() ? snap.data() : null;
}
async function getVotes(code) {
  const qs = await F.getDocs(F.collection(db, "rooms", code, "votes"));
  return qs.docs.map((d) => ({ uid: d.id, ...d.data() }));
}

// ---------------------------------------------------------------------
//  PLAYER COUNT  –  gnUsers/{uid}
//  Every phone gets an anonymous account. When someone has a character,
//  we save: name, avatar, device type, first visit, last visit, visits, games.
//  No email, no location. Only the admin (you) can read the whole list.
// ---------------------------------------------------------------------
function deviceLabel() {
  const ua = navigator.userAgent || "";
  const os = /iPhone/.test(ua) ? "iPhone" : /iPad/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1) ? "iPad"
    : /Android/.test(ua) ? "Android" : /Windows/.test(ua) ? "Windows" : /Mac OS X/.test(ua) ? "Mac" : /Linux/.test(ua) ? "Linux" : "Other";
  const br = /EdgA?\//.test(ua) ? "Edge" : /SamsungBrowser/.test(ua) ? "Samsung" : /CriOS|Chrome\//.test(ua) ? "Chrome"
    : /FxiOS|Firefox\//.test(ua) ? "Firefox" : /Safari\//.test(ua) ? "Safari" : "Browser";
  return `${os} · ${br}`;
}
const isApp = () => !!(window.matchMedia && matchMedia("(display-mode: standalone)").matches) || !!navigator.standalone;
async function syncUser(profile) {
  let acc = null; try { acc = JSON.parse(localStorage.getItem("gn_account") || "null"); } catch {}
  if (!acc || !acc.username) return;
  profile = { ...(profile || {}), name: acc.username };
  await init();
  const ref = F.doc(db, "gnUsers", uid());
  const pending = Math.max(0, parseInt(localStorage.getItem("gn_pending_games") || "0", 10) || 0);
  const base = { name: acc.username, username: acc.username, avatar: profile.avatar || {}, device: deviceLabel(), app: isApp(), lastSeen: F.serverTimestamp() };
  const snap = await F.getDoc(ref);
  if (!snap.exists()) await F.setDoc(ref, { ...base, created: F.serverTimestamp(), visits: 1, games: pending });
  else await F.updateDoc(ref, { ...base, visits: F.increment(1), games: F.increment(pending) });
  // take away only what we just sent (a game may have finished meanwhile)
  const now = parseInt(localStorage.getItem("gn_pending_games") || "0", 10) || 0;
  localStorage.setItem("gn_pending_games", String(Math.max(0, now - pending)));
  localStorage.setItem("gn_last_sync", String(Date.now()));
}
async function listUsers() {
  await init();
  const qs = await F.getDocs(F.collection(db, "gnUsers"));
  const ms = (t) => (t && t.toMillis ? t.toMillis() : 0);
  return qs.docs.map((d) => { const x = d.data(); return { uid: d.id, ...x, created: ms(x.created), lastSeen: ms(x.lastSeen) }; });
}
async function deleteUser(id) { await init(); await F.deleteDoc(F.doc(db, "gnUsers", id || uid())); }

// ---------------------------------------------------------------------
//  GAME LOCKS
//  gnConfig/locks (everyone can read):  { games: { imposter: { all, hasCode, codeV, players: [uid] } } }
//  gnCodes/codes (only admin):           { imposter: "PARTY1" }
//  gnUnlocks/{uid}/games/{game}:          { v, code }  – Firebase only accepts it if the code is right
//  The result is saved on the phone (gn_locks) so locks also work offline.
// ---------------------------------------------------------------------
async function getLocks() {
  await init();
  const snap = await F.getDoc(F.doc(db, "gnConfig", "locks"));
  const games = (snap.exists() && snap.data().games) || {};
  const unlocked = {};
  await Promise.all(Object.entries(games).filter(([, g]) => g.all && g.hasCode).map(async ([id]) => {
    try { const u = await F.getDoc(F.doc(db, "gnUnlocks", uid(), "games", id)); if (u.exists()) unlocked[id] = u.data().v; } catch {}
  }));
  const L = { games, unlocked, uid: uid(), at: Date.now() };
  try { localStorage.setItem("gn_locks", JSON.stringify(L)); } catch {}
  return L;
}
// try an unlock code: true = right code
async function tryCode(game, code) {
  await init();
  const L = await getLocks(); const g = L.games[game];
  if (!g || !g.hasCode) return false;
  try { await F.setDoc(F.doc(db, "gnUnlocks", uid(), "games", game), { v: g.codeV, code: String(code).trim().toUpperCase() }); }
  catch { return false; }
  await getLocks();
  return true;
}

// ---------------------------------------------------------------------
//  ADMIN LOGIN (only Faith)
//  A separate Firebase "app" with its own login, so logging in as admin never
//  touches anyone's player account. The password is checked by Firebase
//  (not in this code), and the rules only let this account read the list.
//  You stay logged in until you close the tab or tap "Log out".
// ---------------------------------------------------------------------
export const ADMIN_EMAIL = "gamenight-admin@faith-ojo.app";
let adminAuth = null, adminDb = null;
async function adminInit() {
  await load();                                   // loads the Firebase code
  if (!adminAuth) {
    const app = initializeApp(CONFIG, "gn-admin");
    adminAuth = A.getAuth(app);
    await A.setPersistence(adminAuth, A.browserSessionPersistence);
    adminDb = F.getFirestore(app);
  }
  await adminAuth.authStateReady();
  return !!adminAuth.currentUser;
}
async function adminLogin(password) {
  await adminInit();
  await A.signInWithEmailAndPassword(adminAuth, ADMIN_EMAIL, password);
}
async function adminLogout() { await adminInit(); await A.signOut(adminAuth); }
async function adminList() {
  await adminInit();
  const qs = await F.getDocs(F.collection(adminDb, "gnUsers"));
  const ms = (t) => (t && t.toMillis ? t.toMillis() : 0);
  return qs.docs.map((d) => { const x = d.data(); return { uid: d.id, ...x, created: ms(x.created), lastSeen: ms(x.lastSeen) }; });
}
async function adminDelete(id) { await adminInit(); await F.deleteDoc(F.doc(adminDb, "gnUsers", id)); }
async function adminBan(id, name) { await adminInit(); await F.setDoc(F.doc(adminDb, "gnBans", id), { name: name || "?", at: Date.now() }); }
async function adminUnban(id) { await adminInit(); await F.deleteDoc(F.doc(adminDb, "gnBans", id)); }
async function adminGetLocks() {
  await adminInit();
  const [c, k] = await Promise.all([F.getDoc(F.doc(adminDb, "gnConfig", "locks")), F.getDoc(F.doc(adminDb, "gnCodes", "codes"))]);
  return { games: (c.exists() && c.data().games) || {}, codes: k.exists() ? k.data() : {} };
}
async function adminGetApproval() {
  await adminInit();
  const [s, a] = await Promise.all([F.getDoc(F.doc(adminDb, "gnConfig", "settings")), F.getDocs(F.collection(adminDb, "gnApproved"))]);
  return { on: !!(s.exists() && s.data().approval), approved: a.docs.map((d) => d.id) };
}
async function adminSetApproval(on) { await adminInit(); await F.setDoc(F.doc(adminDb, "gnConfig", "settings"), { approval: !!on }, { merge: true }); }
async function adminApprove(id, yes) {
  await adminInit();
  if (yes) await F.setDoc(F.doc(adminDb, "gnApproved", id), { at: Date.now() });
  else await F.deleteDoc(F.doc(adminDb, "gnApproved", id));
}
async function adminSaveLocks(games) { await adminInit(); await F.setDoc(F.doc(adminDb, "gnConfig", "locks"), { games }); }
async function adminSetCode(game, code) {
  await adminInit();
  if (code) await F.setDoc(F.doc(adminDb, "gnCodes", "codes"), { [game]: code }, { merge: true });
  else await F.setDoc(F.doc(adminDb, "gnCodes", "codes"), { [game]: F.deleteField() }, { merge: true });
}
async function adminBans() { await adminInit(); const qs = await F.getDocs(F.collection(adminDb, "gnBans")); return qs.docs.map((d) => ({ uid: d.id, ...d.data() })); }

// the last person leaves: remove the secrets and your own vote too (the host may do that)
async function cleanRoom(code) {
  try {
    const qs = await F.getDocs(F.collection(db, "rooms", code, "secrets"));
    await Promise.all(qs.docs.map((d) => F.deleteDoc(d.ref)));
  } catch {}
  try { await F.deleteDoc(F.doc(db, "rooms", code, "votes", uid())); } catch {}
}
export const Net = { init, uid, createRoom, joinRoom, watchRoom, watchPlayers, updateRoom, updateMe, removePlayer, deleteRoom, takeHost, setVote, getVotes, setSecret, getSecret, cleanRoom, syncUser, listUsers, deleteUser, deviceLabel, adminInit, adminLogin, adminLogout, adminList, adminDelete, adminBan, adminUnban, adminBans, amBanned, getLocks, tryCode, adminGetLocks, adminSaveLocks, adminSetCode, load, signUp, logIn, logOut, whoami, deleteMyAccount, watchBan, getAccess, adminGetApproval, adminSetApproval, adminApprove };
