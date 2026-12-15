import { auth } from "./firebase-init.js";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

window.__lifedeskAuthModuleLoaded = true;

const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: "select_account" });

function getLang() {
  const ld = window.LifeDesk;
  if (ld && ld.I18n && typeof ld.I18n.getLang === "function") {
    return ld.I18n.getLang();
  }
  return document.documentElement.getAttribute("lang") === "bn" ? "bn" : "en";
}

function mapFirebaseError(error) {
  const code = (error && error.code) || "";
  const isBn = getLang() === "bn";

  const messages = {
    "auth/email-already-in-use": isBn
      ? "এই ইমেইল দিয়ে আগেই একটি অ্যাকাউন্ট খোলা আছে। অনুগ্রহ করে লগইন করুন।"
      : "An account with this email already exists. Try logging in instead.",
    "auth/invalid-email": isBn
      ? "সঠিক ইমেইল ঠিকানা লিখুন।"
      : "Please enter a valid email address.",
    "auth/weak-password": isBn
      ? "পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।"
      : "Password must be at least 6 characters long.",
    "auth/user-not-found": isBn
      ? "এই ইমেইলে কোনো অ্যাকাউন্ট পাওয়া যায়নি।"
      : "No account found with this email address.",
    "auth/wrong-password": isBn
      ? "ভুল পাসওয়ার্ড দিয়েছেন। আবার চেষ্টা করুন।"
      : "Incorrect password. Please try again.",
    "auth/invalid-credential": isBn
      ? "ইমেইল বা পাসওয়ার্ড সঠিক নয়।"
      : "Invalid email or password. Please check your credentials.",
    "auth/too-many-requests": isBn
      ? "অতিরিক্ত চেষ্টার কারণে সাময়িকভাবে ব্লক করা হয়েছে। কিছুক্ষণ পর চেষ্টা করুন।"
      : "Too many attempts. Please wait a moment and try again.",
    "auth/popup-closed-by-user": isBn
      ? "গুগল সাইন-ইন পপআপটি বন্ধ করা হয়েছে।"
      : "Google sign-in popup was closed before completing.",
    "auth/popup-blocked": isBn
      ? "ব্রাউজার পপআপ ব্লক করেছে। পপআপ অনুমতি দিয়ে আবার চেষ্টা করুন।"
      : "Sign-in popup was blocked by your browser. Allow popups and try again.",
    "auth/unauthorized-domain": isBn
      ? "এই ডোমেইনটি Firebase Authorized Domains-এ যুক্ত নেই।"
      : "This domain is not authorized in Firebase Console (Authentication → Settings → Authorized domains).",
    "auth/operation-not-allowed": isBn
      ? "Firebase Console-এ এই সাইন-ইন পদ্ধতিটি চালু করা নেই।"
      : "This sign-in provider is not enabled in Firebase Console.",
    "auth/network-request-failed": isBn
      ? "নেটওয়ার্ক সংযোগ পাওয়া যাচ্ছে না। ইন্টারনেট সংযোগ পরীক্ষা করুন।"
      : "Network error. Please check your internet connection."
  };

  if (messages[code]) return messages[code];
  return (error && error.message) || (isBn ? "কিছু একটা সমস্যা হয়েছে। আবার চেষ্টা করুন।" : "Authentication failed. Please try again.");
}

