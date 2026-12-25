import type { RequestHandler } from "express";
import { getWorkouts } from "../services/workoutService.js";

export const listWorkouts: RequestHandler = async (_request, response) => {
  const workouts = await getWorkouts();
  response.json(workouts);
};
