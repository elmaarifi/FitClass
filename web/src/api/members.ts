import { isAuthMember } from "../auth/session";
import type { AuthMember } from "../types";
import { ApiError } from "./auth";
import { apiFetch } from "./client";

export interface CreateMemberInput {
  name: string;
  email: string;
  password: string;
}

export async function fetchMembers(signal?: AbortSignal): Promise<AuthMember[]> {
  let response: Response;

  try {
    response = await apiFetch("/members", { signal });
  } catch {
    throw new ApiError("We could not reach FitClass. Please try again.", 0);
  }

  if (response.status === 401) {
    throw new ApiError("Your session has expired. Please sign in again.", 401);
  }

  if (response.status === 403) {
    throw new ApiError("You do not have permission to view members.", 403);
  }

  if (!response.ok) {
    throw new ApiError("Could not load members. Please try again.", response.status);
  }

  const data: unknown = await response.json();
  if (!Array.isArray(data) || !data.every(isAuthMember)) {
    throw new ApiError("The API returned an invalid member list.", response.status);
  }

  return data;
}

export async function createMemberAccount(input: CreateMemberInput): Promise<AuthMember> {
  let response: Response;

  try {
    response = await apiFetch("/members", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
  } catch {
    throw new ApiError("We could not reach FitClass. Please try again.", 0);
  }

  if (response.status === 401) {
    throw new ApiError("Your session has expired. Please sign in again.", 401);
  }

  if (response.status === 403) {
    throw new ApiError("You do not have permission to create members.", 403);
  }

  if (response.status === 409) {
    throw new ApiError("A member with this email already exists.", 409);
  }

  if (response.status === 400) {
    throw new ApiError("Please check the name, email, and password (at least 8 characters).", 400);
  }

  if (!response.ok) {
    throw new ApiError("Could not create the member. Please try again.", response.status);
  }

  const data: unknown = await response.json();
  if (!isAuthMember(data)) {
    throw new ApiError("The API returned an invalid member.", response.status);
  }

  return data;
}
