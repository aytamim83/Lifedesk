import { auth } from "./firebase-init.js";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendEmailVerification,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

const emailEl = document.getElementById("auth-email");
const passEl = document.getElementById("auth-password");
const msgEl = document.getElementById("auth-msg");

document.getElementById("btn-signup").onclick = async () => {
  try {
    const cred = await createUserWithEmailAndPassword(auth, emailEl.value, passEl.value);
    await sendEmailVerification(cred.user);
    msgEl.textContent = "সাইনআপ সফল! আপনার email চেক করে verify করুন (spam ফোল্ডারও দেখুন)।";
  } catch (e) {
    msgEl.textContent = "Error: " + e.code;
  }
};

document.getElementById("btn-login").onclick = async () => {
  try {
    await signInWithEmailAndPassword(auth, emailEl.value, passEl.value);
    msgEl.textContent = "লগইন সফল!";
  } catch (e) {
    msgEl.textContent = "Error: " + e.code;
  }
};

document.getElementById("btn-logout").onclick = () => signOut(auth);

onAuthStateChanged(auth, (user) => {
  if (user) {
    msgEl.textContent = "লগইন আছেন: " + user.email;
  }
});