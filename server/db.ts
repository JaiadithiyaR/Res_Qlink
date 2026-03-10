import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import * as schema from "@shared/schema";

const { Pool } = pg;

const dbUrl = process.env.DATABASE_URL || "postgresql://dummy:dummy@localhost:5432/dummy";

if (!dbUrl) {
  throw new Error(
    "DATABASE_URL must be set. Did you forget to provision a database?",
  );
}

let pool: any;
let db: any;

try {
  pool = new Pool({ connectionString: dbUrl });
  db = drizzle(pool, { schema });
  
  // Test connection
  pool.on('error', (err: any) => {
    console.warn('Database connection error:', err.message);
  });
} catch (err) {
  console.error("Failed to initialize database:", err);
  throw err;
}

export { pool, db };
