import type { Role } from "@prisma/client";
import { database } from "../db.js";
import { findOwnedGroupOrNull } from "../repositories/groupRepository.js";
import {
  createPlanInTransaction,
  findPlansForUser,
  findVisiblePlanById,
  type PlanWithRelations,
} from "../repositories/planRepository.js";

export interface TrainingPlanResponse {
  id: string;
  title: string;
  description: string | null;
  groupId: string;
  createdAt: Date;
  updatedAt: Date;
  group: {
    id: string;
    name: string;
  };
}

export class PlanGroupNotFoundError extends Error {
  constructor() {
    super("Group not found.");
    this.name = "PlanGroupNotFoundError";
  }
}

function toPlanResponse(plan: PlanWithRelations): TrainingPlanResponse {
  return {
    id: plan.id,
    title: plan.title,
    description: plan.description,
    groupId: plan.groupId,
    createdAt: plan.createdAt,
    updatedAt: plan.updatedAt,
    group: { id: plan.group.id, name: plan.group.name },
  };
}

export async function getPlansForUser(userId: string, role: Role): Promise<TrainingPlanResponse[]> {
  const plans = await findPlansForUser(userId, role);
  return plans.map(toPlanResponse);
}

export async function getPlanForUser(
  planId: string,
  userId: string,
  role: Role,
): Promise<TrainingPlanResponse | null> {
  const plan = await findVisiblePlanById(planId, userId, role);
  return plan ? toPlanResponse(plan) : null;
}

export async function createPlanForTrainer(
  trainerId: string,
  input: { groupId: string; title: string; description?: string },
): Promise<TrainingPlanResponse> {
  const groupId = input.groupId.trim();
  const title = input.title.trim();
  const trimmedDescription = input.description?.trim() ?? "";
  const description = trimmedDescription.length > 0 ? trimmedDescription : null;

  return database.$transaction(async (transaction) => {
    // Unknown groups and groups owned by another trainer both fail identically so ownership cannot be probed.
    const ownedGroup = await findOwnedGroupOrNull(transaction, groupId, trainerId);
    if (!ownedGroup) throw new PlanGroupNotFoundError();

    // groupId is verified to belong to trainerId; trainerId and role from the client are never trusted.
    const created = await createPlanInTransaction(transaction, {
      title,
      description,
      groupId: ownedGroup.id,
    });

    return toPlanResponse(created);
  });
}
