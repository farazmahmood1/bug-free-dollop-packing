import "server-only";
import { createHash, randomBytes, randomInt, randomUUID, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { databaseReady, query } from "./db";
import { emailOn, sendEmail } from "./email";
import { isId } from "./pricing";

/**
 * Business accounts for the B2B portal. There are no passwords: a customer types their email and gets
 * a code. Accounts are made on the admin page, so nobody can open one without your approval.
 */
const COOKIE = "package-house-account";
const DAYS = 30;
const MINUTES = 10;
const TRIES = 5;

export type Account = { id: string; at: Date; email: string; name: string; company: string; phone: string; /** Percent off the items. */ discount: number; active: boolean };
export type Branch = { id: string; name: string; address: string; city: string };
export const maxBranches = 30;

const hash = (text: string) => createHash("sha256").update(text).digest("hex");
export const cleanEmail = (email: string) => email.trim().toLowerCase();

/** Sends a code if there is an account for this email. The caller always says the same thing, so nobody can find out who has one. */
export async function sendCode(typed: string) {
  const email = cleanEmail(typed);
  const [account] = await query<Account>("SELECT * FROM accounts WHERE email = $1 AND active", [email]);
  if (!account) return;
  const code = String(randomInt(1_000_000)).padStart(6, "0");
  // One code a minute at most, so the form cannot be used to flood someone's inbox.
  const fresh = await query(
    `INSERT INTO account_codes (email, code) VALUES ($1, $2)
     ON CONFLICT (email) DO UPDATE SET code = $2, at = now(), tries = 0 WHERE account_codes.at < now() - interval '1 minute' RETURNING email`,
    [email, hash(`${email}:${code}`)],
  );
  if (!fresh.length) return;
  if (!emailOn() && process.env.NODE_ENV === "development") {
    console.log(`Sign-in code for ${email}: ${code} (shown here because email is not set up)`);
    return;
  }
  const problem = await sendEmail({
    to: [email], subject: `${code} is your sign-in code`, intro: [`Hello ${account.name},`, `Your code is ${code}. It works for ${MINUTES} minutes.`],
    rows: [], link: ["Go to sign in", "/portal/login"], outro: ["If you did not ask for this, you can ignore it.\nThe Package House"],
  });
  if (problem) console.error("Could not send a sign-in code.", problem);
}

export async function signIn(typed: string, code: string) {
  const email = cleanEmail(typed);
  // Counted before checking, so many guesses sent at once are counted too.
  const [row] = await query<{ code: string }>(
    "UPDATE account_codes SET tries = tries + 1 WHERE email = $1 AND tries < $2 AND at > now() - make_interval(mins => $3) RETURNING code",
    [email, TRIES, MINUTES],
  );
  const given = Buffer.from(hash(`${email}:${code.replace(/\D/g, "")}`)), wanted = Buffer.from(row?.code ?? "".padEnd(64));
  if (!row || !timingSafeEqual(given, wanted)) return false;
  await query("DELETE FROM account_codes WHERE email = $1", [email]);
  await query("DELETE FROM account_sessions WHERE expires < now()");
  const token = randomBytes(32).toString("base64url");
  const made = await query(
    "INSERT INTO account_sessions (id, account, expires) SELECT $1, id, now() + make_interval(days => $3) FROM accounts WHERE email = $2 AND active RETURNING id",
    [hash(token), email, DAYS],
  );
  if (!made.length) return false;
  (await cookies()).set(COOKIE, token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: DAYS * 86400 });
  return true;
}

export async function signOut() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) await query("DELETE FROM account_sessions WHERE id = $1", [hash(token)]);
  jar.delete(COOKIE);
}

/** The signed-in business, or null. */
export async function currentAccount(): Promise<Account | null> {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token || !databaseReady()) return null;
  const [account] = await query<Account>("SELECT a.* FROM account_sessions s JOIN accounts a ON a.id = s.account WHERE s.id = $1 AND s.expires > now() AND a.active", [hash(token)]);
  return account ?? null;
}

export const listBranches = (account: string) => query<Branch>("SELECT id, name, address, city FROM branches WHERE account = $1 ORDER BY name", [account]);
export const addBranch = (account: string, b: Omit<Branch, "id">) =>
  query("INSERT INTO branches (id, account, name, address, city) SELECT $1, $2, $3, $4, $5 WHERE (SELECT count(*) FROM branches WHERE account = $2) < $6 RETURNING id", [randomUUID(), account, b.name, b.address, b.city, maxBranches]);
export const removeBranch = async (account: string, id: string) => { if (isId(id)) await query("DELETE FROM branches WHERE id = $1 AND account = $2", [id, account]); };

/* ---------- Admin ---------- */

export const listAccounts = () => query<Account & { orders: number }>(
  "SELECT a.*, (SELECT count(*)::int FROM orders o WHERE lower(o.email) = a.email AND o.status = 'paid') AS orders FROM accounts a ORDER BY a.active DESC, a.company, a.at",
);

/** Returns false if there is already an account for this email. */
export async function createAccount(a: Pick<Account, "email" | "name" | "company" | "phone" | "discount">) {
  const rows = await query(
    "INSERT INTO accounts (id, email, name, company, phone, discount) VALUES ($1, $2, $3, $4, $5, $6) ON CONFLICT (email) DO NOTHING RETURNING id",
    [randomUUID(), cleanEmail(a.email), a.name, a.company, a.phone, a.discount],
  );
  return rows.length > 0;
}

export async function updateAccount(id: string, discount: number, active: boolean) {
  await query("UPDATE accounts SET discount = $2, active = $3 WHERE id = $1", [id, discount, active]);
  if (!active) await query("DELETE FROM account_sessions WHERE account = $1", [id]);
}

export const inviteAccount = (a: Pick<Account, "email" | "name" | "company" | "discount">) =>
  sendEmail({
    to: [cleanEmail(a.email)], subject: "Your business account is ready",
    intro: [`Hello ${a.name},`, `The business account for ${a.company} is ready. Sign in with this email address and we will send you a code. There is no password to remember.`],
    rows: a.discount ? [[["Your discount", `${a.discount}% off every item`]]] : [], link: ["Sign in", "/portal/login"], outro: ["Questions? Reply to this email.\nThe Package House"],
  });
