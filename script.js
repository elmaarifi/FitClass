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

const workoutSummary = document.querySelector("#workout-summary");
const exerciseCount = workout.exercises.length;

workoutSummary.textContent = `${workout.name} includes ${exerciseCount} exercises and takes ${workout.durationMinutes} minutes.`;
