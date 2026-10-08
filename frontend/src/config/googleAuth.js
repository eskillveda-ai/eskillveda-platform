/**
 * Google Client OAuth 2.0 Configuration & Authorization Client
 * Extracted from client_secret_540488678852-g4hn0bko8l26hbihros26bs8gsqvjpim.apps.googleusercontent.com.json
 */

export const GOOGLE_AUTH_CONFIG = {
  clientId: import.meta.env.VITE_GOOGLE_CLIENT_ID || "540488678852-g4hn0bko8l26hbihros26bs8gsqvjpim.apps.googleusercontent.com",
  projectId: import.meta.env.VITE_GOOGLE_PROJECT_ID || "eskillveda",
  authUri: "https://accounts.google.com/o/oauth2/auth",
  tokenUri: "https://oauth2.googleapis.com/token",
  redirectUris: [
    "http://localhost:5173",
    "https://eskillveda.com",
    "https://ai-veda-psi.vercel.app",
    "http://eskillveda.com"
  ],
  scope: "openid email profile"
};

/**
 * Ensures Google Identity Services (GIS) client script is loaded
 */
export const loadGoogleScript = () => {
  return new Promise((resolve, reject) => {
    if (window.google?.accounts?.oauth2) {
      return resolve(window.google);
    }
    const existingScript = document.querySelector('script[src="https://accounts.google.com/gsi/client"]');
    if (existingScript) {
      existingScript.addEventListener('load', () => resolve(window.google));
      existingScript.addEventListener('error', (err) => reject(err));
      // In case it's already loaded
      if (window.google?.accounts?.oauth2) return resolve(window.google);
    } else {
      const script = document.createElement('script');
      script.src = "https://accounts.google.com/gsi/client";
      script.async = true;
      script.defer = true;
      script.onload = () => resolve(window.google);
      script.onerror = (err) => reject(err);
      document.head.appendChild(script);
    }
  });
};

/**
 * Executes authentic Google OAuth 2.0 Account Authorization popup.
 * Returns the authenticated user's real email, name, avatar, and Google ID.
 */
export const signInWithGoogleOAuth = async () => {
  try {
    await loadGoogleScript();
  } catch (err) {
    console.error("[Google Auth] Failed to load Google GIS script:", err);
    throw new Error("Unable to connect to Google Identity Services. Check your internet connection.");
  }

  if (!window.google?.accounts?.oauth2) {
    throw new Error("Google Identity Services not available in browser.");
  }

  return new Promise((resolve, reject) => {
    try {
      const tokenClient = window.google.accounts.oauth2.initTokenClient({
        client_id: GOOGLE_AUTH_CONFIG.clientId,
        scope: GOOGLE_AUTH_CONFIG.scope,
        prompt: 'select_account',
        callback: async (tokenResponse) => {
          if (tokenResponse?.error) {
            return reject(new Error(tokenResponse.error_description || tokenResponse.error));
          }

          if (!tokenResponse?.access_token) {
            return reject(new Error("No access token received from Google authorization."));
          }

          try {
            // Fetch real user profile using Google's UserInfo API
            const userInfoResponse = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
              headers: {
                Authorization: `Bearer ${tokenResponse.access_token}`
              }
            });

            if (!userInfoResponse.ok) {
              throw new Error(`Failed to fetch Google user profile: ${userInfoResponse.statusText}`);
            }

            const profile = await userInfoResponse.json();
            resolve({
              email: profile.email,
              name: profile.name || profile.given_name || profile.email.split('@')[0],
              avatar: profile.picture || null,
              googleId: profile.sub,
              emailVerified: profile.email_verified,
              accessToken: tokenResponse.access_token
            });
          } catch (profileErr) {
            reject(profileErr);
          }
        },
        error_callback: (error) => {
          reject(new Error(error?.message || "Google OAuth popup was closed or cancelled."));
        }
      });

      tokenClient.requestAccessToken({ prompt: 'select_account' });
    } catch (clientErr) {
      reject(clientErr);
    }
  });
};

export default GOOGLE_AUTH_CONFIG;
