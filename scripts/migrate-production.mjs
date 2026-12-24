// Runs database migrations during production builds only. Preview and local builds skip it.
import { execFileSync } from "node:child_process";

if (process.env.VERCEL_ENV === "production") {
  execFileSync("npx", ["prisma", "migrate", "deploy"], { stdio: "inherit" });
} else {
  console.log("Not a production build: skipping database migrations.");
}
