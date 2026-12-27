export interface Member {
  id: string;
  name: string;
  email: string;
  fitnessGoal: string;
}

export interface AuthMember {
  id: string;
  name: string;
  email: string;
}

export interface AuthSession {
  token: string;
  member: AuthMember;
}

export interface Exercise {
  id: string;
  name: string;
  sets: number | null;
  repetitions: number | null;
}

export interface Workout {
  id: string;
  name: string;
  durationMinutes: number;
  exercises: Exercise[];
}
