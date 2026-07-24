// firebase.js
// Place this file in: chatbot-frontend/src/firebase.js

import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyAZGrixHnUODaryCgwCZoQz6uY_FlZhFkY",
  authDomain: "chatbot-project-b7d34.firebaseapp.com",
  projectId: "chatbot-project-b7d34",
  storageBucket: "chatbot-project-b7d34.firebasestorage.app",
  messagingSenderId: "515212948533",
  appId: "1:515212948533:web:d9940391822404df87ed7c",
  measurementId: "G-BWGMB7S3HX"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firestore database
const db = getFirestore(app);

export { db };