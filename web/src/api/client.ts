import { readSession } from "../auth/session";

export const apiBaseUrl = (import.meta.env.VITE_API_BASE_URL || "/api").replace(/\/+$/, "");

export interface ApiRequestOptions extends Omit<RequestInit, "headers"> {
  headers?: Record<string, string>;
}

export async function apiFetch(path: string, options: ApiRequestOptions = {}): Promise<Response> {
  const { headers = {}, ...rest } = options;
  const token = readSession()?.token;
  const requestHeaders: Record<string, string> = { ...headers };

  if (token) {
    requestHeaders.Authorization = `Bearer ${token}`;
  }

  return fetch(`${apiBaseUrl}${path}`, { ...rest, headers: requestHeaders });
}
