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
      <p className="sr-only" aria-live="polite">
        {workout.name} includes {exerciseCount} {exerciseWord} and takes {workout.durationMinutes} minutes.
      </p>

      <div className="exercise-heading">
        <div>
          <p className="eyebrow">MOVEMENT SEQUENCE</p>
          <h3>Exercises</h3>
        </div>
        <span>{exerciseCount} {moveWord}</span>
      </div>

      <ol className="exercise-sequence" aria-label="Workout exercises" aria-live="polite">
        {workout.exercises.map((exercise, index) => {
          const prescription = exercise.sets !== null && exercise.repetitions !== null
            ? `${exercise.sets} × ${exercise.repetitions}`
            : exercise.sets !== null ? `${exercise.sets} sets`
            : exercise.repetitions !== null ? `${exercise.repetitions} reps` : "";

          return (
            <li key={exercise.id} className="exercise-row">
              <span className="exercise-index">{String(index + 1).padStart(2, "0")}</span>
              <span className="exercise-name">{exercise.name}</span>
              {prescription && <span className="exercise-prescription">{prescription}</span>}
            </li>
          );
        })}
      </ol>
    </>
  );
}
