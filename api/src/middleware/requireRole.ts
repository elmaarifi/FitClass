import type { Role } from "@prisma/client";
import type { RequestHandler } from "express";
import { findMemberById } from "../repositories/memberRepository.js";

export function requireRole(...allowedRoles: Role[]): RequestHandler {
  return async (request, response, next) => {
    const auth = request.auth;

    if (!auth) {
      response.status(401).json({ error: "Authorization token required" });
      return;
    }

    try {
      const member = await findMemberById(auth.memberId);

      if (!member) {
        response.status(401).json({ error: "Member not found" });
        return;
      }

      // The database role is authoritative; roles in requests or stale tokens are ignored.
      request.auth = { ...auth, role: member.role };

      if (!allowedRoles.includes(member.role)) {
        response.status(403).json({ error: "You do not have permission to perform this action" });
        return;
      }

      next();
    } catch (error: unknown) {
      next(error);
    }
  };
}
