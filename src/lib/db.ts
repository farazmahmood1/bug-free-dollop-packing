import "server-only";
import { Pool, type QueryResultRow } from "pg";

/**
 * The Neon database: orders, form messages, attached files and admin logins.
 * Set DATABASE_URL in .env.local to the pooled connection string from Neon.
 * The tables are made the first time the site uses the database.
 */
const tables = `
BEGIN;
SELECT pg_advisory_xact_lock(724110);
CREATE TABLE IF NOT EXISTS files (
  id uuid PRIMARY KEY, at timestamptz NOT NULL DEFAULT now(), name text NOT NULL, bytes bytea NOT NULL
);
CREATE TABLE IF NOT EXISTS orders (
  id text PRIMARY KEY, at timestamptz NOT NULL DEFAULT now(), status text NOT NULL, stage text NOT NULL DEFAULT 'artwork', test boolean NOT NULL,
  name text NOT NULL, email text NOT NULL, phone text NOT NULL, address text NOT NULL, city text NOT NULL, area text NOT NULL, notes text NOT NULL,
  items jsonb NOT NULL, delivery integer NOT NULL, total integer NOT NULL, file_id uuid REFERENCES files,
  paid_at timestamptz, stripe_session text, stripe_payment text,
  expected text NOT NULL DEFAULT '', courier_name text NOT NULL DEFAULT '', courier_number text NOT NULL DEFAULT '', courier_link text NOT NULL DEFAULT ''
);
CREATE INDEX IF NOT EXISTS orders_at ON orders (at DESC);
CREATE TABLE IF NOT EXISTS order_events (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY, order_id text NOT NULL REFERENCES orders ON DELETE CASCADE, at timestamptz NOT NULL DEFAULT now(), text text NOT NULL
);
CREATE INDEX IF NOT EXISTS order_events_order ON order_events (order_id);
CREATE TABLE IF NOT EXISTS messages (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY, at timestamptz NOT NULL DEFAULT now(), form text NOT NULL, entry jsonb NOT NULL, file_id uuid REFERENCES files, done boolean NOT NULL DEFAULT false
);
CREATE INDEX IF NOT EXISTS messages_at ON messages (at DESC);
ALTER TABLE orders ADD COLUMN IF NOT EXISTS alert_taken timestamptz, ADD COLUMN IF NOT EXISTS alerted_at timestamptz;
ALTER TABLE messages ADD COLUMN IF NOT EXISTS alert_taken timestamptz, ADD COLUMN IF NOT EXISTS alerted_at timestamptz;
CREATE TABLE IF NOT EXISTS customer_emails (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY, order_id text NOT NULL REFERENCES orders ON DELETE CASCADE, kind text NOT NULL, at timestamptz NOT NULL DEFAULT now(),
  taken timestamptz, sent_at timestamptz, skipped boolean NOT NULL DEFAULT false, problem text NOT NULL DEFAULT ''
);
CREATE INDEX IF NOT EXISTS customer_emails_order ON customer_emails (order_id);
CREATE TABLE IF NOT EXISTS designs (id uuid PRIMARY KEY, at timestamptz NOT NULL DEFAULT now(), doc jsonb NOT NULL);
ALTER TABLE files ADD COLUMN IF NOT EXISTS design uuid REFERENCES designs ON DELETE CASCADE, ADD COLUMN IF NOT EXISTS asset text;
CREATE UNIQUE INDEX IF NOT EXISTS files_design ON files (design, asset);
ALTER TABLE orders
  ADD COLUMN IF NOT EXISTS method text NOT NULL DEFAULT 'card', ADD COLUMN IF NOT EXISTS plan text NOT NULL DEFAULT 'full',
  ADD COLUMN IF NOT EXISTS due integer NOT NULL DEFAULT 0, ADD COLUMN IF NOT EXISTS received integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS discount integer NOT NULL DEFAULT 0, ADD COLUMN IF NOT EXISTS rush boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS key text NOT NULL DEFAULT '', ADD COLUMN IF NOT EXISTS reference text NOT NULL DEFAULT '', ADD COLUMN IF NOT EXISTS invoice integer;
UPDATE orders SET received = total WHERE status = 'paid' AND due = 0 AND received = 0;
CREATE INDEX IF NOT EXISTS orders_email ON orders (lower(email));
CREATE SEQUENCE IF NOT EXISTS invoice_numbers START 1001;
CREATE TABLE IF NOT EXISTS accounts (
  id uuid PRIMARY KEY, at timestamptz NOT NULL DEFAULT now(), email text NOT NULL UNIQUE, name text NOT NULL, company text NOT NULL, phone text NOT NULL DEFAULT '',
  discount integer NOT NULL DEFAULT 0, active boolean NOT NULL DEFAULT true
);
CREATE TABLE IF NOT EXISTS account_codes (email text PRIMARY KEY, code text NOT NULL, at timestamptz NOT NULL DEFAULT now(), tries integer NOT NULL DEFAULT 0);
CREATE TABLE IF NOT EXISTS account_sessions (id text PRIMARY KEY, account uuid NOT NULL REFERENCES accounts ON DELETE CASCADE, expires timestamptz NOT NULL);
CREATE TABLE IF NOT EXISTS branches (id uuid PRIMARY KEY, account uuid NOT NULL REFERENCES accounts ON DELETE CASCADE, name text NOT NULL, address text NOT NULL, city text NOT NULL);
CREATE TABLE IF NOT EXISTS admin_sessions (id text PRIMARY KEY, expires timestamptz NOT NULL);
CREATE TABLE IF NOT EXISTS admin_attempts (ip text NOT NULL, at timestamptz NOT NULL DEFAULT now());
COMMIT;`;

// Kept on globalThis so that saving a file in development does not open new connections each time.
const kept = globalThis as typeof globalThis & { packageHouseDb?: Promise<Pool> };

async function open() {
  const url = process.env.DATABASE_URL?.trim();
  if (!url) throw new Error("DATABASE_URL is missing. Add your Neon connection string to .env.local.");
  const pool = new Pool({
    // Always check the server's certificate, which is also what this driver recommends for Neon.
    connectionString: url.replace(/sslmode=(require|prefer|verify-ca)\b/, "sslmode=verify-full"),
    max: 5,
    idleTimeoutMillis: 10_000,
    connectionTimeoutMillis: 15_000,
  });
  // Neon closes idle connections when it goes to sleep. The pool opens a new one next time.
  pool.on("error", (error) => console.error("A database connection closed", error.message));
  try {
    await pool.query(tables);
  } catch (error) {
    await pool.end();
    throw error;
  }
  return pool;
}

export const databaseReady = () => Boolean(process.env.DATABASE_URL?.trim());

export async function query<T extends QueryResultRow>(text: string, values: unknown[] = []) {
  kept.packageHouseDb ??= open().catch((error) => {
    kept.packageHouseDb = undefined; // try again on the next request
    throw error;
  });
  return (await (await kept.packageHouseDb).query<T>(text, values)).rows;
}
