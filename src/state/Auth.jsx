import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { DEMO_USERS, findUser, publicUser } from '@/data/users';

const AuthContext = createContext(null);
const STORAGE_KEY = 'wintershield-session-v1';

function readSession() {
  try {
    return publicUser(findUser(localStorage.getItem(STORAGE_KEY)));
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readSession);

  const signIn = useCallback((email, password) => {
    const match = DEMO_USERS.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
    if (!match || match.password !== password) {
      return { error: 'Email or password is incorrect. Use one of the demo accounts.' };
    }
    localStorage.setItem(STORAGE_KEY, match.id);
    const signedIn = publicUser(match);
    setUser(signedIn);
    return { user: signedIn };
  }, []);

  const signOut = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setUser(null);
  }, []);

  const value = useMemo(() => ({ user, signIn, signOut }), [user, signIn, signOut]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
