import { Router } from "express";
import { addMembers, createGroup, getGroupById, listGroups, removeMember } from "../controllers/groupController.js";
import { requireAuth } from "../middleware/requireAuth.js";
import { requireRole } from "../middleware/requireRole.js";

export const groupRoutes = Router();

groupRoutes.use(requireAuth);

groupRoutes.get("/", requireRole("trainer", "member"), listGroups);
groupRoutes.get("/:id", requireRole("trainer", "member"), getGroupById);
groupRoutes.post("/", requireRole("trainer"), createGroup);
groupRoutes.post("/:id/members", requireRole("trainer"), addMembers);
groupRoutes.delete("/:id/members/:memberId", requireRole("trainer"), removeMember);
