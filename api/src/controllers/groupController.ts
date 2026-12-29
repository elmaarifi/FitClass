import type { RequestHandler } from "express";
import {
  GroupMembershipNotFoundError,
  GroupNotFoundError,
  InvalidGroupMembersError,
  MemberInAnotherGroupError,
  addMembersToGroup,
  createGroupForTrainer,
  getGroupForUser,
  getGroupsForUser,
  removeMemberFromGroup,
} from "../services/groupService.js";

const MAX_GROUP_NAME_LENGTH = 80;
const MAX_MEMBER_IDS_PER_REQUEST = 500;

function isValidName(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0 && value.trim().length <= MAX_GROUP_NAME_LENGTH;
}

function isStringIdArray(value: unknown): value is string[] {
  return Array.isArray(value)
    && value.length <= MAX_MEMBER_IDS_PER_REQUEST
    && value.every((item) => typeof item === "string" && item.trim().length > 0);
}

export const listGroups: RequestHandler = async (request, response) => {
  const auth = request.auth;

  if (!auth) {
    response.status(401).json({ error: "Authorization token required" });
    return;
  }

  response.json(await getGroupsForUser(auth.memberId, auth.role));
};

export const getGroupById: RequestHandler = async (request, response) => {
  const auth = request.auth;
  const { id } = request.params;

  if (!auth) {
    response.status(401).json({ error: "Authorization token required" });
    return;
  }

  if (typeof id !== "string" || !id.trim()) {
    response.status(404).json({ error: "Group not found" });
    return;
  }

  const group = await getGroupForUser(id, auth.memberId, auth.role);

  if (!group) {
    response.status(404).json({ error: "Group not found" });
    return;
  }

  response.json(group);
};

export const createGroup: RequestHandler = async (request, response) => {
  const auth = request.auth;
  const body = request.body ?? {};
  const { name, memberIds } = body;

  if (!auth) {
    response.status(401).json({ error: "Authorization token required" });
    return;
  }

  if (!isValidName(name) || (memberIds !== undefined && !isStringIdArray(memberIds))) {
    response.status(400).json({
      error: "A group name (1-80 characters) and an optional array of memberIds are required",
    });
    return;
  }

  try {
    const group = await createGroupForTrainer(auth.memberId, { name, memberIds });
    response.status(201).json(group);
  } catch (error: unknown) {
    if (error instanceof InvalidGroupMembersError) {
      response.status(400).json({ error: error.message });
      return;
    }
    if (error instanceof MemberInAnotherGroupError) {
      response.status(409).json({ error: error.message });
      return;
    }
    throw error;
  }
};

export const addMembers: RequestHandler = async (request, response) => {
  const auth = request.auth;
  const { id } = request.params;
  const { memberIds } = request.body ?? {};

  if (!auth) {
    response.status(401).json({ error: "Authorization token required" });
    return;
  }

  if (typeof id !== "string" || !id.trim()) {
    response.status(404).json({ error: "Group not found" });
    return;
  }

  if (!isStringIdArray(memberIds) || memberIds.length === 0) {
    response.status(400).json({ error: "memberIds must be a non-empty array of strings" });
    return;
  }

  try {
    const group = await addMembersToGroup(id, auth.memberId, memberIds);
    response.json(group);
  } catch (error: unknown) {
    if (error instanceof GroupNotFoundError) {
      response.status(404).json({ error: "Group not found" });
      return;
    }
    if (error instanceof InvalidGroupMembersError) {
      response.status(400).json({ error: error.message });
      return;
    }
    if (error instanceof MemberInAnotherGroupError) {
      response.status(409).json({ error: error.message });
      return;
    }
    throw error;
  }
};

export const removeMember: RequestHandler = async (request, response) => {
  const auth = request.auth;
  const { id, memberId } = request.params;

  if (!auth) {
    response.status(401).json({ error: "Authorization token required" });
    return;
  }

  if (typeof id !== "string" || !id.trim() || typeof memberId !== "string" || !memberId.trim()) {
    response.status(404).json({ error: "Group or membership not found" });
    return;
  }

  try {
    const group = await removeMemberFromGroup(id, memberId, auth.memberId);
    response.json(group);
  } catch (error: unknown) {
    if (error instanceof GroupNotFoundError || error instanceof GroupMembershipNotFoundError) {
      response.status(404).json({ error: error.message });
      return;
    }
    throw error;
  }
};
