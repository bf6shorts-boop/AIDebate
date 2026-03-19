import { migrate } from "drizzle-orm/postgres-js/migrator";

import { sql } from "./client";
import { db } from "./client";

await migrate(db, {
  migrationsFolder: "src/db/migrations",
});

await sql.end();
