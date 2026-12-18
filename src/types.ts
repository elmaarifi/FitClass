export interface Member {
  id: string;
  name: string;
  email: string;
  fitnessGoal: string;
}

export interface Exercise {
  name: string;
  sets?: number;
  reps?: number;
}

export interface Workout {
  id: string;
  name: string;
  durationMinutes: number;
  focus: string;
  description: string;
  exercises: Exercise[];
}
