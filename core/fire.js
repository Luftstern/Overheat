/* Overheat – Ranglisten über Firebase (Projekt overheat-2dc7f). Gleiche Schnittstelle wie die claude.ai-Datenbank
   (doc/collection), damit net.js nur einen Weg kennt. Das SDK liegt in vendor/ und wird erst bei Bedarf geladen.
   Der apiKey ist kein Geheimnis: Wer was darf, regeln firestore.rules. Lesen geht ohne Anmeldung,
   angemeldet wird erst, wenn jemand mitmacht (anonym oder mit Google). */
{
  const CONFIG = { apiKey: 'AIzaSyBKE7RukS_LopXkGqPOWcg0tBvQ_CeG6D4', authDomain: 'overheat-2dc7f.firebaseapp.com', projectId: 'overheat-2dc7f', storageBucket: 'overheat-2dc7f.firebasestorage.app', messagingSenderId: '1054344671448', appId: '1:1054344671448:web:5718b2aabf850baa8ba7ad' };
  // Google-Anmeldung (Spielstand auf mehreren Geräten): erst in der Firebase Console aktivieren, dann hier auf true.
  const GOOGLE = false;
  const HOSTS = ['luftstern.github.io', 'overheat-2dc7f.web.app', 'overheat-2dc7f.firebaseapp.com'], TEST = window.OVERHEAT_EMULATOR; // nur im Test gesetzt
  const base = new URL('../vendor/', document.currentScript.src).href, FLAG = 'overheat-login';
  const flag = v => { try { if (v === undefined) return localStorage.getItem(FLAG) === '1'; v ? localStorage.setItem(FLAG, '1') : localStorage.removeItem(FLAG); } catch { } return false; };
  let app, storeP, authP, user = null; const load = n => import(base + n + '.js');
  const once = f => { let p; return () => p = p || f().catch(e => { p = null; throw e; }); };
  const getApp = once(async () => app = (await load('firebase-app')).initializeApp(CONFIG));
  const store = once(async () => { const a = await getApp(), F = await load('firebase-firestore-lite'); const db = F.getFirestore(a); if (TEST) F.connectFirestoreEmulator(db, '127.0.0.1', TEST.store); return { F, db }; });
  const auth = once(async () => { const a = await getApp(), A = await load('firebase-auth'), au = A.getAuth(a); if (TEST) A.connectAuthEmulator(au, `http://127.0.0.1:${TEST.auth}`, { disableWarnings: true }); await au.authStateReady(); user = au.currentUser; return { A, au }; });

  // Fehlernamen auf die von net.js abbilden. Ein aufgebrauchtes Tageskontingent ist nur vorübergehend.
  const CODES = { 'permission-denied': 'invalid_argument', 'invalid-argument': 'invalid_argument' };
  const run = async f => { try { return await f(await store()); } catch (e) { throw { code: CODES[e && e.code] || 'unavailable', message: String(e && e.message) }; } };
  const snap = d => ({ id: d.id, exists: d.exists(), data: () => d.data() });
  const db = {
    doc: p => ({ get: () => run(async ({ F, db }) => snap(await F.getDoc(F.doc(db, p)))), set: v => run(({ F, db }) => F.setDoc(F.doc(db, p), v)), delete: () => run(({ F, db }) => F.deleteDoc(F.doc(db, p))) }),
    collection: p => ({ orderBy: (feld, dir) => ({ limit: n => ({ get: () => run(async ({ F, db }) => ({ docs: (await F.getDocs(F.query(F.collection(db, p), F.orderBy(feld, dir), F.limit(n)))).docs.map(snap) })) }) }) })
  };
  const cloud = {
    db, canGoogle: GOOGLE || !!TEST && TEST.google !== false, get uid() { return user ? user.uid : null; }, get google() { return !!user && !user.isAnonymous; }, // nur ein Google-Konto gibt es auf mehreren Geräten
    warm: () => auth().then(() => true, () => false), // vorladen, sonst blockt der Browser das Google-Fenster
    async start() { if (flag()) await auth(); return cloud.uid; },
    async anon() { const { A, au } = await auth(); if (!user) user = (await A.signInAnonymously(au)).user; flag(1); return user.uid; },
    // Ein anonymer Eintrag wird mitgenommen. Hat das Google-Konto schon einen, räumt before() den anonymen weg.
    async login(before) {
      const { A, au } = await auth(), P = new A.GoogleAuthProvider(); P.setCustomParameters({ prompt: 'select_account' });
      if (user && user.isAnonymous) {
        try { user = (await A.linkWithPopup(user, P)).user; await user.getIdToken(true); flag(1); return user.uid; }
        catch (e) { const c = e.code === 'auth/credential-already-in-use' && A.GoogleAuthProvider.credentialFromError(e); if (!c) throw e; await before(); user = (await A.signInWithCredential(au, c)).user; }
      } else user = (await A.signInWithPopup(au, P)).user;
      flag(1); return user.uid;
    },
    async logout() { const { A, au } = await auth(); await A.signOut(au); user = null; flag(0); }
  };
  CK.cloud = location.protocol.startsWith('http') && HOSTS.includes(location.hostname) || TEST ? cloud : null;
}
