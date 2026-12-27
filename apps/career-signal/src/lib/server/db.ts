import { Pool } from "pg";

/* Works with any PostgreSQL, Supabase included. Without DATABASE_URL the
 * routes report that nothing was stored and the product carries on. */
let pool: Pool | null = null;
export function db(): Pool | null {
  if (!process.env.DATABASE_URL) return null;
  pool ??= new Pool({ connectionString: process.env.DATABASE_URL, max: 5, connectionTimeoutMillis: 5000 });
  return pool;
}
