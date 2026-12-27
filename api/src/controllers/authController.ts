import type { RequestHandler } from "express";
import { authenticateMember, getMemberProfile } from "../services/authService.js";

export const login: RequestHandler = async (request, response) => {
  const { email, password } = request.body ?? {};

  if (typeof email !== "string" || typeof password !== "string" || !email.trim() || !password) {
    response.status(400).json({ error: "Email and password are required" });
    return;
  }

  const result = await authenticateMember(email, password);

  if (!result) {
    response.status(401).json({ error: "Invalid email or password" });
    return;
  }

  response.json(result);
};

export const getMe: RequestHandler = async (request, response) => {
  const auth = request.auth;

  if (!auth) {
    response.status(401).json({ error: "Authorization token required" });
    return;
  }

  const member = await getMemberProfile(auth.memberId);

  if (!member) {
    response.status(401).json({ error: "Member not found" });
    return;
  }

  response.json(member);
};
