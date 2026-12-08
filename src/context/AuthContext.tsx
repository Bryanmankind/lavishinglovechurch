import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut as firebaseSignOut,
  type User,
} from 'firebase/auth';
import { auth, googleAuthProvider } from '../lib/firebase';

export type UserRole = 'admin' | 'member' | null;

interface AuthContextValue {
  user: User | null;
  idToken: string | null;
  role: UserRole;
  loading: boolean;
  authError: string;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  refreshAuthRole: () => Promise<void>;
  getFreshToken: () => Promise<string | null>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function formatFirebaseAuthError(err: unknown): string {
  const code =
    typeof err === 'object' &&
    err !== null &&
    'code' in err &&
    typeof (err as { code?: unknown }).code === 'string'
      ? (err as { code: string }).code
      : '';

  switch (code) {
    case 'auth/popup-closed-by-user':
      return 'Sign-in was cancelled before completion.';
    case 'auth/cancelled-popup-request':
      return 'Another sign-in popup was opened. Please try clicking Sign In again.';
    case 'auth/popup-blocked':
      return 'Your browser blocked the Google Sign-In popup. Please allow popups for this site and try again.';
    case 'auth/unauthorized-domain':
      return `This domain (${window.location.hostname}) is not authorized in Firebase Authentication. Open the AI Studio preview URL or add this domain in Firebase Console -> Authentication -> Settings -> Authorized domains.`;
    case 'auth/operation-not-allowed':
      return 'Google Sign-In is not enabled in Firebase Authentication for this project.';
    case 'auth/network-request-failed':
      return 'Network error while contacting Google Sign-In. Check your connection or browser privacy shields and try again.';
    case 'auth/internal-error':
      return 'Google Sign-In could not initialize in this browser window. If using Brave or strict tracking protection, lower shields for this site or allow popups.';
    default:
      if (code) {
        return `Unable to complete Google sign-in (${code}). Please allow popups/cookies for Google Sign-In and try again.`;
      }
      return err instanceof Error && err.message
        ? `Unable to complete Google sign-in: ${err.message}`
        : 'Unable to complete Google sign-in. Please allow popups and try again.';
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [idToken, setIdToken] = useState<string | null>(null);
  const [role, setRole] = useState<UserRole>(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState('');

  const syncUserProfile = useCallback(async (firebaseUser: User) => {
    try {
      const token = await firebaseUser.getIdToken();
      setIdToken(token);

      const response = await fetch('/api/auth/me', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const contentType = response.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        setRole(null);
        setAuthError(
          'Signed in with Google, but the verification API (/api/auth/me) is not reachable on this server. Make sure you are running the full-stack server (npm run dev with server.ts) or using the AI Studio preview.'
        );
        return;
      }

      const data = (await response.json().catch(() => ({}))) as {
        role?: string;
        error?: string;
      };

      if (!response.ok) {
        setRole(null);
        setAuthError(
          data.error ||
            `Signed in with Google, but account verification failed (HTTP ${response.status}).`
        );
        return;
      }

      setRole(data.role === 'admin' ? 'admin' : 'member');
      setAuthError('');
    } catch (err) {
      setRole(null);
      setAuthError(
        err instanceof Error
          ? `Signed in with Google, but could not reach the verification server: ${err.message}`
          : 'Signed in with Google, but could not reach the verification server.'
      );
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (!nextUser) {
        setIdToken(null);
        setRole(null);
        setLoading(false);
        return;
      }
      setLoading(true);
      await syncUserProfile(nextUser);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [syncUserProfile]);

  const signInWithGoogle = useCallback(async () => {
    setAuthError('');
    try {
      const result = await signInWithPopup(auth, googleAuthProvider);
      if (result.user) {
        setLoading(true);
        await syncUserProfile(result.user);
        setLoading(false);
      }
    } catch (err) {
      setAuthError(formatFirebaseAuthError(err));
    }
  }, [syncUserProfile]);

  const refreshAuthRole = useCallback(async () => {
    if (!auth.currentUser) return;
    setLoading(true);
    setAuthError('');
    await syncUserProfile(auth.currentUser);
    setLoading(false);
  }, [syncUserProfile]);

  const signOut = useCallback(async () => {
    setAuthError('');
    await firebaseSignOut(auth);
    setIdToken(null);
    setRole(null);
  }, []);

  const getFreshToken = useCallback(async (): Promise<string | null> => {
    if (!auth.currentUser) return null;
    try {
      const token = await auth.currentUser.getIdToken();
      setIdToken(token);
      return token;
    } catch {
      return null;
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        idToken,
        role,
        loading,
        authError,
        signInWithGoogle,
        signOut,
        refreshAuthRole,
        getFreshToken,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return ctx;
}
