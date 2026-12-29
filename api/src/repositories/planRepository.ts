import type { Prisma, Role } from "@prisma/client";
import { database } from "../db.js";

// Only public group fields are selected so plan responses never expose password hashes.
export const planRelations = {
  group: { select: { id: true, name: true } },
} satisfies Prisma.TrainingPlanInclude;

export type PlanWithRelations = Prisma.TrainingPlanGetPayload<{ include: typeof planRelations }>;

function visibilityWhere(userId: string, role: Role): Prisma.TrainingPlanWhereInput {
  return role === "trainer"
    ? { group: { trainerId: userId } }
    : { group: { members: { some: { id: userId, role: "member" } } } };
}

export function findPlansForUser(userId: string, role: Role) {
  return database.trainingPlan.findMany({
    where: visibilityWhere(userId, role),
    include: planRelations,
    orderBy: [{ createdAt: "desc" }, { id: "asc" }],
  });
}

export function findVisiblePlanById(id: string, userId: string, role: Role) {
  return database.trainingPlan.findFirst({
    where: { AND: [{ id }, visibilityWhere(userId, role)] },
    include: planRelations,
  });
}

export function createPlanInTransaction(
  transaction: Prisma.TransactionClient,
  data: { title: string; description: string | null; groupId: string },
) {
  return transaction.trainingPlan.create({
    data,
    include: planRelations,
  });
}
