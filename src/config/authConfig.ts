import firebaseAppletConfig from '../../firebase-applet-config.json';

/**
 * Centralized Google & Firebase Authentication Configuration
 * -----------------------------------------------------------
 * Sourced from the provisioned `firebase-applet-config.json` (Web + Android/Capacitor ready).
 */

export interface FirebaseAuthConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
  firestoreDatabaseId: string;
  googleWebClientId: string;
}

const env = (import.meta as unknown as { env?: Record<string, string | undefined> }).env ?? {};

export const FIREBASE_AUTH_CONFIG: FirebaseAuthConfig = {
  apiKey: env.VITE_FIREBASE_API_KEY || firebaseAppletConfig.apiKey || '',
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN || firebaseAppletConfig.authDomain || '',
  projectId: env.VITE_FIREBASE_PROJECT_ID || firebaseAppletConfig.projectId || '',
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET || firebaseAppletConfig.storageBucket || '',
  messagingSenderId:
    env.VITE_FIREBASE_MESSAGING_SENDER_ID || firebaseAppletConfig.messagingSenderId || '',
  appId: env.VITE_FIREBASE_APP_ID || firebaseAppletConfig.appId || '',
  firestoreDatabaseId:
    env.VITE_FIREBASE_DATABASE_ID || firebaseAppletConfig.firestoreDatabaseId || '(default)',
  googleWebClientId:
    env.VITE_GOOGLE_WEB_CLIENT_ID || firebaseAppletConfig.oAuthClientId || '',
};

function isConfiguredValue(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return false;
  const upper = trimmed.toUpperCase();
  return (
    !upper.includes('YOUR_') &&
    !upper.includes('REPLACE_') &&
    !upper.includes('PLACEHOLDER') &&
    trimmed !== 'remixed-project-id'
  );
}

/**
 * Returns true when provisioned Firebase credentials are present.
 */
export function isRealFirebaseAuthConfigured(): boolean {
  return (
    isConfiguredValue(FIREBASE_AUTH_CONFIG.apiKey) &&
    isConfiguredValue(FIREBASE_AUTH_CONFIG.authDomain) &&
    isConfiguredValue(FIREBASE_AUTH_CONFIG.projectId) &&
    isConfiguredValue(FIREBASE_AUTH_CONFIG.appId)
  );
}

export function getGoogleAuthMode(): 'firebase' | 'preview' {
  return isRealFirebaseAuthConfigured() ? 'firebase' : 'preview';
}
