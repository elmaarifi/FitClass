import type { TrainingPlan } from "../types";
import { ApiError } from "./auth";
import { apiFetch } from "./client";

export interface CreatePlanInput {
  groupId: string;
  title: string;
  description?: string;
}

function isTrainingPlan(value: unknown): value is TrainingPlan {
  return typeof value === "object" && value !== null
    && "id" in value && typeof value.id === "string"
    && "title" in value && typeof value.title === "string"
    && "description" in value && (typeof value.description === "string" || value.description === null)
    && "groupId" in value && typeof value.groupId === "string"
    && "createdAt" in value && typeof value.createdAt === "string"
    && "updatedAt" in value && typeof value.updatedAt === "string"
    && "group" in value && typeof value.group === "object" && value.group !== null
    && "id" in value.group && typeof value.group.id === "string"
    && "name" in value.group && typeof value.group.name === "string";
}

async function toPlanResult(response: Response, invalidMessage: string): Promise<TrainingPlan> {
  if (response.status === 401) {
    throw new ApiError("Your session has expired. Please sign in again.", 401);
  }

  if (response.status === 403) {
    throw new ApiError("Only trainers can create training plans.", 403);
  }

  if (response.status === 404) {
    throw new ApiError("This group or plan was not found, or you do not have access to it.", 404);
  }

  if (response.status === 400) {
    throw new ApiError("Please check the plan title (1–120 characters) and description (up to 1,000 characters).", 400);
  }

  if (!response.ok) {
    throw new ApiError(invalidMessage, response.status);
  }

  const data: unknown = await response.json();
  if (!isTrainingPlan(data)) {
    throw new ApiError("The API returned an invalid training plan.", response.status);
  }

  return data;
}

export async function fetchPlans(signal?: AbortSignal): Promise<TrainingPlan[]> {
  let response: Response;

  try {
    response = await apiFetch("/plans", { signal });
  } catch {
    throw new ApiError("We could not reach FitClass. Please try again.", 0);
  }

  if (response.status === 401) {
    throw new ApiError("Your session has expired. Please sign in again.", 401);
  }

  if (response.status === 403) {
    throw new ApiError("You do not have permission to view training plans.", 403);
  }

  if (!response.ok) {
    throw new ApiError("Could not load training plans. Please try again.", response.status);
  }

  const data: unknown = await response.json();
  if (!Array.isArray(data) || !data.every(isTrainingPlan)) {
    throw new ApiError("The API returned an invalid training plan list.", response.status);
  }

  return data;
}

export async function fetchPlan(planId: string, signal?: AbortSignal): Promise<TrainingPlan> {
  let response: Response;

  try {
    response = await apiFetch(`/plans/${encodeURIComponent(planId)}`, { signal });
  } catch {
    throw new ApiError("We could not reach FitClass. Please try again.", 0);
  }

  return toPlanResult(response, "Could not load the training plan. Please try again.");
}

export async function createPlan(input: CreatePlanInput): Promise<TrainingPlan> {
  let response: Response;

  try {
    response = await apiFetch("/plans", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        groupId: input.groupId,
        title: input.title,
        ...(input.description !== undefined ? { description: input.description } : {}),
      }),
    });
  } catch {
    throw new ApiError("We could not reach FitClass. Please try again.", 0);
  }

  return toPlanResult(response, "Could not create the training plan. Please try again.");
}
