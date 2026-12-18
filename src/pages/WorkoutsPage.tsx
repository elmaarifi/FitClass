import type { Workout } from "../types";
import { WorkoutCard } from "../components/WorkoutCard";
import { WorkoutIntro } from "../components/WorkoutIntro";

interface WorkoutsPageProps {
  workout: Workout;
  loadError: string | null;
  onAddExercise: (name: string) => void;
}

export function WorkoutsPage({ workout, loadError, onAddExercise }: WorkoutsPageProps) {
  return (
    <section className="workout-section" aria-labelledby="page-title">
      <WorkoutIntro />
      <WorkoutCard workout={workout} loadError={loadError} onAddExercise={onAddExercise} />
    </section>
  );
}
