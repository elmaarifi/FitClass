import express from "express";
import type { ErrorRequestHandler } from "express";
import { authRoutes } from "./routes/authRoutes.js";
import { groupRoutes } from "./routes/groupRoutes.js";
import { memberRoutes } from "./routes/memberRoutes.js";
import { planExerciseRoutes } from "./routes/planExerciseRoutes.js";
import { planNestedExerciseRoutes } from "./routes/planNestedExerciseRoutes.js";
import { planRoutes } from "./routes/planRoutes.js";
import { workoutRoutes } from "./routes/workoutRoutes.js";

export const app = express();

app.use(express.json({ limit: "16kb" }));

app.get("/api/health", (_request, response) => {
  response.json({ status: "ok", message: "FitClass API is running" });
});

app.use("/api", authRoutes);
app.use("/api/workouts", workoutRoutes);
app.use("/api/members", memberRoutes);
app.use("/api/groups", groupRoutes);
app.use("/api/plans/:planId/exercises", planNestedExerciseRoutes);
app.use("/api/plans", planRoutes);
app.use("/api/plan-exercises", planExerciseRoutes);

app.use((_request, response) => {
  response.status(404).json({ error: "Route not found" });
});

const errorHandler: ErrorRequestHandler = (error: unknown, _request, response, next) => {
  if (response.headersSent) {
    next(error);
    return;
  }

  if (error instanceof SyntaxError && "status" in error && error.status === 400) {
    response.status(400).json({ error: "Invalid JSON body" });
    return;
  }

  console.error("FitClass API request failed:", error);
  response.status(500).json({ error: "Internal server error" });
};

app.use(errorHandler);
