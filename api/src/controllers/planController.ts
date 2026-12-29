import type { RequestHandler } from "express";
import {
  PlanGroupNotFoundError,
  createPlanForTrainer,
  getPlanForUser,
  getPlansForUser,
} from "../services/planService.js";

const MAX_TITLE_LENGTH = 120;
const MAX_DESCRIPTION_LENGTH = 1000;

function isValidTitle(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0 && value.trim().length <= MAX_TITLE_LENGTH;
}

function isValidDescription(value: unknown): value is string | undefined {
  if (value === undefined) return true;
  return typeof value === "string" && value.trim().length <= MAX_DESCRIPTION_LENGTH;
}

export const listPlans: RequestHandler = async (request, response) => {
  const auth = request.auth;

  if (!auth) {
    response.status(401).json({ error: "Authorization token required" });
    return;
  }

  response.json(await getPlansForUser(auth.memberId, auth.role));
};

export const getPlanById: RequestHandler = async (request, response) => {
  const auth = request.auth;
  const { id } = request.params;

  if (!auth) {
    response.status(401).json({ error: "Authorization token required" });
    return;
  }

  if (typeof id !== "string" || !id.trim()) {
    response.status(404).json({ error: "Training plan not found" });
    return;
  }

  const plan = await getPlanForUser(id, auth.memberId, auth.role);

  if (!plan) {
    response.status(404).json({ error: "Training plan not found" });
    return;
  }

  response.json(plan);
};

export const createPlan: RequestHandler = async (request, response) => {
  const auth = request.auth;
  const body = request.body ?? {};
  const { groupId, title, description } = body;

  if (!auth) {
    response.status(401).json({ error: "Authorization token required" });
    return;
  }

  if (
    typeof groupId !== "string" ||
    !groupId.trim() ||
    !isValidTitle(title) ||
    !isValidDescription(description)
  ) {
    response.status(400).json({
      error: "groupId and a plan title (1-120 characters) are required, with an optional description (up to 1000 characters)",
    });
    return;
  }

  try {
    const plan = await createPlanForTrainer(auth.memberId, { groupId, title, description });
    response.status(201).json(plan);
  } catch (error: unknown) {
    if (error instanceof PlanGroupNotFoundError) {
      response.status(404).json({ error: "Group not found" });
      return;
    }
    throw error;
  }
};
