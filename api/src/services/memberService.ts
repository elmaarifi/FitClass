import { createMember, findMemberByEmail, listMembers } from "../repositories/memberRepository.js";
import { toPublicMember } from "./authService.js";
import { hashPassword } from "./passwordService.js";

export class MemberAlreadyExistsError extends Error {
  constructor() {
    super("A member with this email already exists.");
    this.name = "MemberAlreadyExistsError";
  }
}

export async function getMembers() {
  const members = await listMembers();
  return members.map(toPublicMember);
}

export async function createMemberAccount(input: { name: string; email: string; password: string }) {
  const email = input.email.trim().toLowerCase();

  if (await findMemberByEmail(email)) {
    throw new MemberAlreadyExistsError();
  }

  const passwordHash = await hashPassword(input.password);

  try {
    // New accounts are always members; roles are never accepted from the client.
    const member = await createMember({
      name: input.name.trim(),
      email,
      passwordHash,
      role: "member",
    });
    return toPublicMember(member);
  } catch (error: unknown) {
    if (error instanceof Error && "code" in error && error.code === "P2002") {
      throw new MemberAlreadyExistsError();
    }
    throw error;
  }
}
