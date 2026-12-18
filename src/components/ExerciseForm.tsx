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
      <p className={`mt-3 min-h-5 text-xs leading-5 ${loadError ? "text-red-800" : "text-muted"}`} role="status" aria-live="polite">
        {loadError}
      </p>

      <form className="mt-3 rounded-2xl border border-sage-900/10 bg-cream p-4 sm:p-5" onSubmit={handleSubmit}>
        <label className="block text-sm font-semibold text-sage-900" htmlFor="exercise-name">Add an exercise</label>
        <div className="mt-3 flex flex-col gap-2 sm:flex-row">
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
            className="min-w-0 flex-1 rounded-xl border border-beige bg-paper px-3 py-3 text-sm text-ink placeholder:text-muted/80 focus:border-sage-700 focus:outline-none focus:ring-2 focus:ring-sage-700/20"
          />
          <button type="submit" className="min-h-11 rounded-xl bg-sage-900 px-5 py-3 text-sm font-bold text-paper transition-colors hover:bg-sage-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage-700 focus-visible:ring-offset-2">
            Add exercise
          </button>
        </div>
        <p
          className={`mt-2 min-h-5 text-xs leading-5 ${hasError ? "text-red-800" : "text-muted"}`}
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
