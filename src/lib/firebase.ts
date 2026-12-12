import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { initializeFirestore } from 'firebase/firestore';

const env = (import.meta as unknown as { env?: Record<string, string | undefined> }).env ?? {};

const firebaseConfig = {
  apiKey: env.VITE_FIREBASE_API_KEY || 'demo-firebase-api-key',
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN || 'aci-sambhasya.firebaseapp.com',
  projectId: env.VITE_FIREBASE_PROJECT_ID || 'aci-sambhasya-demo',
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET || 'aci-sambhasya.firebasestorage.app',
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID || '000000000000',
  appId: env.VITE_FIREBASE_APP_ID || '1:000000000000:web:000000000000',
};

const databaseId = env.VITE_FIREBASE_DATABASE_ID || '(default)';

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export const db = initializeFirestore(app, {}, databaseId);

export default app;
