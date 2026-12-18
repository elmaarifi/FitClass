import type { Workout } from "../types";
import { ExerciseForm } from "./ExerciseForm";
import { ExerciseList } from "./ExerciseList";

interface WorkoutCardProps {
  workout: Workout;
  loadError: string | null;
  onAddExercise: (name: string) => void;
}

export function WorkoutCard({ workout, loadError, onAddExercise }: WorkoutCardProps) {
  return (
    <article className="workout-card" aria-labelledby="workout-name">
      <div className="card-topline">
        <span className="workout-label">WORKOUT PLAN</span>
        <span className="card-flower" aria-hidden="true">✳</span>
      </div>

      <h2 id="workout-name">{workout.name}</h2>
      <p className="workout-description">A steady full-body session to build strength and feel grounded.</p>

      <div className="duration" aria-label={`Workout duration: ${workout.durationMinutes} minutes`}>
        <span className="duration-number">{workout.durationMinutes}</span>
        <span className="duration-unit">minutes</span>
      </div>

      <ExerciseList workout={workout} />
      <ExerciseForm onAddExercise={onAddExercise} loadError={loadError} />

      <p className="card-note"><span aria-hidden="true">♥</span> Take each movement at your own pace.</p>
    </article>
  );
}
