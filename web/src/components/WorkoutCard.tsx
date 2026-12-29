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
    <article className="workout-detail" aria-labelledby={headingId}>
      <header className="workout-detail-banner">
        <div className="workout-detail-copy">
          <p className="eyebrow"><span className="eyebrow-line" /> WORKOUT PLAN</p>
          <h2 id={headingId}>{workout.name}</h2>
          <div className="workout-stats">
            <span>
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.7"/><path d="M12 7v5l3 2" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"/></svg>
              {workout.durationMinutes} min
            </span>
            <span>
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 7h14M5 12h14M5 17h14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></svg>
              {workout.exercises.length} {workout.exercises.length === 1 ? "exercise" : "exercises"}
            </span>
          </div>
        </div>
        <img src="/movement-studio.svg" alt="" width="520" height="440" className="workout-banner-art" />
      </header>
      <div className="workout-detail-body">
        <ExerciseList workout={workout} />
        <details className="exercise-disclosure">
          <summary><span aria-hidden="true">＋</span> Add an exercise</summary>
          <ExerciseForm onAddExercise={onAddExercise} />
        </details>
      </div>
    </article>
  );
}
