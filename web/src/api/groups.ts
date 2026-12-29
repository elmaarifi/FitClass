import { isAuthMember } from "../auth/session";
import type { TrainingGroup } from "../types";
import { ApiError } from "./auth";
import { apiFetch } from "./client";

export interface CreateGroupInput {
  name: string;
  memberIds?: string[];
}

function isTrainingGroup(value: unknown): value is TrainingGroup {
  return typeof value === "object" && value !== null
    && "id" in value && typeof value.id === "string"
    && "name" in value && typeof value.name === "string"
    && "trainerId" in value && typeof value.trainerId === "string"
    && "trainer" in value && isAuthMember(value.trainer)
    && "members" in value && Array.isArray(value.members) && value.members.every(isAuthMember);
}

async function toGroupResult(response: Response, invalidMessage: string, forbiddenMessage: string): Promise<TrainingGroup> {
  if (response.status === 401) {
    throw new ApiError("Your session has expired. Please sign in again.", 401);
  }

  if (response.status === 403) {
    throw new ApiError(forbiddenMessage, 403);
  }

  if (response.status === 404) {
    throw new ApiError("This group was not found or you do not have access to it.", 404);
  }

  if (response.status === 409) {
    throw new ApiError("One or more selected members already belong to another trainer's group.", 409);
  }

  if (response.status === 400) {
    throw new ApiError("Please check the group name (1–80 characters) and selected members.", 400);
  }

  if (!response.ok) {
    throw new ApiError(invalidMessage, response.status);
  }

  const data: unknown = await response.json();
  if (!isTrainingGroup(data)) {
    throw new ApiError("The API returned an invalid group.", response.status);
  }

  return data;
}

export async function fetchGroups(signal?: AbortSignal): Promise<TrainingGroup[]> {
  let response: Response;

  try {
    response = await apiFetch("/groups", { signal });
  } catch {
    throw new ApiError("We could not reach FitClass. Please try again.", 0);
  }

  if (response.status === 401) {
    throw new ApiError("Your session has expired. Please sign in again.", 401);
  }

  if (response.status === 403) {
    throw new ApiError("You do not have permission to view training groups.", 403);
  }

  if (!response.ok) {
    throw new ApiError("Could not load training groups. Please try again.", response.status);
  }

  const data: unknown = await response.json();
  if (!Array.isArray(data) || !data.every(isTrainingGroup)) {
    throw new ApiError("The API returned an invalid group list.", response.status);
  }

  return data;
}

export async function fetchGroup(groupId: string, signal?: AbortSignal): Promise<TrainingGroup> {
  let response: Response;

  try {
    response = await apiFetch(`/groups/${encodeURIComponent(groupId)}`, { signal });
  } catch {
    throw new ApiError("We could not reach FitClass. Please try again.", 0);
  }

  return toGroupResult(
    response,
    "Could not load the group. Please try again.",
    "You do not have permission to view this group.",
  );
}

export async function createGroup(input: CreateGroupInput): Promise<TrainingGroup> {
  let response: Response;

  try {
    response = await apiFetch("/groups", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
  } catch {
    throw new ApiError("We could not reach FitClass. Please try again.", 0);
  }

  return toGroupResult(
    response,
    "Could not create the group. Please try again.",
    "Only trainers can create groups.",
  );
}

export async function addGroupMembers(input: { groupId: string; memberIds: string[] }): Promise<TrainingGroup> {
  let response: Response;

  try {
    response = await apiFetch(`/groups/${encodeURIComponent(input.groupId)}/members`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ memberIds: input.memberIds }),
    });
  } catch {
    throw new ApiError("We could not reach FitClass. Please try again.", 0);
  }

  return toGroupResult(
    response,
    "Could not add the selected members. Please try again.",
    "You do not have permission to add members to this group.",
  );
}

export async function removeGroupMember(input: { groupId: string; memberId: string }): Promise<TrainingGroup> {
  let response: Response;

  try {
    response = await apiFetch(
      `/groups/${encodeURIComponent(input.groupId)}/members/${encodeURIComponent(input.memberId)}`,
      { method: "DELETE" },
    );
  } catch {
    throw new ApiError("We could not reach FitClass. Please try again.", 0);
  }

  return toGroupResult(
    response,
    "Could not remove the member from the group. Please try again.",
    "You do not have permission to remove members from this group.",
  );
}
