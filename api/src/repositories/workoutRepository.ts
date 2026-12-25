import { database } from "../db.js";

export function findWorkouts() {
  return database.workout.findMany({
    orderBy: { name: "asc" },
    include: { exercises: { orderBy: { name: "asc" } } },
  });
}
