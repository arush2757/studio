import { initializeApp, getApps } from "firebase/app";
import { getFirestore } from "firebase/firestore";

// IMPORTANT: Replace this with your own Firebase configuration
// from the Firebase console.
const firebaseConfig = {
  apiKey: "AIzaSyB-bY2F6aGz7x3b5f9h1j3l5n7o9q1r3s",
  authDomain: "ecoblock-builder-a89a3.firebaseapp.com",
  projectId: "ecoblock-builder-a89a3",
  storageBucket: "ecoblock-builder-a89a3.appspot.com",
  messagingSenderId: "123456789012",
  appId: "1:123456789012:web:a1b2c3d4e5f6a7b8c9d0e1"
};

let app;
if (!getApps().length) {
  app = initializeApp(firebaseConfig);
} else {
  app = getApps()[0];
}

export const db = getFirestore(app);
