import type { Workout } from "../types";

interface WorkoutPreviewCardProps {
  workout: Workout;
}

export function WorkoutPreviewCard({ workout }: WorkoutPreviewCardProps) {
  return (
    <article className="rounded-2xl border border-sage-900/10 bg-paper p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[0.64rem] font-bold uppercase tracking-[0.1em] text-sage-700">{workout.focus}</p>
          <h3 className="mt-2 font-display text-xl text-sage-900">{workout.name}</h3>
        </div>
        <span className="shrink-0 rounded-full bg-sage-100 px-3 py-1.5 text-xs font-semibold text-sage-900">{workout.durationMinutes} min</span>
      </div>
      <p className="mt-2 text-sm leading-5 text-muted">{workout.description}</p>
      <ul className="mt-4 space-y-2 border-t border-beige pt-3 text-xs text-sage-700">
        {workout.exercises.slice(0, 2).map((exercise) => <li key={exercise.name}>• {exercise.name}</li>)}
      </ul>
    </article>
  );
}
