import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import {
  clearStoredToken,
  getStoredToken,
  setStoredToken,
  USER_STORAGE_KEY,
} from '../api/api';
import { AuthContext } from './auth';
import type { AuthUser, UserRole } from './auth';

function readStoredUser(): AuthUser | null {
  try {
    const raw =
      window.localStorage.getItem(USER_STORAGE_KEY) ??
      window.sessionStorage.getItem(USER_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<AuthUser>;
    if (typeof parsed.name === 'string' && typeof parsed.email === 'string') {
      const role: UserRole | undefined =
        parsed.role === 'customer' || parsed.role === 'provider'
          ? parsed.role
          : undefined;
      return {
        name: parsed.name,
        email: parsed.email,
        phone: typeof parsed.phone === 'string' ? parsed.phone : undefined,
        role,
      };
    }
    return null;
  } catch {
    return null;
  }
}

function writeStoredUser(nextUser: AuthUser, remember: boolean): void {
  try {
    const serialized = JSON.stringify(nextUser);
    if (remember) {
      window.localStorage.setItem(USER_STORAGE_KEY, serialized);
      window.sessionStorage.removeItem(USER_STORAGE_KEY);
    } else {
      window.sessionStorage.setItem(USER_STORAGE_KEY, serialized);
      window.localStorage.removeItem(USER_STORAGE_KEY);
    }
  } catch {
    // Ignore storage quota/availability errors
  }
}

function clearStoredUser(): void {
  try {
    window.localStorage.removeItem(USER_STORAGE_KEY);
    window.sessionStorage.removeItem(USER_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [token, setToken] = useState<string | null>(() => getStoredToken());
  const [user, setUser] = useState<AuthUser | null>(() =>
    getStoredToken() ? readStoredUser() : null,
  );

  // Sync logout if token was cleared outside React (e.g. another tab)
  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key === USER_STORAGE_KEY || event.key === 'asfur_auth_token') {
        const latestToken = getStoredToken();
        setToken(latestToken);
        setUser(latestToken ? readStoredUser() : null);
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const login = (nextUser: AuthUser, nextToken: string, remember = true) => {
    setStoredToken(nextToken, remember);
    writeStoredUser(nextUser, remember);
    setToken(nextToken);
    setUser(nextUser);
  };

  const logout = () => {
    clearStoredToken();
    clearStoredUser();
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: Boolean(user && token),
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
