import Constants from 'expo-constants';
import { getApp, getApps, initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const extraAll = ((Constants.expoConfig?.extra as any) || (Constants as any)?.manifest?.extra || {}) as any;
const extraFirebase = extraAll?.firebase || {};

const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY || extraFirebase.apiKey,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN || extraFirebase.authDomain,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID || extraFirebase.projectId,
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET || extraFirebase.storageBucket,
  messagingSenderId:
    process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || extraFirebase.messagingSenderId,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID || extraFirebase.appId,
};

const isPlaceholder = (v?: string) => !v || /^ISI_/i.test(v);
if (
  isPlaceholder(firebaseConfig.apiKey) ||
  isPlaceholder(firebaseConfig.projectId) ||
  isPlaceholder(firebaseConfig.appId)
) {
  console.error('[firebaseConfig] Missing/placeholder Firebase config.');
  console.error('Received config:', JSON.stringify(firebaseConfig));
}

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
