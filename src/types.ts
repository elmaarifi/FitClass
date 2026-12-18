export interface Member {
  id: string;
  name: string;
  email: string;
}

export interface Exercise {
  name: string;
  sets?: number;
  reps?: number;
}

export interface Workout {
  name: string;
  durationMinutes: number;
  exercises: Exercise[];
}
