import type { Role } from "@prisma/client";
import { database } from "../db.js";

export function findMemberByEmail(email: string) {
  return database.member.findUnique({ where: { email } });
}

export function findMemberById(id: string) {
  return database.member.findUnique({ where: { id } });
}

export function listMembers() {
  return database.member.findMany({ orderBy: { name: "asc" } });
}

export function createMember(data: { name: string; email: string; passwordHash: string; role: Role }) {
  return database.member.create({ data });
}
