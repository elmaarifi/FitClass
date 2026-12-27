import { isAuthMember } from "../auth/session";
import type { AuthMember, AuthSession } from "../types";
import { apiFetch } from "./client";

export class ApiError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

function isLoginResponse(value: unknown): value is AuthSession {
  return typeof value === "object" && value !== null
    && "token" in value && typeof value.token === "string" && value.token.length > 0
    && "member" in value && isAuthMember(value.member);
}

export async function loginRequest(email: string, password: string): Promise<AuthSession> {
  let response: Response;

  try {
    response = await apiFetch("/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: email.trim().toLowerCase(), password }),
    });
  } catch {
    throw new ApiError("We could not reach FitClass. Please try again.", 0);
  }

  if (response.status === 401) {
    throw new ApiError("Invalid email or password.", 401);
  }

  if (!response.ok) {
    throw new ApiError("Sign-in is unavailable right now. Please try again.", response.status);
  }

  let data: unknown;
  try {
    data = await response.json();
  } catch {
    throw new ApiError("The sign-in response could not be read. Please try again.", response.status);
  }

  if (!isLoginResponse(data)) {
    throw new ApiError("The sign-in response was invalid. Please try again.", response.status);
  }

  return data;
}

export async function fetchAuthenticatedMember(signal?: AbortSignal): Promise<AuthMember> {
  let response: Response;

  try {
    response = await apiFetch("/me", { signal });
  } catch {
    throw new ApiError("We could not verify your session. Please try again.", 0);
  }

  if (response.status === 401) {
    throw new ApiError("Your session has expired. Please sign in again.", 401);
  }

  if (!response.ok) {
    throw new ApiError("Could not load your member details.", response.status);
  }

  const data: unknown = await response.json();
  if (!isAuthMember(data)) {
    throw new ApiError("The API returned an invalid member profile.", response.status);
  }

  return data;
}
