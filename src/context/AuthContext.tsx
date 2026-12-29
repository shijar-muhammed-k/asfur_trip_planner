import { useState } from 'react';
import type { ReactNode } from 'react';
import { AuthContext } from './auth';
import type { AuthUser } from './auth';

const STORAGE_KEY = 'asfur_auth_user';

function readStoredUser(): AuthUser | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<AuthUser>;
    if (typeof parsed.name === 'string' && typeof parsed.email === 'string') {
      return {
        name: parsed.name,
        email: parsed.email,
        phone: typeof parsed.phone === 'string' ? parsed.phone : undefined,
      };
    }
    return null;
  } catch {
    return null;
  }
}

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<AuthUser | null>(readStoredUser);

  const login = (nextUser: AuthUser) => {
    setUser(nextUser);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextUser));
    } catch {
      // Ignore storage quota/availability errors
    }
  };

  const logout = () => {
    setUser(null);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
