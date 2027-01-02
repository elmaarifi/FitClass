import type { PlanExerciseStatus, Prisma, Role } from "@prisma/client";
import { database } from "../db.js";

// Only public member fields are selected so exercise responses never expose password hashes.
const assignedMemberSelect = {
  id: true,
  name: true,
  email: true,
  role: true,
} satisfies Prisma.MemberSelect;

export const planExerciseRelations = {
  plan: { select: { id: true, title: true, groupId: true } },
  assignedMember: { select: assignedMemberSelect },
} satisfies Prisma.PlanExerciseInclude;

export type PlanExerciseWithRelations = Prisma.PlanExerciseGetPayload<{
  include: typeof planExerciseRelations;
}>;

function planVisibilityWhere(userId: string, role: Role): Prisma.TrainingPlanWhereInput {
  return role === "trainer"
    ? { group: { trainerId: userId } }
    : { group: { members: { some: { id: userId, role: "member" } } } };
}

export function findVisiblePlanForExercises(planId: string, userId: string, role: Role) {
  return database.trainingPlan.findFirst({
    where: { AND: [{ id: planId }, planVisibilityWhere(userId, role)] },
    select: { id: true, groupId: true, title: true },
  });
}

export function findOwnedPlanForExercises(
  transaction: Prisma.TransactionClient,
  planId: string,
  trainerId: string,
) {
  return transaction.trainingPlan.findFirst({
    where: { id: planId, group: { trainerId } },
    select: { id: true, groupId: true, title: true },
  });
}

export function findPlanExercises(planId: string) {
  return database.planExercise.findMany({
    where: { planId },
    include: planExerciseRelations,
    orderBy: [{ createdAt: "asc" }, { id: "asc" }],
  });
}

export function findVisiblePlanExerciseById(exerciseId: string, userId: string, role: Role) {
  return database.planExercise.findFirst({
    where: {
      AND: [{ id: exerciseId }, { plan: planVisibilityWhere(userId, role) }],
    },
    include: planExerciseRelations,
  });
}

export function findOwnedPlanExerciseById(
  transaction: Prisma.TransactionClient,
  exerciseId: string,
  trainerId: string,
) {
  return transaction.planExercise.findFirst({
    where: { id: exerciseId, plan: { group: { trainerId } } },
    include: planExerciseRelations,
  });
}

export function findMemberInGroup(
  transaction: Prisma.TransactionClient,
  memberId: string,
  groupId: string,
) {
  return transaction.member.findFirst({
    where: { id: memberId, role: "member", groupId },
    select: { id: true },
  });
}

export function createPlanExerciseInTransaction(
  transaction: Prisma.TransactionClient,
  data: {
    title: string;
    notes: string | null;
    status: PlanExerciseStatus;
    planId: string;
    assignedMemberId: string | null;
  },
) {
  return transaction.planExercise.create({
    data,
    include: planExerciseRelations,
  });
}

export function updatePlanExerciseInTransaction(
  transaction: Prisma.TransactionClient,
  exerciseId: string,
  data: {
    title: string;
    notes: string | null;
    status: PlanExerciseStatus;
    assignedMemberId: string | null;
  },
) {
  return transaction.planExercise.update({
    where: { id: exerciseId },
    data,
    include: planExerciseRelations,
  });
}

export function deletePlanExerciseInTransaction(
  transaction: Prisma.TransactionClient,
  exerciseId: string,
) {
  return transaction.planExercise.delete({
    where: { id: exerciseId },
    select: { id: true },
  });
}
