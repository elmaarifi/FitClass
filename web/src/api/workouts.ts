import type { Exercise, Workout } from "../types";
import { apiFetch } from "./client";

function isExercise(value: unknown): value is Exercise {
  if (typeof value !== "object" || value === null) return false;

  return "id" in value && typeof value.id === "string"
    && "name" in value && typeof value.name === "string"
    && "sets" in value && (value.sets === null || typeof value.sets === "number")
    && "repetitions" in value && (value.repetitions === null || typeof value.repetitions === "number");
}

function isWorkout(value: unknown): value is Workout {
  if (typeof value !== "object" || value === null) return false;

  return "id" in value && typeof value.id === "string"
    && "name" in value && typeof value.name === "string"
    && "durationMinutes" in value && typeof value.durationMinutes === "number"
    && "exercises" in value && Array.isArray(value.exercises) && value.exercises.every(isExercise);
}

export async function fetchWorkouts(signal: AbortSignal): Promise<Workout[]> {
  const response = await apiFetch("/workouts", { signal });
  if (!response.ok) throw new Error(`Could not load workouts (HTTP ${response.status}).`);

  const data: unknown = await response.json();
  if (!Array.isArray(data) || !data.every(isWorkout)) {
    throw new Error("The API returned an invalid workout list.");
  }

  return data;
}
