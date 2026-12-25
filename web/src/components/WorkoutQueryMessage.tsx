interface WorkoutQueryMessageProps {
  state: "loading" | "error" | "empty";
  onRetry?: () => void;
}

export function WorkoutQueryMessage({ state, onRetry }: WorkoutQueryMessageProps) {
  const message = {
    loading: "Loading workouts…",
    error: "Workouts could not be loaded. Check that the API is running and try again.",
    empty: "No workouts have been saved yet.",
  }[state];

  return (
    <div className="rounded-2xl border border-sage-900/10 bg-paper p-5 text-sm text-sage-900" role={state === "error" ? "alert" : "status"}>
      <p>{message}</p>
      {state === "error" && onRetry && (
        <button type="button" onClick={onRetry} className="mt-3 font-semibold text-sage-700 underline underline-offset-4">Try again</button>
      )}
    </div>
  );
}
