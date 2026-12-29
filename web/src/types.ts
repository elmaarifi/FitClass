export interface Member {
  id: string;
  name: string;
  email: string;
  fitnessGoal: string;
}

export type UserRole = "trainer" | "member";

export interface AuthMember {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface AuthSession {
  token: string;
  member: AuthMember;
}

export interface TrainingGroup {
  id: string;
  name: string;
  trainerId: string;
  trainer: AuthMember;
  members: AuthMember[];
}

export interface TrainingPlan {
  id: string;
  title: string;
  description: string | null;
  groupId: string;
  createdAt: string;
  updatedAt: string;
  group: {
    id: string;
    name: string;
  };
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
