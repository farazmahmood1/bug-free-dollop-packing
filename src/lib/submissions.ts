import "server-only";
import { randomUUID } from "node:crypto";
import type { FormKind } from "@/content/forms";
import { query } from "./db";

/** Keeps an attached file in the database. It can only be opened from the admin page. */
export async function saveUpload(file: File) {
  const id = randomUUID();
  await query("INSERT INTO files (id, name, bytes) VALUES ($1, $2, $3)", [id, file.name.slice(0, 200), Buffer.from(await file.arrayBuffer())]);
  return id;
}

export async function saveSubmission(form: FormKind, entry: Record<string, string>, file?: File) {
  const fileId = file ? await saveUpload(file) : null;
  await query("INSERT INTO messages (form, entry, file_id) VALUES ($1, $2, $3)", [form, JSON.stringify(entry), fileId]);
}

export type Message = { id: string; at: Date; form: FormKind; entry: Record<string, string>; done: boolean; file_id: string | null; file_name: string | null };
export const pageSize = 25;

export const listMessages = (form: string, page: number) =>
  query<Message>(
    `SELECT m.id, m.at, m.form, m.entry, m.done, m.file_id, f.name AS file_name FROM messages m LEFT JOIN files f ON f.id = m.file_id
     WHERE ($1 = '' OR m.form = $1) ORDER BY m.done, m.at DESC, m.id DESC LIMIT $2 OFFSET $3`,
    [form, pageSize + 1, (page - 1) * pageSize],
  );

export const setMessageDone = (id: string, done: boolean) => query("UPDATE messages SET done = $2 WHERE id = $1", [id, done]);

export async function deleteMessage(id: string) {
  const [row] = await query<{ file_id: string | null }>("DELETE FROM messages WHERE id = $1 RETURNING file_id", [id]);
  if (row?.file_id) await query("DELETE FROM files WHERE id = $1", [row.file_id]);
}

export async function findFile(id: string) {
  const [row] = await query<{ name: string; bytes: Buffer }>("SELECT name, bytes FROM files WHERE id = $1", [id]);
  return row ?? null;
}
