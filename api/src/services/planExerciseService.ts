import type { PlanExerciseStatus, Role } from "@prisma/client";
import { database } from "../db.js";
import { toPublicMember, type PublicMember } from "./authService.js";
import {
  createPlanExerciseInTransaction,
  deletePlanExerciseInTransaction,
  findMemberInGroup,
  findOwnedPlanExerciseById,
  findOwnedPlanForExercises,
  findPlanExercises,
  findVisiblePlanExerciseById,
  findVisiblePlanForExercises,
  updatePlanExerciseInTransaction,
  type PlanExerciseWithRelations,
} from "../repositories/planExerciseRepository.js";

export const PLAN_EXERCISE_STATUSES = ["To do", "In progress", "Done"] as const;
export type PlanExerciseStatusApi = (typeof PLAN_EXERCISE_STATUSES)[number];

const STATUS_TO_API: Record<PlanExerciseStatus, PlanExerciseStatusApi> = {
  TO_DO: "To do",
  IN_PROGRESS: "In progress",
  DONE: "Done",
};

const STATUS_FROM_API: Record<PlanExerciseStatusApi, PlanExerciseStatus> = {
  "To do": "TO_DO",
  "In progress": "IN_PROGRESS",
  "Done": "DONE",
};

export function isPlanExerciseStatus(value: unknown): value is PlanExerciseStatusApi {
  return typeof value === "string" && (PLAN_EXERCISE_STATUSES as readonly string[]).includes(value);
}

export function toPlanExerciseStatus(value: PlanExerciseStatusApi): PlanExerciseStatus {
  return STATUS_FROM_API[value];
}

export interface PlanExerciseResponse {
  id: string;
  title: string;
  notes: string | null;
  status: PlanExerciseStatusApi;
  planId: string;
  assignedMemberId: string | null;
  createdAt: Date;
  updatedAt: Date;
  plan: {
    id: string;
    title: string;
    groupId: string;
  };
  assignedMember: PublicMember | null;
}

export interface PlanExerciseInput {
  title: string;
  notes?: string | null;
  status: PlanExerciseStatusApi;
  assignedMemberId?: string | null;
}

export class PlanNotFoundError extends Error {
  constructor() {
    super("Training plan not found.");
    this.name = "PlanNotFoundError";
  }
}

export class PlanExerciseNotFoundError extends Error {
  constructor() {
    super("Plan exercise not found.");
    this.name = "PlanExerciseNotFoundError";
  }
}

export class AssignedMemberInvalidError extends Error {
  constructor() {
    super("assignedMemberId must belong to a member in this training plan's group.");
    this.name = "AssignedMemberInvalidError";
  }
}

function toPlanExerciseResponse(exercise: PlanExerciseWithRelations): PlanExerciseResponse {
  return {
    id: exercise.id,
    title: exercise.title,
    notes: exercise.notes,
    status: STATUS_TO_API[exercise.status],
    planId: exercise.planId,
    assignedMemberId: exercise.assignedMemberId,
    createdAt: exercise.createdAt,
    updatedAt: exercise.updatedAt,
    plan: {
      id: exercise.plan.id,
      title: exercise.plan.title,
      groupId: exercise.plan.groupId,
    },
    assignedMember: exercise.assignedMember ? toPublicMember(exercise.assignedMember) : null,
  };
}

function normalizeTitle(title: string): string {
  return title.trim();
}

function normalizeNotes(notes: string | null | undefined): string | null {
  if (notes === undefined || notes === null) return null;
  const trimmed = notes.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function normalizeAssignedMemberId(value: string | null | undefined): string | null {
  if (value === undefined || value === null) return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

export async function getPlanExercisesForUser(
  planId: string,
  userId: string,
  role: Role,
): Promise<PlanExerciseResponse[]> {
  const plan = await findVisiblePlanForExercises(planId, userId, role);
  if (!plan) {
    throw new PlanNotFoundError();
  }

  const exercises = await findPlanExercises(plan.id);
  return exercises.map(toPlanExerciseResponse);
}

export async function getPlanExerciseForUser(
  exerciseId: string,
  userId: string,
  role: Role,
): Promise<PlanExerciseResponse | null> {
  const exercise = await findVisiblePlanExerciseById(exerciseId, userId, role);
  return exercise ? toPlanExerciseResponse(exercise) : null;
}

export async function createPlanExerciseForTrainer(
  planId: string,
  trainerId: string,
  input: PlanExerciseInput,
): Promise<PlanExerciseResponse> {
  const title = normalizeTitle(input.title);
  const notes = normalizeNotes(input.notes);
  const status = toPlanExerciseStatus(input.status);
  const assignedMemberId = normalizeAssignedMemberId(input.assignedMemberId);

  return database.$transaction(async (transaction) => {
    // Unknown plans and plans owned by another trainer fail identically so ownership cannot be probed.
    const plan = await findOwnedPlanForExercises(transaction, planId, trainerId);
    if (!plan) {
      throw new PlanNotFoundError();
    }

    if (assignedMemberId) {
      const member = await findMemberInGroup(transaction, assignedMemberId, plan.groupId);
      if (!member) {
        throw new AssignedMemberInvalidError();
      }
    }

    const created = await createPlanExerciseInTransaction(transaction, {
      title,
      notes,
      status,
      planId: plan.id,
      assignedMemberId,
    });

    return toPlanExerciseResponse(created);
  });
}

export async function updatePlanExerciseForTrainer(
  exerciseId: string,
  trainerId: string,
  input: PlanExerciseInput,
): Promise<PlanExerciseResponse> {
  const title = normalizeTitle(input.title);
  const notes = normalizeNotes(input.notes);
  const status = toPlanExerciseStatus(input.status);
  const assignedMemberId = normalizeAssignedMemberId(input.assignedMemberId);

  return database.$transaction(async (transaction) => {
    // Unknown exercises and exercises owned by another trainer fail identically so ownership cannot be probed.
    const existing = await findOwnedPlanExerciseById(transaction, exerciseId, trainerId);
    if (!existing) {
      throw new PlanExerciseNotFoundError();
    }

    if (assignedMemberId) {
      const member = await findMemberInGroup(transaction, assignedMemberId, existing.plan.groupId);
      if (!member) {
        throw new AssignedMemberInvalidError();
      }
    }

    const updated = await updatePlanExerciseInTransaction(transaction, existing.id, {
      title,
      notes,
      status,
      assignedMemberId,
    });

    return toPlanExerciseResponse(updated);
  });
}

export async function deletePlanExerciseForTrainer(
  exerciseId: string,
  trainerId: string,
): Promise<void> {
  await database.$transaction(async (transaction) => {
    // Unknown exercises and exercises owned by another trainer fail identically so ownership cannot be probed.
    const existing = await findOwnedPlanExerciseById(transaction, exerciseId, trainerId);
    if (!existing) {
      throw new PlanExerciseNotFoundError();
    }

    await deletePlanExerciseInTransaction(transaction, existing.id);
  });
}
