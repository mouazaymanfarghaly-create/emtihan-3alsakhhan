
import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyApEhnow7B7NW03kfvb2LzvtF8KZUI56Ilw",
  authDomain: "emthan-3al-sakhan.firebaseapp.com",
  projectId: "emthan-3al-sakhan",
  storageBucket: "emthan-3al-sakhan.firebasestorage.app",
  messagingSenderId: "866737840674",
  appId: "1:866737840674:web:91f4c34fb493639d1a607b"
};

const app = getApps().length
  ? getApp()
  : initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
