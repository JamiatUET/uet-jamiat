// Firebase se rabta: login (Gmail) aur database.
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import { getAuth, GoogleAuthProvider, signInWithPopup, signInWithRedirect, onAuthStateChanged, signOut }
  from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
import { initializeFirestore, persistentLocalCache, persistentMultipleTabManager, collection, query, where, onSnapshot,
  doc, getDoc, updateDoc, setDoc, addDoc, serverTimestamp, deleteField }
  from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';

const app = initializeApp({
  apiKey: 'AIzaSyCYvnhagBxRfSMIkTDyH_FjHGVK6Nl8zXI',
  authDomain: 'uet-jamiat-app.firebaseapp.com',
  projectId: 'uet-jamiat-app',
  storageBucket: 'uet-jamiat-app.firebasestorage.app',
  messagingSenderId: '662093483173',
  appId: '1:662093483173:web:d3177a3541810a9fcc914c'
});

export const auth = getAuth(app);
// Phone mein data save rehta hai: app foran khulti hai, sirf badli hui cheezein internet se aati hain.
export const db = initializeFirestore(app, { localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }) });

export function login() {
  const p = new GoogleAuthProvider();
  p.setCustomParameters({ prompt: 'select_account' });
  return signInWithPopup(auth, p).catch(e => {
    if (e.code === 'auth/popup-blocked' || e.code === 'auth/operation-not-supported-in-this-environment') return signInWithRedirect(auth, p);
    throw e;
  });
}
export const logout = () => signOut(auth);
export const onUser = cb => onAuthStateChanged(auth, cb);

export { collection, query, where, onSnapshot, doc, getDoc, updateDoc, setDoc, addDoc, serverTimestamp, deleteField };
