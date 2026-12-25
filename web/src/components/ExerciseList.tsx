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
      <p className="mb-6 text-sm leading-6 text-sage-700" aria-live="polite">
        {workout.name} includes {exerciseCount} {exerciseWord} and takes {workout.durationMinutes} minutes.
      </p>

      <div className="mb-2 flex items-baseline justify-between gap-4">
        <h3 className="text-base font-semibold text-sage-900">Today's exercises</h3>
        <span className="text-xs text-muted">{exerciseCount} {moveWord}</span>
      </div>

      <ol className="m-0 list-none p-0" aria-label="Workout exercises" aria-live="polite">
        {workout.exercises.map((exercise, index) => {
          const prescription = exercise.sets !== null && exercise.repetitions !== null
            ? `${exercise.sets} × ${exercise.repetitions}`
            : exercise.sets !== null ? `${exercise.sets} sets`
            : exercise.repetitions !== null ? `${exercise.repetitions} reps` : "";

          return (
            <li key={exercise.id} className="grid min-h-12 grid-cols-[1.5rem_minmax(0,1fr)_auto] items-center gap-2 border-b border-beige/80 text-sm sm:grid-cols-[2rem_minmax(0,1fr)_auto] sm:gap-3">
              <span className="font-display text-xs text-sage-700">{String(index + 1).padStart(2, "0")}</span>
              <span className="text-ink">{exercise.name}</span>
              <span className="text-right text-xs text-muted">{prescription}</span>
            </li>
          );
        })}
      </ol>
    </>
  );
}
