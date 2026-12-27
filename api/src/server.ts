import { app } from "./app.js";
import { getJwtSecret } from "./config/auth.js";
import { database } from "./db.js";

try {
  getJwtSecret();
} catch (error: unknown) {
  console.error(error instanceof Error ? error.message : "Invalid JWT configuration.");
  process.exit(1);
}

const port = Number(process.env.PORT ?? 3000);

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  console.error("PORT must be an integer between 1 and 65535.");
  process.exit(1);
}

const server = app.listen(port, () => {
  console.log(`FitClass API listening on http://localhost:${port}`);
});

server.on("error", (error: Error) => {
  console.error("Could not start the FitClass API:", error.message);
  process.exitCode = 1;
});

async function shutdown(): Promise<void> {
  server.close(() => {
    void database.$disconnect();
  });
}

process.once("SIGINT", () => { void shutdown(); });
process.once("SIGTERM", () => { void shutdown(); });
