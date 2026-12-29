import { useState } from "react";
import type { Exercise } from "../types";
import { WorkoutCard } from "../components/WorkoutCard";
import { WorkoutIntro } from "../components/WorkoutIntro";
import { WorkoutQueryMessage } from "../components/WorkoutQueryMessage";
import { useWorkouts } from "../hooks/useWorkouts";

export function WorkoutsPage() {
  const query = useWorkouts();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [localExercises, setLocalExercises] = useState<Record<string, Exercise[]>>({});
  const selectedWorkout = query.data?.find((workout) => workout.id === selectedId) ?? query.data?.[0];

  function addLocalExercise(workoutId: string, name: string): void {
    setLocalExercises((current) => {
      const exercises = current[workoutId] ?? [];
      return {
        ...current,
        [workoutId]: [...exercises, { id: `local-${exercises.length}`, name, sets: null, repetitions: null }],
      };
    });
  }

  return (
    <section className="space-y-8 py-10 sm:py-14" aria-labelledby="page-title">
      <WorkoutIntro />
      {query.isPending ? <WorkoutQueryMessage state="loading" />
        : query.isError ? <WorkoutQueryMessage state="error" onRetry={() => { void query.refetch(); }} />
        : query.data.length === 0 ? <WorkoutQueryMessage state="empty" />
        : (
          <div className="workout-workspace">
            <aside className="workout-picker" aria-label="Workout collection">
              <div className="workout-picker-heading">
                <h2>Collection</h2>
                <span>{query.data.length} plans</span>
              </div>
              <div className="workout-picker-list">
                {query.data.map((workout, index) => (
                  <button
                    key={workout.id}
                    type="button"
                    className={`workout-choice ${selectedWorkout?.id === workout.id ? "is-selected" : ""}`}
                    aria-pressed={selectedWorkout?.id === workout.id}
                    onClick={() => setSelectedId(workout.id)}
                  >
                    <span className={`workout-choice-art tone-${index % 3}`} aria-hidden="true">
                      <svg viewBox="0 0 48 48" fill="none">
                        <path d="M5 32c9 0 10-17 20-17s9 17 18 17M5 38c9 0 10-17 20-17s9 17 18 17M5 26c9 0 10-17 20-17s9 17 18 17" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                      </svg>
                    </span>
                    <span className="min-w-0 flex-1 text-left">
                      <span className="workout-choice-name">{workout.name}</span>
                      <span className="workout-choice-meta">
                        {workout.durationMinutes} min · {workout.exercises.length + (localExercises[workout.id]?.length ?? 0)} {(workout.exercises.length + (localExercises[workout.id]?.length ?? 0)) === 1 ? "exercise" : "exercises"}
                      </span>
                    </span>
                    <span className="choice-chevron" aria-hidden="true">›</span>
                  </button>
                ))}
              </div>
            </aside>
            {selectedWorkout && (
              <WorkoutCard
                key={selectedWorkout.id}
                workout={{ ...selectedWorkout, exercises: [...selectedWorkout.exercises, ...(localExercises[selectedWorkout.id] ?? [])] }}
                onAddExercise={(name) => addLocalExercise(selectedWorkout.id, name)}
              />
            )}
          </div>
        )}
    </section>
  );
}
