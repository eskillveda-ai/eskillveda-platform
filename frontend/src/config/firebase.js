import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, signInWithPopup } from "firebase/auth";

const apiKey = import.meta.env.VITE_FIREBASE_API_KEY;
const authDomain = import.meta.env.VITE_FIREBASE_AUTH_DOMAIN;
const projectId = import.meta.env.VITE_FIREBASE_PROJECT_ID;

// Check if Firebase has been configured with real API keys
const isConfigured = 
  Boolean(apiKey) && 
  apiKey !== "your_api_key_here" && 
  Boolean(authDomain) && 
  Boolean(projectId);

let auth = null;
let googleProvider = null;
let signInWithGoogle = null;

if (isConfigured) {
  try {
    const firebaseConfig = {
      apiKey,
      authDomain,
      projectId,
      storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
      messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
      appId: import.meta.env.VITE_FIREBASE_APP_ID
    };

    const app = initializeApp(firebaseConfig);
    auth = getAuth(app);
    googleProvider = new GoogleAuthProvider();
    
    // Add custom parameters if needed
    googleProvider.setCustomParameters({
      prompt: 'select_account'
    });

    signInWithGoogle = async () => {
      try {
        const result = await signInWithPopup(auth, googleProvider);
        return result.user;
      } catch (error) {
        console.error("Firebase Google Sign-In failed:", error);
        throw error;
      }
    };
    
    console.log("[Firebase] Google Auth initialized successfully.");
  } catch (error) {
    console.error("[Firebase] Failed to initialize Firebase:", error);
  }
} else {
  console.warn("[Firebase] Configuration keys are missing or incomplete. Google Sign-In will fall back to Demo Mode.");
}

export { auth, googleProvider, signInWithGoogle, isConfigured };
