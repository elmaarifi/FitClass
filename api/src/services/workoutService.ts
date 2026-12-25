import { findWorkouts } from "../repositories/workoutRepository.js";

export async function getWorkouts() {
  const workouts = await findWorkouts();

  return workouts.map((workout) => ({
    id: workout.id,
    name: workout.name,
    durationMinutes: workout.durationMinutes,
    exercises: workout.exercises.map((exercise) => ({
      id: exercise.id,
      name: exercise.name,
      sets: exercise.sets,
      repetitions: exercise.repetitions,
    })),
  }));
}
