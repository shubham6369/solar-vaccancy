import { initializeApp } from "https://www.gstatic.com/firebasejs/11.4.0/firebase-app.js";
import { getAnalytics } from "https://www.gstatic.com/firebasejs/11.4.0/firebase-analytics.js";
import { getAuth, GoogleAuthProvider, signInWithPopup, onAuthStateChanged, signOut, signInWithEmailAndPassword } from "https://www.gstatic.com/firebasejs/11.4.0/firebase-auth.js";
import { getFirestore, collection, addDoc, getDocs, deleteDoc, doc, updateDoc, query, orderBy, getDoc, setDoc, where, onSnapshot } from "https://www.gstatic.com/firebasejs/11.4.0/firebase-firestore.js";
import { getStorage, ref, uploadBytes, getDownloadURL } from "https://www.gstatic.com/firebasejs/11.4.0/firebase-storage.js";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDrjjY-Qso-46RZPXhOQTHmCUtjaWiRnQ8",
  authDomain: "earthlights-2b7e0.firebaseapp.com",
  projectId: "earthlights-2b7e0",
  storageBucket: "earthlights-2b7e0.firebasestorage.app",
  messagingSenderId: "900634747302",
  appId: "1:900634747302:web:2e0d7df272aeb5ad20af67",
  measurementId: "G-FS79JE9KEM"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
let analytics;
try {
    analytics = getAnalytics(app);
} catch (e) {
    console.warn("Analytics initialization skipped:", e);
}
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

const googleProvider = new GoogleAuthProvider();

export { 
    app, 
    auth, 
    db, 
    storage,
    googleProvider, 
    signInWithPopup, 
    onAuthStateChanged, 
    signOut,
    signInWithEmailAndPassword,
    collection,
    addDoc,
    getDocs,
    deleteDoc,
    doc,
    updateDoc,
    query,
    orderBy,
    getDoc,
    setDoc,
    where,
    onSnapshot,
    ref,
    uploadBytes,
    getDownloadURL
};
