import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyDefNy6tIe97lRgnDsgNGr2xMNQ5EzracY",
  authDomain: "lifedesk-95ec8.firebaseapp.com",
  projectId: "lifedesk-95ec8",
  appId: "1:233227095140:web:2ba9a70ad82e3c54f2e371"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);