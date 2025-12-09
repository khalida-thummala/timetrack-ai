// src/config/firebase.js
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getDatabase } from "firebase/database";

// Firebase configuration for TimeTrack AI
const firebaseConfig = {
  apiKey: "AIzaSyBcPFobu3AmTKyUCAVmXUgE60nV6NR2zdQ",
  authDomain: "timetrack-ai-12bdb.firebaseapp.com",
  databaseURL: "https://timetrack-ai-12bdb-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "timetrack-ai-12bdb",
  storageBucket: "timetrack-ai-12bdb.firebasestorage.app",
  messagingSenderId: "603681591146",
  appId: "1:603681591146:web:ef5da413c7133251e91f13",
  measurementId: "G-5JG6CP5FZY"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize services
export const auth = getAuth(app);
export const db = getDatabase(app);

export default app;
