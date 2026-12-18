import type { Exercise, Workout } from "../types";

const exampleExercises: Exercise[] = [
  { name: "Bodyweight squats", sets: 3, reps: 12 },
  { name: "Glute bridges", sets: 3, reps: 15 },
  { name: "Standing lunges", sets: 3, reps: 10 },
  { name: "Bird-dog holds", sets: 3, reps: 8 },
];
export const initialWorkout: Workout = {
  id: "strength-balance",
  name: "Strength & Balance",
  durationMinutes: 35,
  focus: "Full body · Strength",
  description: "A steady full-body session to build strength and feel grounded.",
  exercises: exampleExercises,
};

export const additionalWorkouts: Workout[] = [
  {
    id: "morning-mobility",
    name: "Morning Mobility",
    durationMinutes: 20,
    focus: "Mobility · Recovery",
    description: "Gentle stretches and controlled movement to start the day with ease.",
    exercises: [
      { name: "Cat-cow stretches", sets: 2, reps: 10 },
      { name: "World's greatest stretch", sets: 2, reps: 6 },
      { name: "Standing side bends", sets: 2, reps: 8 },
    ],
  },
  {
    id: "low-impact-cardio",
    name: "Low-Impact Cardio",
    durationMinutes: 30,
    focus: "Cardio · Low impact",
    description: "A joint-friendly cardio flow with simple, energising movements.",
    exercises: [
      { name: "Step-back taps", sets: 3, reps: 12 },
      { name: "March and reach", sets: 3, reps: 16 },
      { name: "Standing knee drives", sets: 3, reps: 10 },
    ],
  },
];
