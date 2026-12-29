import type { Role } from "@prisma/client";
import jwt from "jsonwebtoken";
import { TOKEN_EXPIRES_IN, getJwtSecret } from "../config/auth.js";
import { findMemberByEmail, findMemberById } from "../repositories/memberRepository.js";
import type { AuthPayload } from "../types/auth.js";
import { verifyPassword } from "./passwordService.js";

export interface PublicMember {
  id: string;
  name: string;
  email: string;
  role: Role;
}

export interface LoginResult {
  token: string;
  member: PublicMember;
}

function isRole(value: unknown): value is Role {
  return value === "trainer" || value === "member";
}

export function toPublicMember(member: PublicMember): PublicMember {
  return {
    id: member.id,
    name: member.name,
    email: member.email,
    role: member.role,
  };
}

export function signAuthToken(payload: AuthPayload): string {
  return jwt.sign(payload, getJwtSecret(), {
    algorithm: "HS256",
    expiresIn: TOKEN_EXPIRES_IN,
  });
}

export function verifyAuthToken(token: string): AuthPayload {
  const decoded = jwt.verify(token, getJwtSecret(), { algorithms: ["HS256"] });

  if (
    typeof decoded === "string" ||
    typeof decoded.memberId !== "string" ||
    typeof decoded.email !== "string" ||
    !isRole(decoded.role)
  ) {
    throw new Error("Invalid token payload");
  }

  return { memberId: decoded.memberId, email: decoded.email, role: decoded.role };
}

export async function authenticateMember(email: string, password: string): Promise<LoginResult | null> {
  const member = await findMemberByEmail(email.trim().toLowerCase());

  if (!member || !(await verifyPassword(password, member.passwordHash))) {
    return null;
  }

  return {
    token: signAuthToken({ memberId: member.id, email: member.email, role: member.role }),
    member: toPublicMember(member),
  };
}

export async function getMemberProfile(memberId: string): Promise<PublicMember | null> {
  const member = await findMemberById(memberId);
  return member ? toPublicMember(member) : null;
}
