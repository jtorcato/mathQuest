import { FIREBASE_CONFIG, isFirebaseConfigured } from './firebase-config.js';
import { migrateData, normalizeEmail } from './storage.js';

const SDK_VERSION = '11.1.0';
const CDN_BASE = `https://www.gstatic.com/firebasejs/${SDK_VERSION}`;

let sdk = null;
let app = null;
let auth = null;
let db = null;
let initPromise = null;

export function formatAuthErrorEs(error) {
  const code = error?.code || '';
  switch (code) {
    case 'auth/invalid-email':
      return 'El correo electrónico no tiene un formato válido.';
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Correo o contraseña incorrectos.';
    case 'auth/email-already-in-use':
      return 'Ese correo ya tiene una cuenta. Prueba a iniciar sesión.';
    case 'auth/weak-password':
      return 'La contraseña debe tener al menos 6 caracteres.';
    case 'auth/too-many-requests':
      return 'Demasiados intentos. Espera un momento e inténtalo de nuevo.';
    case 'auth/network-request-failed':
      return 'Sin conexión a internet. Puedes seguir entrenando en modo local.';
    default:
      return 'No se pudo completar la operación. Comprueba tu conexión e inténtalo otra vez.';
  }
}

async function ensureInitialized() {
  if (!isFirebaseConfigured()) {
    return false;
  }
  if (auth && db) {
    return true;
  }
  if (initPromise) {
    return initPromise;
  }

  initPromise = (async () => {
    const [appMod, authMod, fsMod] = await Promise.all([
      import(`${CDN_BASE}/firebase-app.js`),
      import(`${CDN_BASE}/firebase-auth.js`),
      import(`${CDN_BASE}/firebase-firestore.js`),
    ]);

    sdk = { ...appMod, ...authMod, ...fsMod };
    app = appMod.getApps().length ? appMod.getApp() : appMod.initializeApp(FIREBASE_CONFIG);
    auth = authMod.getAuth(app);

    try {
      await authMod.setPersistence(auth, authMod.browserLocalPersistence);
    } catch {
      // Fallback to default persistence in restricted environments
    }

    try {
      db = fsMod.initializeFirestore(app, {
        localCache: fsMod.persistentLocalCache({
          tabManager: fsMod.persistentMultipleTabManager(),
        }),
      });
    } catch {
      db = fsMod.getFirestore(app);
    }

    return true;
  })();

  return initPromise;
}

export async function initCloud(onAuthChange) {
  if (!isFirebaseConfigured()) {
    onAuthChange(null);
    return { configured: false };
  }

  try {
    await ensureInitialized();
    sdk.onAuthStateChanged(auth, (user) => {
      onAuthChange(
        user
          ? {
              uid: user.uid,
              email: (user.email || '').toLowerCase(),
              displayName: user.displayName || '',
            }
          : null
      );
    });
    return { configured: true };
  } catch (err) {
    onAuthChange(null);
    return { configured: true, error: err };
  }
}

export async function signInWithEmail(email, password) {
  const ready = await ensureInitialized();
  if (!ready) throw new Error('Firebase no está configurado todavía.');
  const cred = await sdk.signInWithEmailAndPassword(auth, email.trim(), password);
  return cred.user;
}

export async function signUpWithEmail(email, password, displayName = '') {
  const ready = await ensureInitialized();
  if (!ready) throw new Error('Firebase no está configurado todavía.');
  const cred = await sdk.createUserWithEmailAndPassword(auth, email.trim(), password);
  if (displayName.trim()) {
    try {
      await sdk.updateProfile(cred.user, { displayName: displayName.trim().slice(0, 20) });
    } catch {
      // Non-fatal
    }
  }
  return cred.user;
}

export async function signOutUser() {
  if (!auth || !sdk) return;
  await sdk.signOut(auth);
}

