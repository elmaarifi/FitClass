import { database } from "../src/db.js";

try {
  const [members, workouts, exerciseCount] = await Promise.all([
    database.member.findMany({ select: { id: true, name: true, email: true, role: true }, orderBy: { id: "asc" } }),
    database.workout.findMany({ include: { exercises: true }, orderBy: { id: "asc" } }),
    database.exercise.count(),
  ]);
  console.log(JSON.stringify({ memberCount: members.length, workoutCount: workouts.length, exerciseCount, members, workouts }, null, 2));
} catch (error: unknown) {
  console.error("Could not read the database:", error);
  process.exitCode = 1;
} finally {
  await database.$disconnect();
}
