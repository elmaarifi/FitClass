import { database } from "../src/db.js";
import { hashPassword } from "../src/services/passwordService.js";

// Local development only. See README.md for the documented demo credentials.
const DEMO_PASSWORD = "FitClassDemo123!";

const members = [
  { id: "member-001", name: "Lina Dervishi", email: "lina@example.com", role: "member" as const },
  { id: "member-002", name: "Arta Krasniqi", email: "arta@example.com", role: "member" as const },
  { id: "member-003", name: "Mira Hoxha", email: "mira@example.com", role: "member" as const },
  { id: "member-test", name: "Demo Member", email: "demo@fitclass.local", role: "member" as const },
  { id: "member-trainer", name: "Demo Trainer", email: "trainer@fitclass.local", role: "trainer" as const },
  { id: "member-trainer-2", name: "Demo Trainer Two", email: "trainer2@fitclass.local", role: "trainer" as const },
];

const groups = [
  {
    id: "group-morning-strength",
    name: "Morning Strength",
    trainerId: "member-trainer",
    memberIds: ["member-001", "member-test"],
  },
  {
    id: "group-mobility-balance",
    name: "Mobility & Balance",
    trainerId: "member-trainer",
    memberIds: ["member-002"],
  },
  {
    id: "group-evening-flow",
    name: "Evening Flow",
    trainerId: "member-trainer-2",
    memberIds: ["member-003"],
  },
];

const plans = [
  {
    id: "plan-morning-strength-base",
    title: "Strength Foundations",
    description: "A progressive strength block for Morning Strength focused on squat, hinge, lunge, and core technique.",
    groupId: "group-morning-strength",
  },
  {
    id: "plan-mobility-balance-base",
    title: "Mobility & Stability Routine",
    description: "Gentle hip, spine, and shoulder mobility paired with balance practice for Mobility & Balance.",
    groupId: "group-mobility-balance",
  },
  {
    id: "plan-evening-flow-base",
    title: "Evening Unwind Plan",
    description: "Slow-paced evening flow and breathing practice to unwind at the end of the day.",
    groupId: "group-evening-flow",
  },
];

const workouts = [
  {
    id: "strength-balance",
    name: "Strength & Balance",
    durationMinutes: 35,
    exercises: [
      { id: "strength-squats", name: "Bodyweight squats", sets: 3, repetitions: 12 },
      { id: "strength-bridges", name: "Glute bridges", sets: 3, repetitions: 15 },
      { id: "strength-lunges", name: "Standing lunges", sets: 3, repetitions: 10 },
    ],
  },
  {
    id: "morning-mobility",
    name: "Morning Mobility",
    durationMinutes: 20,
    exercises: [
      { id: "mobility-cat-cow", name: "Cat-cow stretches", sets: 2, repetitions: 10 },
      { id: "mobility-side-bends", name: "Standing side bends", sets: 2, repetitions: 8 },
    ],
  },
  {
    id: "low-impact-cardio",
    name: "Low-Impact Cardio",
    durationMinutes: 30,
    exercises: [
      { id: "cardio-step-taps", name: "Step-back taps", sets: 3, repetitions: 12 },
      { id: "cardio-march", name: "March and reach", sets: 3, repetitions: 16 },
    ],
  },
];

async function seed(): Promise<void> {
  const passwordHash = await hashPassword(DEMO_PASSWORD);

  await database.$transaction(async (transaction) => {
    for (const member of members) {
      await transaction.member.upsert({
        where: { id: member.id },
        create: { ...member, passwordHash },
        update: { name: member.name, email: member.email, passwordHash, role: member.role },
      });
    }

    for (const group of groups) {
      await transaction.trainingGroup.upsert({
        where: { id: group.id },
        create: { id: group.id, name: group.name, trainerId: group.trainerId },
        update: { name: group.name, trainerId: group.trainerId },
      });

      // Only assign the fixed seed member IDs; leave runtime-created members untouched.
      await transaction.member.updateMany({
        where: { id: { in: group.memberIds }, role: "member" },
        data: { groupId: group.id },
      });
    }

    // Upsert only fixed seed plans; leave runtime-created plans untouched.
    for (const plan of plans) {
      await transaction.trainingPlan.upsert({
        where: { id: plan.id },
        create: plan,
        update: { title: plan.title, description: plan.description, groupId: plan.groupId },
      });
    }

    for (const workout of workouts) {
      const { exercises, ...details } = workout;
      await transaction.workout.upsert({
        where: { id: details.id },
        create: details,
        update: { name: details.name, durationMinutes: details.durationMinutes },
      });

      for (const exercise of exercises) {
        const data = { ...exercise, workoutId: workout.id };
        await transaction.exercise.upsert({
          where: { id: exercise.id },
          create: data,
          update: data,
        });
      }
    }
  });
  console.log("FitClass sample data saved.");
}

try {
  await seed();
} catch (error: unknown) {
  console.error("Could not seed the database:", error);
  process.exitCode = 1;
} finally {
  await database.$disconnect();
}
