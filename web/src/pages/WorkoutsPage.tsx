import { useState } from "react";
import type { Exercise } from "../types";
import { WorkoutCard } from "../components/WorkoutCard";
import { WorkoutIntro } from "../components/WorkoutIntro";
import { WorkoutQueryMessage } from "../components/WorkoutQueryMessage";
import { useWorkouts } from "../hooks/useWorkouts";

export function WorkoutsPage() {
  const query = useWorkouts();
  const [localExercises, setLocalExercises] = useState<Record<string, Exercise[]>>({});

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
          <div className="grid items-start gap-6 lg:grid-cols-2">
            {query.data.map((workout) => (
              <WorkoutCard
                key={workout.id}
                workout={{ ...workout, exercises: [...workout.exercises, ...(localExercises[workout.id] ?? [])] }}
                onAddExercise={(name) => addLocalExercise(workout.id, name)}
              />
            ))}
          </div>
        )}
    </section>
  );
}
