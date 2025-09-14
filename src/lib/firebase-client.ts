'use client';

// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getAnalytics } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyAgaquJH2xCCRU54OxyZLMr7WrlJ_q_Cnc",
  authDomain: "stock-analytics-7f387.firebaseapp.com",
  projectId: "stock-analytics-7f387",
  storageBucket: "stock-analytics-7f387.firebasestorage.app",
  messagingSenderId: "804613648607",
  appId: "1:804613648607:web:bf0cf6f6a049733399396a",
  measurementId: "G-FXR8K7WL45"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

let auth: any = null;
let db: any = null;
let analytics: any = null;

const initFirebase = async () => {
  if (typeof window !== 'undefined') {
    if (!auth) {
      auth = getAuth(app);
    }
    if (!db) {
      db = getFirestore(app);
    }
    // Initialize Analytics only in browser
    if (!analytics) {
      analytics = getAnalytics(app);
    }
  }

  return { app, auth, db, analytics };
};

export { initFirebase };
export { auth, db, analytics };
export default app;