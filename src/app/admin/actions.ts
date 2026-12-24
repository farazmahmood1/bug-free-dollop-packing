"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { stages } from "@/content/tracking";
import { logIn, logOut, requireAdmin } from "@/lib/admin";
import { queueEmails, sendTestAlert } from "@/lib/alerts";
import { alertsTo, emailOn } from "@/lib/email";
import { createAccount, inviteAccount, updateAccount } from "@/lib/account";
import { type CustomerEmail, collectRest, deleteUnpaid, findOrder, settleTransfer, updateProgress } from "@/lib/orders";
import { isId } from "@/lib/pricing";
import { deleteMessage, setMessageDone } from "@/lib/submissions";

export type AdminState = { message?: string; ok?: boolean };

const read = (data: FormData, name: string) => {
  const value = data.get(name);
  return typeof value === "string" ? value.trim() : "";
};

export async function logInAction(_previous: AdminState, data: FormData): Promise<AdminState> {
  let problem: string | null;
  try {
    problem = await logIn(read(data, "password"));
  } catch (error) {
    console.error("Could not log in", error);
    problem = "The database could not be reached. Check DATABASE_URL and try again.";
  }
  if (problem) return { message: problem };
  redirect("/admin");
}

export async function logOutAction() {
  await logOut();
  redirect("/admin/login");
}

export async function saveOrderAction(_previous: AdminState, data: FormData): Promise<AdminState> {
  await requireAdmin();
  const id = read(data, "id");
  const order = await findOrder(id);
  if (!order) return { message: "This order no longer exists." };
  const step = read(data, "stage");
  const cancelled = step === "cancelled";
  const stage = cancelled ? stages.find((s) => s.id === order.stage) : stages.find((s) => s.id === step);
  if (!stage) return { message: "Choose a step from the list." };
  const [expected, courier_name, courier_number, courier_link] = ["expected", "courier_name", "courier_number", "courier_link"].map((k) => read(data, k));
  if (expected && (!/^\d{4}-\d{2}-\d{2}$/.test(expected) || Number.isNaN(Date.parse(expected)))) return { message: "Enter a full date." };
  if (courier_name.length > 80 || courier_number.length > 80 || courier_link.length > 500) return { message: "One of the courier fields is too long." };
  if (courier_link && !(URL.canParse(courier_link) && new URL(courier_link).protocol === "https:")) return { message: "The tracking link must start with https://" };
  if ((courier_number || courier_link) && !courier_name) return { message: "Enter the courier's name as well." };

  const before = order.status === "cancelled" ? "cancelled" : order.stage;
  const moved = before !== step;
  if (!moved && expected === order.expected && courier_name === order.courier_name && courier_number === order.courier_number && courier_link === order.courier_link) return { ok: true, message: "Nothing has changed." };
  // There is no email for going back to the first step, because the order confirmation already covers it.
  const kind: CustomerEmail | null = !moved ? (cancelled ? null : "details") : cancelled ? "cancelled" : stage.id === "artwork" ? null : stage.id;
  const email = emailOn() && data.get("notify") === "on" ? kind : null;
  const note = moved ? (cancelled ? "Order cancelled" : `Moved to: ${stage.staff}`) : "Delivery details changed";
  const saved = await updateProgress(id, { stage: stage.id, cancelled, expected, courier_name, courier_number, courier_link }, note, email);
  if (!saved) return { message: "Only paid orders can be changed." };
  if (email) queueEmails();
  refresh();
  return { ok: true, message: email ? "Saved. We are emailing the customer." : "Saved. The customer can see this on the tracking page." };
}

export async function testAlertAction(): Promise<AdminState> {
  await requireAdmin();
  const problem = await sendTestAlert();
  return problem ? { message: `Not sent. ${problem}` } : { ok: true, message: `Sent to ${alertsTo().join(", ")}. Check the spam folder if you do not see it.` };
}

/** The owner has looked for a JazzCash or Easypaisa transfer. */
export async function settleAction(id: string, arrived: boolean) {
  await requireAdmin();
  if (await settleTransfer(id, arrived === true)) queueEmails();
  refresh();
}

export async function collectAction(id: string) {
  await requireAdmin();
  await collectRest(id);
  refresh();
}

const percent = (text: string) => (/^\d{1,2}$/.test(text) ? Number(text) : text === "" ? 0 : null);

export async function addAccountAction(_previous: AdminState, data: FormData): Promise<AdminState> {
  await requireAdmin();
  const [email, name, company, phone] = ["email", "name", "company", "phone"].map((k) => read(data, k));
  const discount = percent(read(data, "discount"));
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || email.length > 150) return { message: "Enter a full email address." };
  if (!name || !company || name.length > 100 || company.length > 150 || phone.length > 30) return { message: "Enter the name and company." };
  if (discount === null) return { message: "Enter the discount as a whole number from 0 to 99." };
  if (!(await createAccount({ email, name, company, phone, discount }))) return { message: "There is already an account for this email." };
  const message = read(data, "message");
  if (/^\d{1,18}$/.test(message)) await setMessageDone(message, true);
  const problem = emailOn() ? await inviteAccount({ email, name, company, discount }) : "Email is not set up.";
  refresh();
  return { ok: true, message: problem ? `Account made, but the invitation was not sent. ${problem} Tell them to sign in at /portal.` : `Account made. We emailed ${email}.` };
}

export async function saveAccountAction(_previous: AdminState, data: FormData): Promise<AdminState> {
  await requireAdmin();
  const id = read(data, "id"), discount = percent(read(data, "discount"));
  if (!isId(id)) return { message: "This account no longer exists." };
  if (discount === null) return { message: "Enter a whole number from 0 to 99." };
  await updateAccount(id, discount, data.get("active") === "on");
  refresh();
  return { ok: true, message: "Saved." };
}

export async function deleteOrderAction(id: string) {
  await requireAdmin();
  if (await deleteUnpaid(id)) redirect("/admin?show=unpaid");
  refresh();
}

export async function messageDoneAction(id: string, done: boolean) {
  await requireAdmin();
  await setMessageDone(id, done);
  refresh();
}

export async function deleteMessageAction(id: string) {
  await requireAdmin();
  await deleteMessage(id);
  refresh();
}
