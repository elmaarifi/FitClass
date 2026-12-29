import type { Prisma, Role } from "@prisma/client";
import { database } from "../db.js";

// Explicit relation selection so passwordHash can never be loaded into group responses.
export const groupRelations = {
  trainer: { select: { id: true, name: true, email: true, role: true } },
  members: {
    select: { id: true, name: true, email: true, role: true },
    orderBy: { name: "asc" as const },
  },
} satisfies Prisma.TrainingGroupInclude;

export type GroupWithRelations = Prisma.TrainingGroupGetPayload<{ include: typeof groupRelations }>;

export function findGroupsByTrainer(trainerId: string) {
  return database.trainingGroup.findMany({
    where: { trainerId },
    include: groupRelations,
    orderBy: { name: "asc" },
  });
}

export function findGroupsForMember(memberId: string) {
  return database.trainingGroup.findMany({
    where: { members: { some: { id: memberId, role: "member" } } },
    include: groupRelations,
    orderBy: { name: "asc" },
  });
}

export function findVisibleGroupById(id: string, userId: string, role: Role) {
  const visibilityWhere: Prisma.TrainingGroupWhereInput =
    role === "trainer"
      ? { id, trainerId: userId }
      : { id, members: { some: { id: userId, role: "member" } } };

  return database.trainingGroup.findFirst({
    where: visibilityWhere,
    include: groupRelations,
  });
}

export function findOwnedGroupOrNull(
  transaction: Prisma.TransactionClient,
  groupId: string,
  trainerId: string,
) {
  return transaction.trainingGroup.findFirst({
    where: { id: groupId, trainerId },
    select: { id: true },
  });
}

export function findGroupByIdOrNull(
  transaction: Prisma.TransactionClient,
  groupId: string,
) {
  return transaction.trainingGroup.findUnique({
    where: { id: groupId },
    include: groupRelations,
  });
}

export function findCandidateMembers(
  transaction: Prisma.TransactionClient,
  memberIds: string[],
) {
  return transaction.member.findMany({
    where: { id: { in: memberIds } },
    select: {
      id: true,
      role: true,
      groupId: true,
      group: { select: { trainerId: true } },
    },
  });
}

export function createGroupRecord(
  transaction: Prisma.TransactionClient,
  data: { name: string; trainerId: string },
) {
  return transaction.trainingGroup.create({ data });
}

export function assignMembersInTransaction(
  transaction: Prisma.TransactionClient,
  memberIds: string[],
  groupId: string,
  trainerId: string,
) {
  return transaction.member.updateMany({
    where: {
      id: { in: memberIds },
      role: "member",
      OR: [{ groupId: null }, { group: { trainerId } }],
    },
    data: { groupId },
  });
}

export function unassignMemberInTransaction(
  transaction: Prisma.TransactionClient,
  memberId: string,
  groupId: string,
) {
  return transaction.member.updateMany({
    where: { id: memberId, groupId, role: "member" },
    data: { groupId: null },
  });
}
