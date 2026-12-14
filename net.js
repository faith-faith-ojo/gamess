// =====================================================================
// GAME NIGHT – ONLINE ROOMS (Firebase)
// Same Firebase project as Truth or Dare ("truth-or-dare-565fa").
// Friends sign in anonymously: no account needed.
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

let A, F, auth, db;

async function init() {
  if (!db) {
    const { initializeApp } = await import(`https://www.gstatic.com/firebasejs/${V}/firebase-app.js`);
    A = await import(`https://www.gstatic.com/firebasejs/${V}/firebase-auth.js`);
    F = await import(`https://www.gstatic.com/firebasejs/${V}/firebase-firestore.js`);
    const app = initializeApp(CONFIG);
    auth = A.getAuth(app);
    db = F.getFirestore(app);
  }
  await auth.authStateReady();
  if (!auth.currentUser) await A.signInAnonymously(auth);
  return auth.currentUser.uid;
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

async function joinRoom(code, profile) {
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

// the last person leaves: remove the secrets and your own vote too (the host may do that)
async function cleanRoom(code) {
  try {
    const qs = await F.getDocs(F.collection(db, "rooms", code, "secrets"));
    await Promise.all(qs.docs.map((d) => F.deleteDoc(d.ref)));
  } catch {}
  try { await F.deleteDoc(F.doc(db, "rooms", code, "votes", uid())); } catch {}
}
export const Net = { init, uid, createRoom, joinRoom, watchRoom, watchPlayers, updateRoom, updateMe, removePlayer, deleteRoom, takeHost, setVote, getVotes, setSecret, getSecret, cleanRoom };
