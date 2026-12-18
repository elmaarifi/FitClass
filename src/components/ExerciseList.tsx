import type { Workout } from "../types";

interface ExerciseListProps {
  workout: Workout;
}

export function ExerciseList({ workout }: ExerciseListProps) {
  const exerciseCount = workout.exercises.length;
  const exerciseWord = exerciseCount === 1 ? "exercise" : "exercises";
  const moveWord = exerciseCount === 1 ? "move" : "moves";

  return (
    <>
      <p className="workout-summary" aria-live="polite">
        {workout.name} includes {exerciseCount} {exerciseWord} and takes {workout.durationMinutes} minutes.
      </p>

      <div className="exercise-heading">
        <h3>Today's exercises</h3>
        <span>{exerciseCount} {moveWord}</span>
      </div>

      <ol className="exercise-list" aria-label="Workout exercises" aria-live="polite">
        {workout.exercises.map((exercise, index) => {
          const prescription = exercise.sets !== undefined && exercise.reps !== undefined
            ? `${exercise.sets} × ${exercise.reps}`
            : "Added";

          return (
            <li key={`${exercise.name}-${index}`}>
              <span className="exercise-number">{String(index + 1).padStart(2, "0")}</span>
              <span>{exercise.name}</span>
              <span className="exercise-time">{prescription}</span>
            </li>
          );
        })}
      </ol>
    </>
  );
}
