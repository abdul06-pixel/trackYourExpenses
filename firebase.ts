import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDAypCf-KTVxxKvoc93DxyPSSvu6b-cMb8",
  authDomain: "finance-tracker-24957.firebaseapp.com",
  projectId: "finance-tracker-24957",
  storageBucket: "finance-tracker-24957.firebasestorage.app",
  messagingSenderId: "846715242661",
  appId: "1:846715242661:web:d7125ac60f6dd76fada54c"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
