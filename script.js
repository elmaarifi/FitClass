const workout = {
  name: "Strength & Balance",
  durationMinutes: 35,
  exercises: [
    { name: "Bodyweight squats", sets: 3, reps: 12 },
    { name: "Glute bridges", sets: 3, reps: 15 },
    { name: "Standing lunges", sets: 3, reps: 10 },
    { name: "Bird-dog holds", sets: 3, reps: 8 },
  ],
};
const addedExercises = [];

const workoutSummary = document.querySelector("#workout-summary");
const exerciseList = document.querySelector("#exercise-list");
const exerciseCountLabel = document.querySelector("#exercise-count");
const exerciseForm = document.querySelector("#exercise-form");
const exerciseNameInput = document.querySelector("#exercise-name");
const exerciseFormStatus = document.querySelector("#exercise-form-status");
const exerciseLoadStatus = document.querySelector("#exercise-load-status");

function updateWorkoutSummary() {
  const exerciseCount = workout.exercises.length;
  const exerciseWord = exerciseCount === 1 ? "exercise" : "exercises";
  const moveWord = exerciseCount === 1 ? "move" : "moves";

  workoutSummary.textContent = `${workout.name} includes ${exerciseCount} ${exerciseWord} and takes ${workout.durationMinutes} minutes.`;
  exerciseCountLabel.textContent = `${exerciseCount} ${moveWord}`;
}

function renderExercises() {
  exerciseList.replaceChildren();

  workout.exercises.forEach((exercise, index) => {
    const item = document.createElement("li");
    const number = document.createElement("span");
    const name = document.createElement("span");
    const details = document.createElement("span");
    const prescription = exercise.sets && exercise.reps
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

async function loadExercises() {
  try {
    const response = await fetch("exercises.json");

    if (!response.ok) {
      throw new Error(`Exercise data request failed with status ${response.status}.`);
    }

    const loadedExercises = await response.json();
    const hasValidExercises = Array.isArray(loadedExercises)
      && loadedExercises.every((exercise) => (
        exercise
        && typeof exercise.name === "string"
        && exercise.name.trim().length > 0
      ));

    if (!hasValidExercises) {
      throw new Error("Exercise data must be a list of named exercises.");
    }

    workout.exercises = [...loadedExercises, ...addedExercises];
    exerciseLoadStatus.textContent = "";
    exerciseLoadStatus.classList.remove("is-error");
    renderExercises();
  } catch (error) {
    exerciseLoadStatus.textContent = "Example exercises could not be loaded. You can still add an exercise below.";
    exerciseLoadStatus.classList.add("is-error");
    console.error("Could not load exercises.json:", error);
  }
}

exerciseForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = exerciseNameInput.value.trim();

  if (name.length === 0) {
    exerciseFormStatus.textContent = "Enter an exercise name before adding it.";
    exerciseFormStatus.classList.add("is-error");
    exerciseNameInput.focus();
    return;
  }

  const exercise = { name };
  addedExercises.push(exercise);
  workout.exercises.push(exercise);
  exerciseFormStatus.textContent = `${name} was added to the workout.`;
  exerciseFormStatus.classList.remove("is-error");
  exerciseForm.reset();
  renderExercises();
  exerciseNameInput.focus();
});

renderExercises();
loadExercises();
