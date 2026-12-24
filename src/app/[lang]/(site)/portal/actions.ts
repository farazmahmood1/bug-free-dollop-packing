"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { isLang, localLink } from "@/lib/lang";
import { addBranch, cleanEmail, currentAccount, maxBranches, removeBranch, sendCode, signIn, signOut } from "@/lib/account";

export type SignInState = { /** Set once a code has been asked for. */ email?: string; message?: string };
const read = (data: FormData, name: string) => {
  const value = data.get(name);
  return typeof value === "string" ? value.trim() : "";
};

/** Forms send the language of the page, so the next page is in the same one. */
const inLang = (data: FormData, path: string) => {
  const lang = data.get("lang");
  return isLang(lang) ? localLink(lang, path) : path;
};

/** First asks for the email, then for the code we sent to it. */
export async function signInAction(_previous: SignInState, data: FormData): Promise<SignInState> {
  const email = cleanEmail(read(data, "email")), code = read(data, "code");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || email.length > 150) return { message: "Enter a full email address, such as name@example.com." };
  const again = data.get("step") === "again";
  try {
    if (data.get("step") !== "code" || again) {
      await sendCode(email);
      return { email, message: again ? "If a minute has passed, a new code is on its way." : undefined };
    }
    if (!(await signIn(email, code))) return { email, message: "That code is not right, or it has run out. Check it, or ask for a new one." };
  } catch (error) {
    console.error("Could not sign in a business", error);
    return { email: again || code ? email : undefined, message: "We could not do that just now. Please try again." };
  }
  redirect(inLang(data, "/portal"));
}

export async function signOutAction(data: FormData) {
  await signOut();
  redirect(inLang(data, "/portal/login"));
}

export type BranchState = { message?: string };
export async function addBranchAction(_previous: BranchState, data: FormData): Promise<BranchState> {
  const account = await currentAccount();
  if (!account) redirect("/portal/login");
  const [name, address, city] = ["name", "address", "city"].map((k) => read(data, k));
  if (!name || !address || !city) return { message: "Fill in all three fields." };
  if (name.length > 80 || address.length > 300 || city.length > 80) return { message: "One of these is too long." };
  if (!(await addBranch(account.id, { name, address, city })).length) return { message: `You can save up to ${maxBranches} branches.` };
  refresh();
  return {};
}

export async function removeBranchAction(id: string) {
  const account = await currentAccount();
  if (!account) redirect("/portal/login");
  await removeBranch(account.id, id);
  refresh();
}