function initAuthExperience() {
  const root = document.documentElement;
  const welcomeScreen = document.getElementById("auth-welcome-screen");
  const appShell = document.getElementById("app-shell");
  if (!welcomeScreen || !appShell) return;

  const panels = welcomeScreen.querySelectorAll("[data-auth-panel]");

  const loginForm = document.getElementById("auth-login-form");
  const loginEmail = document.getElementById("login-email");
  const loginPass = document.getElementById("login-password");
  const loginSubmit = document.getElementById("login-submit-btn");
  const loginGoogleBtn = document.getElementById("login-google-btn");
  const loginFeedback = document.getElementById("login-feedback");

  const signupForm = document.getElementById("auth-signup-form");
  const signupEmail = document.getElementById("signup-email");
  const signupPass = document.getElementById("signup-password");
  const signupSubmit = document.getElementById("signup-submit-btn");
  const signupGoogleBtn = document.getElementById("signup-google-btn");
  const signupFeedback = document.getElementById("signup-feedback");

  const forgotForm = document.getElementById("auth-forgot-form");
  const forgotEmail = document.getElementById("forgot-email");
  const forgotSubmit = document.getElementById("forgot-submit-btn");
  const forgotFeedback = document.getElementById("forgot-feedback");

  const logoutBtn = document.getElementById("btn-logout");
  const settingsLogoutBtn = document.getElementById("settings-logout-btn");
  const resendVerifyBtn = document.getElementById("settings-resend-verify-btn");
  const userAvatarEl = document.getElementById("auth-user-avatar");
  const userNameEl = document.getElementById("auth-user-name");
  const userEmailEl = document.getElementById("auth-user-email");
  const settingsAccountEmailEl = document.getElementById("settings-account-email");
  const settingsAccountStatusEl = document.getElementById("settings-account-status");
  const authLangToggle = document.getElementById("auth-lang-toggle");

  let currentAuthView = "welcome";
  let wasAuthenticated = false;

  function setFeedback(el, message, type = "error") {
    if (!el) return;
    if (!message) {
      el.hidden = true;
      el.textContent = "";
      el.className = "auth-feedback";
      return;
    }
    el.hidden = false;
    el.textContent = message;
    el.className = `auth-feedback is-${type}`;
  }

  function clearAllFeedback() {
    setFeedback(loginFeedback, "");
    setFeedback(signupFeedback, "");
    setFeedback(forgotFeedback, "");
  }

  function setLoading(button, isLoading) {
    if (!button) return;
    button.disabled = isLoading;
    button.classList.toggle("is-loading", isLoading);
  }

  function showAuthView(viewName, preserveFeedback = false) {
    if (!["welcome", "login", "signup", "forgot"].includes(viewName)) {
      viewName = "welcome";
    }
    if (!preserveFeedback) clearAllFeedback();

    if (viewName === "forgot" && loginEmail && loginEmail.value && forgotEmail && !forgotEmail.value) {
      forgotEmail.value = loginEmail.value.trim();
    }

    currentAuthView = viewName;
    welcomeScreen.dataset.activeAuthView = viewName;

    panels.forEach((panel) => {
      const isMatch = panel.dataset.authPanel === viewName;
      panel.hidden = !isMatch;
      panel.classList.toggle("is-active", isMatch);
    });

    if (viewName === "login" && loginEmail) {
      window.setTimeout(() => loginEmail.focus(), 60);
    } else if (viewName === "signup" && signupEmail) {
      window.setTimeout(() => signupEmail.focus(), 60);
    } else if (viewName === "forgot" && forgotEmail) {
      window.setTimeout(() => forgotEmail.focus(), 60);
    }
  }

  // Navigation triggers within Welcome & Auth panels
  welcomeScreen.addEventListener("click", (event) => {
    const navBtn = event.target.closest("[data-auth-nav]");
    if (navBtn) {
      showAuthView(navBtn.dataset.authNav);
      return;
    }

    const pwToggle = event.target.closest("[data-toggle-password]");
    if (pwToggle) {
      const targetId = pwToggle.dataset.togglePassword;
      const input = document.getElementById(targetId);
      if (!input) return;
      const showing = input.type === "text";
      input.type = showing ? "password" : "text";
      pwToggle.setAttribute("aria-pressed", String(!showing));
      pwToggle.classList.toggle("is-visible", !showing);
    }
  });

  if (authLangToggle) {
    authLangToggle.addEventListener("click", () => {
      if (window.LifeDesk && typeof window.LifeDesk.toggleLanguage === "function") {
        window.LifeDesk.toggleLanguage();
      }
    });
  }

  // Email Sign Up
  if (signupForm) {
    signupForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      const email = signupEmail.value.trim();
      const password = signupPass.value;

      if (!email || password.length < 6) {
        setFeedback(
          signupFeedback,
          getLang() === "bn"
            ? "সঠিক ইমেইল এবং কমপক্ষে ৬ অক্ষরের পাসওয়ার্ড দিন।"
            : "Enter a valid email and a password of at least 6 characters.",
          "error"
        );
        return;
      }

      setFeedback(signupFeedback, "");
      setLoading(signupSubmit, true);
      try {
        const cred = await createUserWithEmailAndPassword(auth, email, password);
        try {
          await sendEmailVerification(cred.user);
        } catch (verifyErr) {
          console.warn("Verification email could not be sent:", verifyErr);
        }
        const okMsg =
          getLang() === "bn"
            ? "অ্যাকাউন্ট তৈরি সফল হয়েছে! ইমেইল যাচাই করতে ইনবক্স (বা স্প্যাম) দেখুন।"
            : "Account created! Check your inbox (and spam folder) to verify your email.";
        setFeedback(signupFeedback, okMsg, "success");
        if (window.LifeDesk && typeof window.LifeDesk.toast === "function") {
          window.LifeDesk.toast(okMsg, "success");
        }
      } catch (error) {
        setFeedback(signupFeedback, mapFirebaseError(error), "error");
      } finally {
        setLoading(signupSubmit, false);
      }
    });
  }

  // Email Login
  if (loginForm) {
    loginForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      const email = loginEmail.value.trim();
      const password = loginPass.value;

      if (!email || !password) {
        setFeedback(
          loginFeedback,
          getLang() === "bn"
            ? "অনুগ্রহ করে ইমেইল এবং পাসওয়ার্ড দিন।"
            : "Please enter both your email and password.",
          "error"
        );
        return;
      }

      setFeedback(loginFeedback, "");
      setLoading(loginSubmit, true);
      try {
        await signInWithEmailAndPassword(auth, email, password);
        if (window.LifeDesk && typeof window.LifeDesk.toast === "function") {
          window.LifeDesk.toast(
            getLang() === "bn" ? "সফলভাবে লগইন হয়েছে!" : "Signed in to LifeDesk!",
            "success"
          );
        }
      } catch (error) {
        setFeedback(loginFeedback, mapFirebaseError(error), "error");
      } finally {
        setLoading(loginSubmit, false);
      }
    });
  }

  // Google Sign-In
  async function handleGoogleAuth(triggerBtn, feedbackEl) {
    setFeedback(feedbackEl, "");
    setLoading(triggerBtn, true);
    try {
      await signInWithPopup(auth, googleProvider);
      if (window.LifeDesk && typeof window.LifeDesk.toast === "function") {
        window.LifeDesk.toast(
          getLang() === "bn" ? "গুগল দিয়ে লগইন সফল!" : "Signed in with Google!",
          "success"
        );
      }
    } catch (error) {
      setFeedback(feedbackEl, mapFirebaseError(error), "error");
    } finally {
      setLoading(triggerBtn, false);
    }
  }

  if (loginGoogleBtn) {
    loginGoogleBtn.addEventListener("click", () => handleGoogleAuth(loginGoogleBtn, loginFeedback));
  }
  if (signupGoogleBtn) {
    signupGoogleBtn.addEventListener("click", () => handleGoogleAuth(signupGoogleBtn, signupFeedback));
  }

  // Forgot Password
  if (forgotForm) {
    forgotForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      const email = forgotEmail.value.trim();
      if (!email) {
        setFeedback(
          forgotFeedback,
          getLang() === "bn" ? "আপনার ইমেইল ঠিকানা লিখুন।" : "Please enter your email address.",
          "error"
        );
        return;
      }

      setFeedback(forgotFeedback, "");
      setLoading(forgotSubmit, true);
      try {
        await sendPasswordResetEmail(auth, email);
        setFeedback(
          forgotFeedback,
          getLang() === "bn"
            ? "পাসওয়ার্ড রিসেট লিংক পাঠানো হয়েছে! ইনবক্স ও স্প্যাম ফোল্ডার চেক করুন।"
            : "Password reset email sent! Check your inbox and spam folder.",
          "success"
        );
      } catch (error) {
        setFeedback(forgotFeedback, mapFirebaseError(error), "error");
      } finally {
        setLoading(forgotSubmit, false);
      }
    });
  }

  // Logout
  async function handleLogout() {
    try {
      await signOut(auth);
      if (window.LifeDesk && typeof window.LifeDesk.toast === "function") {
        window.LifeDesk.toast(
          getLang() === "bn" ? "সফলভাবে লগআউট হয়েছেন।" : "Signed out successfully.",
          "info"
        );
      }
    } catch (error) {
      if (window.LifeDesk && typeof window.LifeDesk.toast === "function") {
        window.LifeDesk.toast(mapFirebaseError(error), "error");
      }
    }
  }

  if (logoutBtn) logoutBtn.addEventListener("click", handleLogout);
  if (settingsLogoutBtn) settingsLogoutBtn.addEventListener("click", handleLogout);

  // Resend Email Verification from Settings
  if (resendVerifyBtn) {
    resendVerifyBtn.addEventListener("click", async () => {
      const user = auth.currentUser;
      if (!user) return;
      setLoading(resendVerifyBtn, true);
      try {
        await sendEmailVerification(user);
        if (window.LifeDesk && typeof window.LifeDesk.toast === "function") {
          window.LifeDesk.toast(
            getLang() === "bn"
              ? "ভেরিফিকেশন ইমেইল পাঠানো হয়েছে।"
              : "Verification email sent! Check your inbox.",
            "success"
          );
        }
      } catch (error) {
        if (window.LifeDesk && typeof window.LifeDesk.toast === "function") {
          window.LifeDesk.toast(mapFirebaseError(error), "error");
        }
      } finally {
        setLoading(resendVerifyBtn, false);
      }
    });
  }

  function updateUserAccountUI(user) {
    const email = (user && user.email) || "";
    const displayName = (user && user.displayName) || (email ? email.split("@")[0] : "LifeDesk User");
    const initial = (displayName[0] || email[0] || "L").toUpperCase();
    const isBn = getLang() === "bn";

    if (userAvatarEl) {
      userAvatarEl.textContent = "";
      if (user && user.photoURL) {
        const avatarImg = document.createElement("img");
        avatarImg.src = user.photoURL;
        avatarImg.alt = "";
        avatarImg.referrerPolicy = "no-referrer";
        userAvatarEl.appendChild(avatarImg);
      } else {
        userAvatarEl.textContent = initial;
      }
    }
    if (userNameEl) userNameEl.textContent = displayName;
    if (userEmailEl) userEmailEl.textContent = email;

    if (settingsAccountEmailEl) settingsAccountEmailEl.textContent = email || "Google / Firebase Account";
    if (settingsAccountStatusEl) {
      const verified = Boolean(user && user.emailVerified);
      settingsAccountStatusEl.textContent = verified
        ? isBn ? "ভেরিফায়েড অ্যাকাউন্ট" : "Email verified"
        : isBn ? "ইমেইল এখনো ভেরিফাই হয়নি" : "Email not verified yet";
      settingsAccountStatusEl.className = `badge ${verified ? "badge-low" : "badge-medium"}`;
    }
    if (resendVerifyBtn) {
      resendVerifyBtn.hidden = Boolean(!user || user.emailVerified);
    }
  }

  // Firebase Auth State Gate (Controls Welcome Screen <-> Dashboard)
  onAuthStateChanged(auth, (user) => {
    root.classList.remove("auth-checking");

    if (user) {
      wasAuthenticated = true;
      root.classList.remove("auth-required");
      root.classList.add("is-authenticated");

      welcomeScreen.hidden = true;
      appShell.hidden = false;

      if (loginPass) loginPass.value = "";
      if (signupPass) signupPass.value = "";
      clearAllFeedback();

      updateUserAccountUI(user);

      window.LifeDesk = window.LifeDesk || {};
      window.LifeDesk.currentUser = user;
      if (typeof window.LifeDesk.onAuthenticatedEnter === "function") {
        window.LifeDesk.onAuthenticatedEnter(user);
      } else {
        window.LifeDesk.__pendingAuthenticatedUser = user;
      }
    } else {
      root.classList.remove("is-authenticated");
      root.classList.add("auth-required");

      appShell.hidden = true;
      welcomeScreen.hidden = false;

      if (wasAuthenticated) {
        showAuthView("welcome");
      } else {
        showAuthView(currentAuthView || "welcome");
      }
      wasAuthenticated = false;

      if (window.LifeDesk) {
        window.LifeDesk.currentUser = null;
        window.LifeDesk.__pendingAuthenticatedUser = null;
      }
    }
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initAuthExperience, { once: true });
} else {
  initAuthExperience();
}
