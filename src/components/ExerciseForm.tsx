import { useState } from "react";
import type { FormEvent } from "react";

interface ExerciseFormProps {
  onAddExercise: (name: string) => void;
  loadError: string | null;
}

export function ExerciseForm({ onAddExercise, loadError }: ExerciseFormProps) {
  const [exerciseName, setExerciseName] = useState("");
  const [formStatus, setFormStatus] = useState("");
  const [hasError, setHasError] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    const name = exerciseName.trim();

    if (name.length === 0) {
      setFormStatus("Enter an exercise name before adding it.");
      setHasError(true);
      return;
    }

    onAddExercise(name);
    setExerciseName("");
    setFormStatus(`${name} was added to the workout.`);
    setHasError(false);
  }

  return (
    <>
      <p className={`exercise-load-status${loadError ? " is-error" : ""}`} role="status" aria-live="polite">
        {loadError}
      </p>

      <form className="exercise-form" onSubmit={handleSubmit}>
        <label htmlFor="exercise-name">Add an exercise</label>
        <div className="exercise-form-row">
          <input
            id="exercise-name"
            name="exerciseName"
            type="text"
            maxLength={80}
            placeholder="e.g. Wall sit"
            autoComplete="off"
            required
            value={exerciseName}
            onChange={(event) => setExerciseName(event.currentTarget.value)}
            aria-describedby="exercise-form-status"
          />
          <button type="submit">Add exercise</button>
        </div>
        <p
          className={`exercise-form-status${hasError ? " is-error" : ""}`}
          id="exercise-form-status"
          role="status"
          aria-live="polite"
        >
          {formStatus}
        </p>
      </form>
    </>
  );
}
