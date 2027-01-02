import type { RequestHandler } from "express";
import {
  AssignedMemberInvalidError,
  createPlanExerciseForTrainer,
  deletePlanExerciseForTrainer,
  getPlanExerciseForUser,
  getPlanExercisesForUser,
  isPlanExerciseStatus,
  PlanExerciseNotFoundError,
  PlanNotFoundError,
  updatePlanExerciseForTrainer,
} from "../services/planExerciseService.js";

const MAX_TITLE_LENGTH = 120;
const MAX_NOTES_LENGTH = 2000;

function isValidTitle(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0 && value.trim().length <= MAX_TITLE_LENGTH;
}

function isValidNotes(value: unknown): value is string | null | undefined {
  if (value === undefined || value === null) return true;
  return typeof value === "string" && value.length <= MAX_NOTES_LENGTH;
}

function isValidAssignedMemberId(value: unknown): value is string | null | undefined {
  if (value === undefined || value === null) return true;
  return typeof value === "string" && value.trim().length > 0;
}

function parseExerciseInput(body: unknown):
  | { ok: true; value: { title: string; notes?: string | null; status: "To do" | "In progress" | "Done"; assignedMemberId?: string | null } }
  | { ok: false; error: string } {
  const data = (body ?? {}) as Record<string, unknown>;
  const { title, notes, status, assignedMemberId } = data;

  if (!isValidTitle(title) || !isValidNotes(notes) || !isPlanExerciseStatus(status) || !isValidAssignedMemberId(assignedMemberId)) {
    return {
      ok: false,
      error:
        "A title (1-120 characters), a valid status (To do, In progress, Done), optional notes (up to 2000 characters), and an optional assignedMemberId are required",
    };
  }

  return {
    ok: true,
    value: {
      title,
      notes: notes as string | null | undefined,
      status,
      assignedMemberId: assignedMemberId as string | null | undefined,
    },
  };
}

export const listPlanExercises: RequestHandler = async (request, response) => {
  const auth = request.auth;
  const { planId } = request.params;

  if (!auth) {
    response.status(401).json({ error: "Authorization token required" });
    return;
  }

  if (typeof planId !== "string" || !planId.trim()) {
    response.status(404).json({ error: "Training plan not found" });
    return;
  }

  try {
    const exercises = await getPlanExercisesForUser(planId, auth.memberId, auth.role);
    response.json(exercises);
  } catch (error: unknown) {
    if (error instanceof PlanNotFoundError) {
      response.status(404).json({ error: "Training plan not found" });
      return;
    }
    throw error;
  }
};

export const getPlanExerciseById: RequestHandler = async (request, response) => {
  const auth = request.auth;
  const { id } = request.params;

  if (!auth) {
    response.status(401).json({ error: "Authorization token required" });
    return;
  }

  if (typeof id !== "string" || !id.trim()) {
    response.status(404).json({ error: "Plan exercise not found" });
    return;
  }

  const exercise = await getPlanExerciseForUser(id, auth.memberId, auth.role);

  if (!exercise) {
    response.status(404).json({ error: "Plan exercise not found" });
    return;
  }

  response.json(exercise);
};

export const createPlanExercise: RequestHandler = async (request, response) => {
  const auth = request.auth;
  const { planId } = request.params;

  if (!auth) {
    response.status(401).json({ error: "Authorization token required" });
    return;
  }

  if (typeof planId !== "string" || !planId.trim()) {
    response.status(404).json({ error: "Training plan not found" });
    return;
  }

  const parsed = parseExerciseInput(request.body);
  if (!parsed.ok) {
    response.status(400).json({ error: parsed.error });
    return;
  }

  try {
    const exercise = await createPlanExerciseForTrainer(planId, auth.memberId, parsed.value);
    response.status(201).json(exercise);
  } catch (error: unknown) {
    if (error instanceof PlanNotFoundError) {
      response.status(404).json({ error: "Training plan not found" });
      return;
    }
    if (error instanceof AssignedMemberInvalidError) {
      response.status(400).json({ error: error.message });
      return;
    }
    throw error;
  }
};

export const updatePlanExercise: RequestHandler = async (request, response) => {
  const auth = request.auth;
  const { id } = request.params;

  if (!auth) {
    response.status(401).json({ error: "Authorization token required" });
    return;
  }

  if (typeof id !== "string" || !id.trim()) {
    response.status(404).json({ error: "Plan exercise not found" });
    return;
  }

  const parsed = parseExerciseInput(request.body);
  if (!parsed.ok) {
    response.status(400).json({ error: parsed.error });
    return;
  }

  try {
    const exercise = await updatePlanExerciseForTrainer(id, auth.memberId, parsed.value);
    response.json(exercise);
  } catch (error: unknown) {
    if (error instanceof PlanExerciseNotFoundError) {
      response.status(404).json({ error: "Plan exercise not found" });
      return;
    }
    if (error instanceof AssignedMemberInvalidError) {
      response.status(400).json({ error: error.message });
      return;
    }
    throw error;
  }
};

export const deletePlanExercise: RequestHandler = async (request, response) => {
  const auth = request.auth;
  const { id } = request.params;

  if (!auth) {
    response.status(401).json({ error: "Authorization token required" });
    return;
  }

  if (typeof id !== "string" || !id.trim()) {
    response.status(404).json({ error: "Plan exercise not found" });
    return;
  }

  try {
    await deletePlanExerciseForTrainer(id, auth.memberId);
    response.status(204).send();
  } catch (error: unknown) {
    if (error instanceof PlanExerciseNotFoundError) {
      response.status(404).json({ error: "Plan exercise not found" });
      return;
    }
    throw error;
  }
};
