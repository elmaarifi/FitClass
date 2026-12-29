import { Router } from "express";
import { createPlan, getPlanById, listPlans } from "../controllers/planController.js";
import { requireAuth } from "../middleware/requireAuth.js";
import { requireRole } from "../middleware/requireRole.js";

export const planRoutes = Router();

planRoutes.use(requireAuth);

planRoutes.get("/", requireRole("trainer", "member"), listPlans);
planRoutes.get("/:id", requireRole("trainer", "member"), getPlanById);
planRoutes.post("/", requireRole("trainer"), createPlan);
