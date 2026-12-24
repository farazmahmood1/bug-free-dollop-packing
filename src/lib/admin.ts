import "server-only";
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { databaseReady, query } from "./db";

const COOKIE = "package-house-admin";
const DAYS = 7;
export const shortestPassword = 12;

const password = () => process.env.ADMIN_PASSWORD?.trim() ?? "";
const hash = (text: string) => createHash("sha256").update(text).digest();
/** The password is part of the stored value, so changing it logs everyone out. */
const sessionId = (token: string) => hash(`${token}:${password()}`).toString("hex");

/** What still has to be set up before anyone can log in, or null. */
export const missingSetup = () =>
  !databaseReady() ? "Add your Neon connection string as DATABASE_URL in .env.local, then restart the site."
  : password().length < shortestPassword ? `Add a password of at least ${shortestPassword} characters as ADMIN_PASSWORD in .env.local, then restart the site.`
  : null;

export async function isAdmin() {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token || missingSetup()) return false;
  return (await query("SELECT 1 FROM admin_sessions WHERE id = $1 AND expires > now()", [sessionId(token)])).length > 0;
}

/** Every admin page, action and download calls this first. */
export async function requireAdmin() {
  if (!(await isAdmin())) redirect("/admin/login");
}

export async function logIn(typed: string): Promise<string | null> {
  if (missingSetup()) return "The admin page is not set up yet.";
  const ip = ((await headers()).get("x-forwarded-for")?.split(",")[0].trim() || "unknown").slice(0, 60);
  // Counted before checking, so many guesses sent at once are counted too.
  await query("DELETE FROM admin_attempts WHERE at < now() - interval '15 minutes'");
  await query("INSERT INTO admin_attempts (ip) VALUES ($1)", [ip]);
  const [tries] = await query<{ mine: number; all: number }>('SELECT count(*) FILTER (WHERE ip = $1)::int AS mine, count(*)::int AS "all" FROM admin_attempts', [ip]);
  if (tries.mine > 8 || tries.all > 60) return "Too many tries. Wait 15 minutes, then try again.";
  if (!timingSafeEqual(hash(typed.trim()), hash(password()))) return "That password is not right.";

  const token = randomBytes(32).toString("base64url");
  await query("DELETE FROM admin_attempts WHERE ip = $1", [ip]);
  await query("DELETE FROM admin_sessions WHERE expires < now()");
  await query("INSERT INTO admin_sessions (id, expires) VALUES ($1, now() + make_interval(days => $2))", [sessionId(token), DAYS]);
  (await cookies()).set(COOKIE, token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/admin", maxAge: DAYS * 86400 });
  return null;
}

export async function logOut() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) await query("DELETE FROM admin_sessions WHERE id = $1", [sessionId(token)]);
  jar.set(COOKIE, "", { path: "/admin", maxAge: 0 });
}

export const when = (date: Date) => date.toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Karachi" });
