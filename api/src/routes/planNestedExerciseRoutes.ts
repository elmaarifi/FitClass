import { Router } from "express";
import { createPlanExercise, listPlanExercises } from "../controllers/planExerciseController.js";
import { requireAuth } from "../middleware/requireAuth.js";
import { requireRole } from "../middleware/requireRole.js";

export const planNestedExerciseRoutes = Router({ mergeParams: true });

planNestedExerciseRoutes.use(requireAuth);

planNestedExerciseRoutes.get("/", requireRole("trainer", "member"), listPlanExercises);
planNestedExerciseRoutes.post("/", requireRole("trainer"), createPlanExercise);
