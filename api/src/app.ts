import express from "express";
import type { ErrorRequestHandler } from "express";
import { workoutRoutes } from "./routes/workoutRoutes.js";

export const app = express();

app.get("/api/health", (_request, response) => {
  response.json({ status: "ok", message: "FitClass API is running" });
});

app.use("/api/workouts", workoutRoutes);

app.use((_request, response) => {
  response.status(404).json({ error: "Route not found" });
});

const errorHandler: ErrorRequestHandler = (error: unknown, _request, response, next) => {
  if (response.headersSent) {
    next(error);
    return;
  }

  console.error("FitClass API request failed:", error);
  response.status(500).json({ error: "Internal server error" });
};

app.use(errorHandler);
