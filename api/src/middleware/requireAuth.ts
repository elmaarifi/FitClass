import type { RequestHandler } from "express";
import { verifyAuthToken } from "../services/authService.js";

export const requireAuth: RequestHandler = (request, response, next) => {
  const header = request.get("authorization");

  if (!header) {
    response.status(401).json({ error: "Authorization token required" });
    return;
  }

  const match = /^Bearer\s+(\S+)$/i.exec(header);

  if (!match) {
    response.status(401).json({ error: "Invalid Authorization header" });
    return;
  }

  try {
    request.auth = verifyAuthToken(match[1]);
    next();
  } catch {
    response.status(401).json({ error: "Invalid or expired token" });
  }
};