function buildRemoteProfilePayload(data, user) {
  const normalized = migrateData(data);
  return {
    schemaVersion: normalized.schemaVersion,
    email: user?.email ? user.email.toLowerCase() : null,
    name: normalized.name,
    xp: normalized.xp,
    answered: normalized.answered,
    correct: normalized.correct,
    streak: normalized.streak,
    bestStreak: normalized.bestStreak,
    byTopic: normalized.byTopic,
    days: normalized.days,
    difficulty: normalized.difficulty,
    perfectQuizzes: normalized.perfectQuizzes,
    dailyCompletedDate: normalized.dailyCompletedDate,
    dailyCompletions: normalized.dailyCompletions,
    parentEmail: normalizeEmail(normalized.parentEmail),
    seenBankIds: normalized.seenBankIds,
    worksheetProgress: normalized.worksheetProgress,
    updatedAt: sdk.serverTimestamp(),
  };
}

export async function loadRemoteProfile(uid) {
  const ready = await ensureInitialized();
  if (!ready || !uid) return null;
  const ref = sdk.doc(db, 'users', uid);
  const snap = await sdk.getDoc(ref);
  if (!snap.exists()) return null;
  return migrateData({ ...snap.data(), ownerUid: uid });
}

export async function saveRemoteProfile(uid, data, user = null) {
  const ready = await ensureInitialized();
  if (!ready || !uid) return false;
  const ref = sdk.doc(db, 'users', uid);
  await sdk.setDoc(ref, buildRemoteProfilePayload(data, user), { merge: true });
  return true;
}

export async function saveSessionAndMistakes(uid, sessionRecord, mistakes = [], resolvedMistakeIds = []) {
  const ready = await ensureInitialized();
  if (!ready || !uid || !sessionRecord) return false;

  const batch = sdk.writeBatch(db);
  const sessionRef = sdk.doc(db, 'users', uid, 'sessions', sessionRecord.id);
  batch.set(sessionRef, {
    ...sessionRecord,
    createdAt: sdk.serverTimestamp(),
  });

  for (const mistake of mistakes) {
    const mRef = sdk.doc(db, 'users', uid, 'mistakes', mistake.id);
    batch.set(
      mRef,
      {
        id: mistake.id,
        topic: mistake.topic,
        unitId: mistake.unitId,
        difficulty: mistake.difficulty,
        prompt: mistake.prompt,
        options: mistake.options,
        correctAnswer: mistake.correctAnswer,
        lastSelectedAnswer: mistake.lastSelectedAnswer,
        explain: mistake.explain,
        lastMissedAt: mistake.lastMissedAt,
        resolved: false,
        missCount: sdk.increment(1),
        updatedAt: sdk.serverTimestamp(),
      },
      { merge: true }
    );
  }

  for (const resolvedId of resolvedMistakeIds) {
    if (!resolvedId) continue;
    const mRef = sdk.doc(db, 'users', uid, 'mistakes', resolvedId);
    batch.set(
      mRef,
      {
        resolved: true,
        resolvedAt: sdk.serverTimestamp(),
        updatedAt: sdk.serverTimestamp(),
      },
      { merge: true }
    );
  }

  await batch.commit();
  return true;
}

export async function loadUserSessions(uid, maxItems = 25) {
  const ready = await ensureInitialized();
  if (!ready || !uid) return [];
  const col = sdk.collection(db, 'users', uid, 'sessions');
  const q = sdk.query(col, sdk.orderBy('finishedAt', 'desc'), sdk.limit(maxItems));
  const snap = await sdk.getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function loadUserMistakes(uid, maxItems = 50) {
  const ready = await ensureInitialized();
  if (!ready || !uid) return [];
  const col = sdk.collection(db, 'users', uid, 'mistakes');
  const q = sdk.query(col, sdk.orderBy('lastMissedAt', 'desc'), sdk.limit(maxItems));
  const snap = await sdk.getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function loadLinkedStudents(parentEmail) {
  const ready = await ensureInitialized();
  const normalized = normalizeEmail(parentEmail);
  if (!ready || !normalized) return [];
  const col = sdk.collection(db, 'users');
  const q = sdk.query(col, sdk.where('parentEmail', '==', normalized));
  const snap = await sdk.getDocs(q);
  return snap.docs.map((d) => ({
    uid: d.id,
    ...migrateData({ ...d.data(), ownerUid: d.id }),
    email: d.data().email || '',
  }));
}
