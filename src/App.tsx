import { useEffect, useRef, useState } from "react";
import type { Exercise, Workout } from "./types";
import { SiteHeader } from "./components/SiteHeader";
import { WorkoutCard } from "./components/WorkoutCard";
import { WorkoutIntro } from "./components/WorkoutIntro";
import { initialWorkout } from "./data/workout";

function isExercise(value: unknown): value is Exercise {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return false;
  }

  if (!("name" in value) || typeof value.name !== "string" || value.name.trim().length === 0) {
    return false;
  }

  if ("sets" in value && (typeof value.sets !== "number" || !Number.isFinite(value.sets))) {
    return false;
  }

  if ("reps" in value && (typeof value.reps !== "number" || !Number.isFinite(value.reps))) {
    return false;
  }

  return true;
}

function isExerciseList(value: unknown): value is Exercise[] {
  return Array.isArray(value) && value.every(isExercise);
}

function App() {
  const [workout, setWorkout] = useState<Workout>(initialWorkout);
  const [loadError, setLoadError] = useState<string | null>(null);
  const addedExercises = useRef<Exercise[]>([]);

  useEffect(() => {
    let isMounted = true;

    async function loadExercises(): Promise<void> {
      try {
        const response = await fetch("/exercises.json");

        if (!response.ok) {
          throw new Error(`Exercise data request failed with status ${response.status}.`);
        }

        const exercises: unknown = await response.json();

        if (!isExerciseList(exercises)) {
          throw new Error("Exercise data must be a list of named exercises.");
        }

        if (isMounted) {
          setWorkout((currentWorkout) => ({
            ...currentWorkout,
            exercises: [...exercises, ...addedExercises.current],
          }));
          setLoadError(null);
        }
      } catch (error: unknown) {
        if (isMounted) {
          setLoadError("Example exercises could not be loaded. The local workout is still available.");
        }
        console.error("Could not load exercises.json:", error);
      }
    }

    void loadExercises();

    return () => {
      isMounted = false;
    };
  }, []);

  function handleAddExercise(name: string): void {
    const exercise: Exercise = { name };
    addedExercises.current.push(exercise);
    setWorkout((currentWorkout) => ({
      ...currentWorkout,
      exercises: [...currentWorkout.exercises, exercise],
    }));
  }

  return (
    <main className="page-shell">
      <SiteHeader />
      <section className="workout-section" aria-labelledby="page-title">
        <WorkoutIntro />
        <WorkoutCard workout={workout} loadError={loadError} onAddExercise={handleAddExercise} />
      </section>
    </main>
  );
}

export default App;
