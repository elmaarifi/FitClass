interface Member {
  id: string;
  name: string;
  email: string;
}

interface Exercise {
  name: string;
  sets?: number;
  reps?: number;
}

interface Workout {
  name: string;
  durationMinutes: number;
  exercises: Exercise[];
}

const workout: Workout = {
  name: "Strength & Balance",
  durationMinutes: 35,
  exercises: [
    { name: "Bodyweight squats", sets: 3, reps: 12 },
    { name: "Glute bridges", sets: 3, reps: 15 },
    { name: "Standing lunges", sets: 3, reps: 10 },
    { name: "Bird-dog holds", sets: 3, reps: 8 },
  ],
};
const addedExercises: Exercise[] = [];

function getRequiredElement<T extends HTMLElement>(selector: string): T {
  const element = document.querySelector<T>(selector);

  if (!element) {
    throw new Error(`Required page element not found: ${selector}`);
  }

  return element;
}

const workoutSummary = getRequiredElement<HTMLParagraphElement>("#workout-summary");
const exerciseList = getRequiredElement<HTMLOListElement>("#exercise-list");
const exerciseCountLabel = getRequiredElement<HTMLSpanElement>("#exercise-count");
const exerciseForm = getRequiredElement<HTMLFormElement>("#exercise-form");
const exerciseNameInput = getRequiredElement<HTMLInputElement>("#exercise-name");
const exerciseFormStatus = getRequiredElement<HTMLParagraphElement>("#exercise-form-status");
const exerciseLoadStatus = getRequiredElement<HTMLParagraphElement>("#exercise-load-status");

function updateWorkoutSummary(): void {
  const exerciseCount = workout.exercises.length;
  const exerciseWord = exerciseCount === 1 ? "exercise" : "exercises";
  const moveWord = exerciseCount === 1 ? "move" : "moves";

  workoutSummary.textContent = `${workout.name} includes ${exerciseCount} ${exerciseWord} and takes ${workout.durationMinutes} minutes.`;
  exerciseCountLabel.textContent = `${exerciseCount} ${moveWord}`;
}

function renderExercises(): void {
  exerciseList.replaceChildren();

  workout.exercises.forEach((exercise: Exercise, index: number) => {
    const item = document.createElement("li");
    const number = document.createElement("span");
    const name = document.createElement("span");
    const details = document.createElement("span");
    const prescription = exercise.sets !== undefined && exercise.reps !== undefined
      ? `${exercise.sets} × ${exercise.reps}`
      : "Added";

    number.className = "exercise-number";
    number.textContent = String(index + 1).padStart(2, "0");
    name.textContent = exercise.name;
    details.className = "exercise-time";
    details.textContent = prescription;

    item.append(number, name, details);
    exerciseList.append(item);
  });

  updateWorkoutSummary();
}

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

async function loadExercises(): Promise<void> {
  try {
    const response = await fetch("exercises.json");

    if (!response.ok) {
      throw new Error(`Exercise data request failed with status ${response.status}.`);
    }

    const loadedExercises: unknown = await response.json();

    if (!isExerciseList(loadedExercises)) {
      throw new Error("Exercise data must be a list of named exercises.");
    }

    workout.exercises = [...loadedExercises, ...addedExercises];
    exerciseLoadStatus.textContent = "";
    exerciseLoadStatus.classList.remove("is-error");
    renderExercises();
  } catch (error: unknown) {
    exerciseLoadStatus.textContent = "Example exercises could not be loaded. You can still add an exercise below.";
    exerciseLoadStatus.classList.add("is-error");
    console.error("Could not load exercises.json:", error);
  }
}

exerciseForm.addEventListener("submit", (event: SubmitEvent) => {
  event.preventDefault();
  const name = exerciseNameInput.value.trim();

  if (name.length === 0) {
    exerciseFormStatus.textContent = "Enter an exercise name before adding it.";
    exerciseFormStatus.classList.add("is-error");
    exerciseNameInput.focus();
    return;
  }

  const exercise: Exercise = { name };
  addedExercises.push(exercise);
  workout.exercises.push(exercise);
  exerciseFormStatus.textContent = `${name} was added to the workout.`;
  exerciseFormStatus.classList.remove("is-error");
  exerciseForm.reset();
  renderExercises();
  exerciseNameInput.focus();
});

renderExercises();
void loadExercises();
