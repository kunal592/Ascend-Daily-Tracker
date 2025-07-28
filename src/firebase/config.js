/* global __firebase_config __app_id __initial_auth_token */ // Moved to the very top

import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously, signInWithCustomToken, onAuthStateChanged, signOut, GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
import { getFirestore, doc, setDoc, onSnapshot, collection, query, where, getDocs, deleteDoc } from 'firebase/firestore';

// Firebase configuration:
// For local development or external deployment, these would come from process.env
// For the Canvas environment, __firebase_config, __app_id, and __initial_auth_token are global variables.
const firebaseConfig = typeof __firebase_config !== 'undefined'
  ? JSON.parse(__firebase_config) // Use Canvas global if available
  : { // Fallback to process.env for local/external setup
      apiKey: process.env.REACT_APP_FIREBASE_API_KEY,
      authDomain: process.env.REACT_APP_FIREBASE_AUTH_DOMAIN,
      projectId: process.env.REACT_APP_FIREBASE_PROJECT_ID,
      storageBucket: process.env.REACT_APP_FIREBASE_STORAGE_BUCKET,
      messagingSenderId: process.env.REACT_APP_FIREBASE_MESSAGING_SENDER_ID,
      appId: process.env.REACT_APP_FIREBASE_APP_ID,
      measurementId: process.env.REACT_APP_FIREBASE_MEASUREMENT_ID // Optional
    };

const appId = typeof __app_id !== 'undefined' ? __app_id : (process.env.REACT_APP_FIREBASE_APP_ID || 'default-app-id');
const initialAuthToken = typeof __initial_auth_token !== 'undefined' ? __initial_auth_token : null;

// Initialize Firebase App
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

// Initialize Google Auth Provider
const googleProvider = new GoogleAuthProvider();

export { app, db, auth, appId, initialAuthToken, signInAnonymously, signInWithCustomToken, onAuthStateChanged, signOut, doc, setDoc, onSnapshot, collection, query, where, getDocs, deleteDoc, googleProvider, signInWithPopup };
