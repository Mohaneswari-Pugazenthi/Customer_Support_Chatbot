import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { authApi } from "@/api/auth";
import {
  AUTH_EXPIRED_EVENT,
  extractErrorMessage,
  getStoredToken,
  setStoredToken,
} from "@/api/client";
import type { LoginPayload, SignupPayload, User } from "@/types";

interface AuthContextValue {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (payload: LoginPayload) => Promise<User>;
  signup: (payload: SignupPayload) => Promise<User>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const USER_KEY = "novamart_user";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => getStoredToken());
  const [user, setUser] = useState<User | null>(() => {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? (JSON.parse(raw) as User) : null;
  });
  // Only truly "loading" while we still have a token but haven't confirmed
  // the session with /auth/me yet.
  const [isLoading, setIsLoading] = useState<boolean>(() => !!getStoredToken());

  const persistSession = useCallback((nextToken: string, nextUser: User) => {
    setStoredToken(nextToken);
    localStorage.setItem(USER_KEY, JSON.stringify(nextUser));
    setToken(nextToken);
    setUser(nextUser);
  }, []);

  const logout = useCallback(() => {
    setStoredToken(null);
    localStorage.removeItem(USER_KEY);
    setToken(null);
    setUser(null);
  }, []);

  const refreshUser = useCallback(async () => {
    if (!getStoredToken()) {
      setIsLoading(false);
      return;
    }
    try {
      const fresh = await authApi.me();
      localStorage.setItem(USER_KEY, JSON.stringify(fresh));
      setUser(fresh);
    } catch {
      logout();
    } finally {
      setIsLoading(false);
    }
  }, [logout]);

  useEffect(() => {
    refreshUser();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const handler = () => logout();
    window.addEventListener(AUTH_EXPIRED_EVENT, handler);
    return () => window.removeEventListener(AUTH_EXPIRED_EVENT, handler);
  }, [logout]);

  const login = useCallback(
    async (payload: LoginPayload) => {
      try {
        const res = await authApi.login(payload);
        persistSession(res.access_token, res.user);
        return res.user;
      } catch (err) {
        throw new Error(extractErrorMessage(err, "Could not sign in. Check your credentials."));
      }
    },
    [persistSession]
  );

  const signup = useCallback(
    async (payload: SignupPayload) => {
      try {
        const res = await authApi.signup(payload);
        persistSession(res.access_token, res.user);
        return res.user;
      } catch (err) {
        throw new Error(extractErrorMessage(err, "Could not create your account."));
      }
    },
    [persistSession]
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      token,
      isLoading,
      isAuthenticated: !!user && !!token,
      login,
      signup,
      logout,
      refreshUser,
    }),
    [user, token, isLoading, login, signup, logout, refreshUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
