import { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";
import { ApiError, fetchAuthenticatedMember, loginRequest } from "../api/auth";
import type { AuthMember, AuthSession } from "../types";
import { clearSession, readSession, writeSession } from "./session";

export interface AuthContextValue {
  session: AuthSession | null;
  member: AuthMember | null;
  token: string | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<AuthSession | null>(() => readSession());

  const logout = useCallback(() => {
    clearSession();
    setSession(null);
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const nextSession = await loginRequest(email, password);
    writeSession(nextSession);
    setSession(nextSession);
  }, []);

  useEffect(() => {
    if (!session?.token) return;

    let active = true;
    const controller = new AbortController();

    void fetchAuthenticatedMember(controller.signal)
      .then((member) => {
        if (active) {
          setSession((current) => (current ? { ...current, member } : null));
        }
      })
      .catch((error: unknown) => {
        if (!active || controller.signal.aborted) return;
        if (error instanceof ApiError && error.status === 401) {
          logout();
        }
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [session?.token, logout]);

  const value: AuthContextValue = {
    session,
    member: session?.member ?? null,
    token: session?.token ?? null,
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuthContext(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider.");
  return context;
}
