import { Router } from "express";
import { deletePlanExercise, getPlanExerciseById, updatePlanExercise } from "../controllers/planExerciseController.js";
import { requireAuth } from "../middleware/requireAuth.js";
import { requireRole } from "../middleware/requireRole.js";

export const planExerciseRoutes = Router();

planExerciseRoutes.use(requireAuth);

planExerciseRoutes.get("/:id", requireRole("trainer", "member"), getPlanExerciseById);
planExerciseRoutes.put("/:id", requireRole("trainer"), updatePlanExercise);
planExerciseRoutes.delete("/:id", requireRole("trainer"), deletePlanExercise);
