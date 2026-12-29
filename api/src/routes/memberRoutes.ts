import { Router } from "express";
import { createMember, listMembers } from "../controllers/memberController.js";
import { requireAuth } from "../middleware/requireAuth.js";
import { requireRole } from "../middleware/requireRole.js";

export const memberRoutes = Router();

memberRoutes.use(requireAuth);
memberRoutes.use(requireRole("trainer"));

memberRoutes.get("/", listMembers);
memberRoutes.post("/", createMember);
