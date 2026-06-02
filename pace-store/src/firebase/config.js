import { initializeApp, getApps, deleteApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import { getStorage } from 'firebase/storage';

// Read config from: 1) .env file, 2) localStorage (Admin Panel)
const getEnvConfig = () => {
  const apiKey = import.meta.env.VITE_FIREBASE_API_KEY;
  if (apiKey) {
    return {
      apiKey,
      authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || '',
      projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || '',
      storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || '',
      messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '',
      appId: import.meta.env.VITE_FIREBASE_APP_ID || '',
    };
  }
  return null;
};

export const getFirebaseConfig = () => {
  // Priority: .env file first, then localStorage
  const envConfig = getEnvConfig();
  if (envConfig) return envConfig;
  try {
    const stored = localStorage.getItem('pace_firebase_config');
    if (stored) return JSON.parse(stored);
  } catch(e) {}
  return { apiKey:'', authDomain:'', projectId:'', storageBucket:'', messagingSenderId:'', appId:'' };
};

export const isFirebaseConfigured = () => {
  const cfg = getFirebaseConfig();
  return !!(cfg.apiKey && cfg.projectId);
};

let _app, _db, _auth, _storage;

export const initFirebase = (cfg) => {
  try {
    if (getApps().length) { try { deleteApp(getApps()[0]); } catch(e) {} }
    _app = initializeApp(cfg || getFirebaseConfig());
    _db = getFirestore(_app);
    _auth = getAuth(_app);
    _storage = getStorage(_app);
    return true;
  } catch(e) { console.error('Firebase init error:', e); return false; }
};

// Auto-init on load
if (isFirebaseConfigured()) {
  try { initFirebase(getFirebaseConfig()); } catch(e) {}
}

export const getDb = () => _db;
export const getAuthInstance = () => _auth;
export const getStorageInstance = () => _storage;
export { _db as db, _auth as auth, _storage as storage };
