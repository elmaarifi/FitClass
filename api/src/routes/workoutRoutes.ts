import { Router } from "express";
import { listWorkouts } from "../controllers/workoutController.js";

export const workoutRoutes = Router();

workoutRoutes.get("/", listWorkouts);
