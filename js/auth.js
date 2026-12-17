(function () {
  const $ = function (selector, root) { return (root || document).querySelector(selector); };
  const cfg = window.BUGNEX_FIREBASE_CONFIG || {};
  const configured = !!cfg.apiKey && cfg.apiKey.indexOf("YOUR_") !== 0 && typeof firebase !== "undefined";
  const GUEST_KEY = "bugnex_guest_session";

  let auth = null;
  let profile = null;      // { email, uid, name, photo, verified }
  let mode = "signin";     // "signin" | "signup"
  let authKnown = false;

  if (configured) {
    try {
      if (!firebase.apps.length) firebase.initializeApp(cfg);
      auth = firebase.auth();
    } catch (error) {
      console.error("Firebase init failed:", error);
    }
  }

  function initials(text) { return String(text || "U").trim().slice(0, 2).toUpperCase() || "U"; }
  function toast(message, type) { if (window.BugNexToast) window.BugNexToast(message, type); }
  function isGuest() { try { return sessionStorage.getItem(GUEST_KEY) === "1"; } catch (e) { return false; } }
  function setGuest(on) { try { on ? sessionStorage.setItem(GUEST_KEY, "1") : sessionStorage.removeItem(GUEST_KEY); } catch (e) { /* ignore */ } }

  function showMessage(message, success) {
    const el = $("#gate-error");
    el.textContent = message;
    el.className = "auth-message" + (success ? " success" : "");
  }
  function clearMessage() {
    const el = $("#gate-error");
    el.textContent = "";
    el.classList.add("hidden");
  }

  function friendlyError(error) {
    const map = {
      "auth/invalid-email": "That email address is not valid.",
      "auth/missing-password": "Enter your password.",
      "auth/weak-password": "Password must be at least 6 characters.",
      "auth/email-already-in-use": "An account with this email already exists. Try signing in.",
      "auth/user-not-found": "No account found for this email.",
      "auth/wrong-password": "Incorrect email or password.",
      "auth/invalid-credential": "Incorrect email or password.",
      "auth/too-many-requests": "Too many attempts. Please wait a moment and try again.",
      "auth/network-request-failed": "Network error. Check your connection.",
      "auth/popup-closed-by-user": "Google sign-in was closed before finishing.",
      "auth/cancelled-popup-request": "Google sign-in was cancelled.",
      "auth/unauthorized-domain": "This domain is not authorized in Firebase (Authentication → Settings → Authorized domains).",
      "auth/operation-not-allowed": "This sign-in method is not enabled in the Firebase console."
    };
    return map[error && error.code] || (error && error.message) || "Something went wrong. Please try again.";
  }

  /* ---------- gate show / hide ---------- */
  function setGate(state) {
    const gate = $("#gate");
    gate.dataset.state = state;
    const open = state !== "hidden";
    document.body.classList.toggle("gate-open", open);
    if (window.BugnexGateFX) open ? window.BugnexGateFX.start() : window.BugnexGateFX.stop();
  }

  function showGate() {
    clearMessage();
    $("#gate-password").value = "";
    setMode("signin");
    setGate("ready");
    if (!auth) showMessage("Login is not configured yet. Add your Firebase config in js/firebase-config.js, or continue as a guest.", false);
  }

  function setMode(next) {
    mode = next;
    const signup = mode === "signup";
    $("#gate-title").textContent = signup ? "Create your account" : "Welcome back";
    $("#gate-sub").textContent = signup ? "Join BugNex and keep your progress safe." : "Sign in to continue your debugging journey.";
    $("#gate-submit").textContent = signup ? "Create account" : "Sign in";
    $("#gate-toggle").textContent = signup ? "Already have an account? Sign in" : "New here? Create an account";
    $("#gate-forgot").classList.toggle("hidden", signup);
    $("#gate-password").setAttribute("autocomplete", signup ? "new-password" : "current-password");
  }

  function setBusy(busy) {
    $("#gate-submit").disabled = busy;
    $("#gate-google").disabled = busy;
  }

  /* ---------- app identity (sidebar / topbar) ---------- */
  function updateIdentity() {
    const email = profile ? profile.email : "";
    const displayName = profile ? (profile.name || email.split("@")[0]) : "Guest developer";
    $("#auth-actions").classList.toggle("hidden", !!profile);
    $("#profile-menu").classList.toggle("hidden", !profile);
    $("#profile-dropdown").classList.add("hidden");
    $("#profile-menu-button").setAttribute("aria-expanded", "false");
    $("#sidebar-name").textContent = displayName;
    $("#sidebar-email").textContent = profile ? email : "Not signed in";
    $("#sidebar-avatar").textContent = profile ? initials(displayName) : "G";
    $("#sidebar-logout").classList.toggle("hidden", !profile);
    $("#sidebar-signin").classList.toggle("hidden", !!profile);
    $("#topbar-name").textContent = profile ? displayName : "User";
    $("#topbar-avatar").textContent = profile ? initials(displayName) : "U";
    window.dispatchEvent(new CustomEvent("bugnex-auth-change", { detail: null }));
    window.dispatchEvent(new CustomEvent("bugnex-local-profile-change", { detail: profile }));
  }

  /* ---------- actions ---------- */
  async function handleSubmit(event) {
    event.preventDefault();
    if (!auth) return showGate();
    const email = $("#gate-email").value.trim();
    const password = $("#gate-password").value;
    if (!email || !password) return showMessage("Enter your email and password.", false);
    clearMessage();
    setBusy(true);
    try {
      if (mode === "signup") {
        const cred = await auth.createUserWithEmailAndPassword(email, password);
        try { await cred.user.sendEmailVerification(); } catch (e) { /* non-fatal */ }
        toast("Account created. Verification email sent to " + email + ".");
      } else {
        await auth.signInWithEmailAndPassword(email, password);
        toast("Signed in.");
      }
    } catch (error) {
      showMessage(friendlyError(error), false);
    } finally {
      setBusy(false);
    }
  }

  async function handleGoogle() {
    if (!auth) return showGate();
    clearMessage();
    setBusy(true);
    try {
      await auth.signInWithPopup(new firebase.auth.GoogleAuthProvider());
      toast("Signed in with Google.");
    } catch (error) {
      if (error.code === "auth/popup-blocked") {
        try { await auth.signInWithRedirect(new firebase.auth.GoogleAuthProvider()); return; } catch (e) { error = e; }
      }
      showMessage(friendlyError(error), false);
    } finally {
      setBusy(false);
    }
  }

  async function handleForgot() {
    if (!auth) return showGate();
    const email = $("#gate-email").value.trim();
    if (!email) {
      showMessage("Enter your email above first, then click “Forgot password?”.", false);
      $("#gate-email").focus();
      return;
    }
    try {
      await auth.sendPasswordResetEmail(email);
      showMessage("Password reset email sent. Check your inbox (and spam).", true);
    } catch (error) {
      showMessage(friendlyError(error), false);
    }
  }

  async function logout() {
    setGuest(false);
    try {
      if (auth) await auth.signOut(); else showGate();
      toast("Signed out.");
    } catch (error) {
      toast(error.message || "Could not sign out.", "warning");
    }
  }

  // Header "Sign in" / "Switch account" buttons and app.js prompts land here.
  function openModal() {
    setGuest(false);
    if (profile && auth) { auth.signOut(); return; }   // onAuthStateChanged will show the gate
    showGate();
  }

  /* ---------- wiring ---------- */
  document.querySelectorAll("[data-auth-open]").forEach(function (b) { b.addEventListener("click", openModal); });
  $("#gate-form").addEventListener("submit", handleSubmit);
  $("#gate-google").addEventListener("click", handleGoogle);
  $("#gate-forgot").addEventListener("click", handleForgot);
  $("#gate-toggle").addEventListener("click", function () { clearMessage(); setMode(mode === "signin" ? "signup" : "signin"); });
  $("#gate-guest").addEventListener("click", function () { setGuest(true); setGate("hidden"); });
  $("#gate-eye").addEventListener("click", function () {
    const input = $("#gate-password");
    const show = input.type === "password";
    input.type = show ? "text" : "password";
    this.textContent = show ? "Hide" : "Show";
    this.setAttribute("aria-label", show ? "Hide password" : "Show password");
  });
  document.querySelectorAll("#logout-button, #sidebar-logout").forEach(function (b) { b.addEventListener("click", logout); });
  $("#profile-menu-button").addEventListener("click", function () {
    const hidden = $("#profile-dropdown").classList.toggle("hidden");
    $("#profile-menu-button").setAttribute("aria-expanded", String(!hidden));
  });

  if (auth) {
    auth.getRedirectResult().catch(function (error) { console.warn(friendlyError(error)); });
    auth.onAuthStateChanged(function (user) {
      authKnown = true;
      profile = user && user.email ? {
        email: user.email.toLowerCase(),
        uid: user.uid,
        name: user.displayName || "",
        photo: user.photoURL || "",
        verified: !!user.emailVerified
      } : null;
      updateIdentity();
      if (profile || isGuest()) setGate("hidden"); else showGate();
    });
    // Safety net: if Firebase is slow/blocked, still show the login page.
    setTimeout(function () { if (!authKnown) { updateIdentity(); showGate(); } }, 4500);
  } else {
    updateIdentity();
    if (isGuest()) setGate("hidden"); else showGate();
  }

  window.BugnexAuth = {
    getLocalProfile: function () { return profile ? { email: profile.email, uid: profile.uid } : null; },
    getUser: function () { return profile ? Object.assign({}, profile) : null; },
    openModal: openModal,
    logout: logout
  };
})();
