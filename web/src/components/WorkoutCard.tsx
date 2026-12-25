import { useId } from "react";
import type { Workout } from "../types";
import { ExerciseForm } from "./ExerciseForm";
import { ExerciseList } from "./ExerciseList";

interface WorkoutCardProps {
  workout: Workout;
  onAddExercise: (name: string) => void;
}

export function WorkoutCard({ workout, onAddExercise }: WorkoutCardProps) {
  const headingId = useId();
  return (
    <article className="relative overflow-hidden rounded-3xl border border-sage-900/10 bg-paper p-6 shadow-[0_24px_70px_rgb(51_75_64_/_9%)] sm:p-8" aria-labelledby={headingId}>
      <div className="flex items-center justify-between">
        <span className="rounded-full bg-sage-200 px-3 py-2 text-[0.65rem] font-bold tracking-[0.12em] text-sage-700">WORKOUT PLAN</span>
        <span className="text-3xl leading-none text-blush-300" aria-hidden="true">✳</span>
      </div>

      <h2 id={headingId} className="mt-6 font-display text-3xl font-normal tracking-tight text-sage-900 sm:text-4xl">{workout.name}</h2>

      <div className="my-6 flex items-baseline gap-2 border-y border-beige py-4 text-sage-900" aria-label={`Workout duration: ${workout.durationMinutes} minutes`}>
        <span className="font-display text-4xl leading-none">{workout.durationMinutes}</span>
        <span className="text-sm text-muted">minutes</span>
      </div>

      <ExerciseList workout={workout} />
      <ExerciseForm onAddExercise={onAddExercise} />

      <p className="card-note"><span aria-hidden="true">♥</span> Take each movement at your own pace.</p>
    </article>
  );
}
