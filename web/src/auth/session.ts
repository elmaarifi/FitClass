import type { AuthMember, AuthSession } from "../types";

const STORAGE_KEY = "fitclass.auth";

export function isAuthMember(value: unknown): value is AuthMember {
  return typeof value === "object" && value !== null
    && "id" in value && typeof value.id === "string"
    && "name" in value && typeof value.name === "string"
    && "email" in value && typeof value.email === "string"
    && "role" in value && (value.role === "trainer" || value.role === "member");
}

export function isAuthSession(value: unknown): value is AuthSession {
  return typeof value === "object" && value !== null
    && "token" in value && typeof value.token === "string" && value.token.length > 0
    && "member" in value && isAuthMember(value.member);
}

export function readSession(): AuthSession | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;

    const parsed: unknown = JSON.parse(raw);
    if (isAuthSession(parsed)) return parsed;

    window.localStorage.removeItem(STORAGE_KEY);
    return null;
  } catch {
    return null;
  }
}

export function writeSession(session: AuthSession): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
  } catch {
    // Storage may be unavailable; the in-memory context still holds the session.
  }
}

export function clearSession(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Nothing to clear when storage is unavailable.
  }
}
