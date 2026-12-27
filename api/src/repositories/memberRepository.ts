import { database } from "../db.js";

export function findMemberByEmail(email: string) {
  return database.member.findUnique({ where: { email } });
}

export function findMemberById(id: string) {
  return database.member.findUnique({ where: { id } });
}
