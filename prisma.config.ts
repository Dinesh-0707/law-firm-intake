import { config } from "dotenv";
import { defineConfig } from "prisma/config";

config({ path: ".env.local" });

// Migrations use the direct (unpooled) connection when there is one, inside the law_intake schema.
function migrationUrl() {
  const raw = process.env["DATABASE_URL_UNPOOLED"] || process.env["DATABASE_URL"];
  if (!raw) return undefined;
  const url = new URL(raw);
  url.searchParams.set("schema", "law_intake");
  return url.toString();
}

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    url: migrationUrl(),
  },
});
