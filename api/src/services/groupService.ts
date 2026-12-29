import type { Prisma, Role } from "@prisma/client";
import { database } from "../db.js";
import {
  assignMembersInTransaction,
  createGroupRecord,
  findCandidateMembers,
  findGroupByIdOrNull,
  findGroupsByTrainer,
  findGroupsForMember,
  findOwnedGroupOrNull,
  findVisibleGroupById,
  groupRelations,
  unassignMemberInTransaction,
  type GroupWithRelations,
} from "../repositories/groupRepository.js";
import { toPublicMember, type PublicMember } from "./authService.js";

export interface TrainingGroupResponse {
  id: string;
  name: string;
  trainerId: string;
  trainer: PublicMember;
  members: PublicMember[];
}

export class GroupNotFoundError extends Error {
  constructor() {
    super("Group not found.");
    this.name = "GroupNotFoundError";
  }
}

export class GroupMembershipNotFoundError extends Error {
  constructor() {
    super("Member is not assigned to this group.");
    this.name = "GroupMembershipNotFoundError";
  }
}

export class InvalidGroupMembersError extends Error {
  constructor() {
    super("Every memberIds entry must be an existing account with the member role.");
    this.name = "InvalidGroupMembersError";
  }
}

export class MemberInAnotherGroupError extends Error {
  constructor() {
    super("One or more selected members already belong to another trainer's group.");
    this.name = "MemberInAnotherGroupError";
  }
}

function toGroupResponse(group: GroupWithRelations): TrainingGroupResponse {
  return {
    id: group.id,
    name: group.name,
    trainerId: group.trainerId,
    trainer: toPublicMember(group.trainer),
    members: group.members.map(toPublicMember),
  };
}

function deduplicateIds(ids: string[]): string[] {
  return Array.from(new Set(ids.map((id) => id.trim()).filter(Boolean)));
}

async function validateAssignableMembers(
  transaction: Prisma.TransactionClient,
  memberIds: string[],
  trainerId: string,
): Promise<void> {
  if (memberIds.length === 0) return;

  const candidates = await findCandidateMembers(transaction, memberIds);

  if (candidates.length !== memberIds.length || candidates.some((candidate) => candidate.role !== "member")) {
    throw new InvalidGroupMembersError();
  }

  const belongsToAnotherTrainer = candidates.some(
    (candidate) => candidate.groupId !== null && candidate.group?.trainerId !== trainerId,
  );

  if (belongsToAnotherTrainer) {
    throw new MemberInAnotherGroupError();
  }
}

async function requireOwnedGroup(
  transaction: Prisma.TransactionClient,
  groupId: string,
  trainerId: string,
): Promise<void> {
  const group = await findOwnedGroupOrNull(transaction, groupId, trainerId);
  if (!group) throw new GroupNotFoundError();
}

export async function getGroupsForUser(userId: string, role: Role): Promise<TrainingGroupResponse[]> {
  const groups = role === "trainer"
    ? await findGroupsByTrainer(userId)
    : await findGroupsForMember(userId);

  return groups.map(toGroupResponse);
}

export async function getGroupForUser(
  groupId: string,
  userId: string,
  role: Role,
): Promise<TrainingGroupResponse | null> {
  const group = await findVisibleGroupById(groupId, userId, role);
  return group ? toGroupResponse(group) : null;
}

export async function createGroupForTrainer(
  trainerId: string,
  input: { name: string; memberIds?: string[] },
): Promise<TrainingGroupResponse> {
  const memberIds = deduplicateIds(input.memberIds ?? []);

  return database.$transaction(async (transaction) => {
    await validateAssignableMembers(transaction, memberIds, trainerId);

    // trainerId always comes from the authenticated trainer, never from the client.
    const group = await createGroupRecord(transaction, {
      name: input.name.trim(),
      trainerId,
    });

    if (memberIds.length > 0) {
      const updated = await assignMembersInTransaction(transaction, memberIds, group.id, trainerId);
      if (updated.count !== memberIds.length) {
        throw new MemberInAnotherGroupError();
      }
    }

    const created = await transaction.trainingGroup.findUniqueOrThrow({
      where: { id: group.id },
      include: groupRelations,
    });

    return toGroupResponse(created);
  });
}

export async function addMembersToGroup(
  groupId: string,
  trainerId: string,
  rawMemberIds: string[],
): Promise<TrainingGroupResponse> {
  const memberIds = deduplicateIds(rawMemberIds);

  return database.$transaction(async (transaction) => {
    await requireOwnedGroup(transaction, groupId, trainerId);
    await validateAssignableMembers(transaction, memberIds, trainerId);

    const updated = await assignMembersInTransaction(transaction, memberIds, groupId, trainerId);
    if (updated.count !== memberIds.length) {
      throw new MemberInAnotherGroupError();
    }

    const group = await findGroupByIdOrNull(transaction, groupId);
    if (!group) throw new GroupNotFoundError();

    return toGroupResponse(group);
  });
}

export async function removeMemberFromGroup(
  groupId: string,
  memberId: string,
  trainerId: string,
): Promise<TrainingGroupResponse> {
  return database.$transaction(async (transaction) => {
    await requireOwnedGroup(transaction, groupId, trainerId);

    const removed = await unassignMemberInTransaction(transaction, memberId, groupId);
    if (removed.count !== 1) {
      throw new GroupMembershipNotFoundError();
    }

    const group = await findGroupByIdOrNull(transaction, groupId);
    if (!group) throw new GroupNotFoundError();

    return toGroupResponse(group);
  });
}
