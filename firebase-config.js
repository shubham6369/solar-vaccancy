import { initializeApp } from "https://www.gstatic.com/firebasejs/11.4.0/firebase-app.js";
import { getAnalytics } from "https://www.gstatic.com/firebasejs/11.4.0/firebase-analytics.js";
import { getAuth, GoogleAuthProvider, signInWithPopup, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/11.4.0/firebase-auth.js";
import { getFirestore, collection, addDoc, getDocs, deleteDoc, doc, updateDoc, query, orderBy } from "https://www.gstatic.com/firebasejs/11.4.0/firebase-firestore.js";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBmKUZ9Jryv1Q3ScZSQul-FS-xUt2jgI8c",
  authDomain: "earth-lights.firebaseapp.com",
  projectId: "earth-lights",
  storageBucket: "earth-lights.firebasestorage.app",
  messagingSenderId: "894844762653",
  appId: "1:894844762653:web:19ab02b14a64cdf9a224f4",
  measurementId: "G-L8MYGPXMCG"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
const auth = getAuth(app);
const db = getFirestore(app);

const googleProvider = new GoogleAuthProvider();

export { 
    app, 
    auth, 
    db, 
    googleProvider, 
    signInWithPopup, 
    onAuthStateChanged, 
    signOut,
    collection,
    addDoc,
    getDocs,
    deleteDoc,
    doc,
    updateDoc,
    query,
    orderBy
};
