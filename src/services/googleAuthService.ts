import {
  GoogleAuthProvider,
  deleteUser as firebaseDeleteUser,
  onAuthStateChanged,
  signInWithPopup,
  signOut as firebaseSignOut,
  type Unsubscribe,
  type User as FirebaseUser,
} from 'firebase/auth';
import { isRealFirebaseAuthConfigured } from '../config/authConfig';
import { auth } from './firebaseClient';

export interface ExternalGoogleUser {
  uid: string;
  email: string;
  displayName: string;
  photoUrl: string | null;
}

export type GoogleSignInOutcome =
  | { status: 'success'; user: ExternalGoogleUser }
  | { status: 'preview_fallback' }
  | { status: 'cancelled' }
  | { status: 'error'; code: string };

/**
 * Strictly validates external avatar URLs (allows only HTTPS URLs)
 * to avoid unsafe URL schemes in image tags.
 */
export function sanitizeAvatarPhotoUrl(rawUrl: string | null | undefined): string | null {
  if (!rawUrl || typeof rawUrl !== 'string') return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:') {
      return parsed.toString().slice(0, 512);
    }
    return null;
  } catch {
    return null;
  }
}

export function mapFirebaseUser(user: FirebaseUser): ExternalGoogleUser | null {
  const email = user.email?.trim().toLowerCase();
  if (!email) return null;
  const fallbackName = email.split('@')[0] || 'Player';
  return {
    uid: user.uid,
    email,
    displayName: user.displayName?.trim() || fallbackName,
    photoUrl: sanitizeAvatarPhotoUrl(user.photoURL),
  };
}

/**
 * Triggers Google Sign-In via Firebase Authentication (`signInWithPopup`),
 * or signals `preview_fallback` when running without Firebase credentials.
 */
export async function signInWithFirebaseGoogle(): Promise<GoogleSignInOutcome> {
  if (!isRealFirebaseAuthConfigured()) {
    return { status: 'preview_fallback' };
  }

  const provider = new GoogleAuthProvider();
  provider.addScope('profile');
  provider.addScope('email');
  provider.setCustomParameters({ prompt: 'select_account' });

  try {
    const result = await signInWithPopup(auth, provider);
    const mapped = mapFirebaseUser(result.user);
    if (!mapped) {
      return { status: 'error', code: 'missing_email' };
    }
    return { status: 'success', user: mapped };
  } catch (err) {
    const code =
      typeof err === 'object' && err && 'code' in err
        ? String((err as { code?: unknown }).code)
        : 'unknown';

    if (
      code === 'auth/popup-closed-by-user' ||
      code === 'auth/cancelled-popup-request'
    ) {
      return { status: 'cancelled' };
    }

    return { status: 'error', code };
  }
}

export function subscribeToFirebaseAuth(
  callback: (user: ExternalGoogleUser | null) => void
): Unsubscribe {
  if (!isRealFirebaseAuthConfigured()) {
    callback(null);
    return () => {};
  }
  return onAuthStateChanged(auth, (fbUser) => {
    if (!fbUser) {
      callback(null);
      return;
    }
    callback(mapFirebaseUser(fbUser));
  });
}

export async function signOutExternalAuth(): Promise<void> {
  if (!isRealFirebaseAuthConfigured()) return;
  try {
    await firebaseSignOut(auth);
  } catch {
    // Ignore errors when signing out locally
  }
}

export async function deleteExternalAuthUser(): Promise<{
  deleted: boolean;
  requiresReauth?: boolean;
}> {
  if (!isRealFirebaseAuthConfigured() || !auth.currentUser) {
    return { deleted: true };
  }
  try {
    await firebaseDeleteUser(auth.currentUser);
    return { deleted: true };
  } catch (err) {
    const code =
      typeof err === 'object' && err && 'code' in err
        ? String((err as { code?: unknown }).code)
        : '';
    if (code === 'auth/requires-recent-login') {
      await signOutExternalAuth();
      return { deleted: false, requiresReauth: true };
    }
    return { deleted: false };
  }
}
