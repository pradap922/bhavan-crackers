import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup as firebaseSignInWithPopup, signOut } from 'firebase/auth';
import { getAnalytics, isSupported } from 'firebase/analytics';

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || "",
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || "",
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "",
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || "",
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || "",
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || "",
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID || ""
};

// Check if credentials are valid and populated (not empty and not the default mock string)
const hasCredentials = 
  firebaseConfig.apiKey && 
  firebaseConfig.apiKey.length > 0 && 
  !firebaseConfig.apiKey.includes('mockApiKey');

let app: any = null;
let auth: any = null;
let googleProvider: any = null;
let analytics: any = null;

if (hasCredentials && typeof window !== 'undefined') {
  try {
    app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
    auth = getAuth(app);
    googleProvider = new GoogleAuthProvider();
    
    // Initialize Analytics only in browser
    isSupported().then(yes => yes ? analytics = getAnalytics(app) : null);
  } catch (err) {
    console.error('[FIREBASE] Secure initialization bypassed:', err);
  }
}

export const signInWithGoogle = () => {
  if (!auth || !googleProvider) throw new Error('Firebase Auth not initialized');
  return firebaseSignInWithPopup(auth, googleProvider);
};

export { auth, googleProvider, signOut, hasCredentials, analytics };
