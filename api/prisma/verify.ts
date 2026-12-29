import { database } from "../src/db.js";

const publicMemberSelect = { id: true, name: true, email: true, role: true } as const;

try {
  const [members, workouts, exerciseCount, groups, plans] = await Promise.all([
    database.member.findMany({
      select: { ...publicMemberSelect, groupId: true },
      orderBy: { id: "asc" },
    }),
    database.workout.findMany({ include: { exercises: true }, orderBy: { id: "asc" } }),
    database.exercise.count(),
    database.trainingGroup.findMany({
      select: {
        id: true,
        name: true,
        trainerId: true,
        trainer: { select: publicMemberSelect },
        members: { select: publicMemberSelect, orderBy: { name: "asc" } },
      },
      orderBy: { name: "asc" },
    }),
    database.trainingPlan.findMany({
      select: {
        id: true,
        title: true,
        description: true,
        groupId: true,
        createdAt: true,
        updatedAt: true,
        group: { select: { id: true, name: true, trainerId: true } },
      },
      orderBy: { id: "asc" },
    }),
  ]);
  console.log(
    JSON.stringify(
      {
        memberCount: members.length,
        workoutCount: workouts.length,
        exerciseCount,
        groupCount: groups.length,
        planCount: plans.length,
        members,
        groups,
        plans,
        workouts,
      },
      null,
      2,
    ),
  );
} catch (error: unknown) {
  console.error("Could not read the database:", error);
  process.exitCode = 1;
} finally {
  await database.$disconnect();
}
