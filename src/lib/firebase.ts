import firebase from 'firebase/compat/app';
import 'firebase/compat/auth';
import 'firebase/compat/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyAgaquJH2xCCRU54OxyZLMr7WrlJ_q_Cnc",
  authDomain: "stock-analytics-7f387.firebaseapp.com",
  projectId: "stock-analytics-7f387",
  storageBucket: "stock-analytics-7f387.firebasestorage.app",
  messagingSenderId: "804613648607",
  appId: "1:804613648607:web:bf0cf6f6a049733399396a",
  measurementId: "G-FXR8K7WL45"
};

if (!firebase.apps.length) {
  firebase.initializeApp(firebaseConfig);
}

export const auth = firebase.auth();
export const db = firebase.firestore();
export default firebase;