import type { RequestHandler } from "express";
import { MemberAlreadyExistsError, createMemberAccount, getMembers } from "../services/memberService.js";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const listMembers: RequestHandler = async (_request, response) => {
  response.json(await getMembers());
};

export const createMember: RequestHandler = async (request, response) => {
  const { name, email, password } = request.body ?? {};

  if (
    typeof name !== "string" || !name.trim() ||
    typeof email !== "string" || !EMAIL_PATTERN.test(email.trim().toLowerCase()) ||
    typeof password !== "string" || password.length < 8
  ) {
    response.status(400).json({ error: "Name, a valid email, and a password of at least 8 characters are required" });
    return;
  }

  try {
    const member = await createMemberAccount({ name, email, password });
    response.status(201).json(member);
  } catch (error: unknown) {
    if (error instanceof MemberAlreadyExistsError) {
      response.status(409).json({ error: error.message });
      return;
    }
    throw error;
  }
};
