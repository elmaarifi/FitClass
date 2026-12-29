import type { Role } from "@prisma/client";

export interface AuthPayload {
  memberId: string;
  email: string;
  role: Role;
}
