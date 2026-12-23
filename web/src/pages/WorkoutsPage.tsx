import type { Workout } from "../types";
import { WorkoutCard } from "../components/WorkoutCard";
import { WorkoutPreviewCard } from "../components/WorkoutPreviewCard";
import { WorkoutIntro } from "../components/WorkoutIntro";

interface WorkoutsPageProps {
  workout: Workout;
  additionalWorkouts: Workout[];
  loadError: string | null;
  onAddExercise: (name: string) => void;
}

export function WorkoutsPage({ workout, additionalWorkouts, loadError, onAddExercise }: WorkoutsPageProps) {
  return (
    <section className="space-y-8 py-10 sm:py-14" aria-labelledby="page-title">
      <WorkoutIntro />
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.25fr)_minmax(18rem,0.75fr)]">
        <WorkoutCard workout={workout} loadError={loadError} onAddExercise={onAddExercise} />
        <aside className="space-y-4" aria-labelledby="more-workouts-title">
          <div className="mb-5">
            <p className="mb-2 text-xs font-bold tracking-[0.14em] text-sage-700">YOUR LOCAL LIBRARY</p>
            <h2 id="more-workouts-title" className="font-display text-2xl font-normal text-sage-900">More ways to move</h2>
          </div>
          {additionalWorkouts.map((item) => <WorkoutPreviewCard key={item.id} workout={item} />)}
        </aside>
      </div>
    </section>
  );
}
