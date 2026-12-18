import type { Exercise, Workout } from "../types";

const exampleExercises: Exercise[] = [
  { name: "Bodyweight squats", sets: 3, reps: 12 },
  { name: "Glute bridges", sets: 3, reps: 15 },
  { name: "Standing lunges", sets: 3, reps: 10 },
  { name: "Bird-dog holds", sets: 3, reps: 8 },
];

export const initialWorkout: Workout = {
  name: "Strength & Balance",
  durationMinutes: 35,
  exercises: exampleExercises,
};
