"use client";

import { useActionState } from "react";
import { type AdminState, logInAction } from "@/app/admin/actions";
import { inputBox } from "../inputBox";

export function LoginForm() {
  const [state, action, pending] = useActionState<AdminState, FormData>(logInAction, {});
  return (
    <form action={action} className="mt-8">
      <label htmlFor="password" className="mb-2 block">Password</label>
      <input id="password" name="password" type="password" autoComplete="current-password" required aria-describedby="login-problem" className={`${inputBox} h-13 border-ink/45`} />
      <p id="login-problem" role="alert" className="mt-3 min-h-6 text-[#b3261e]">{state.message}</p>
      <button type="submit" disabled={pending} className="btn mt-3 h-13 px-7 disabled:opacity-60">{pending ? "Checking" : "Log in"}</button>
    </form>
  );
}
