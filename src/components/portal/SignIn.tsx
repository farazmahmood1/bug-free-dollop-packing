"use client";

import { useLang, useT } from "@/components/Lang";
import { startTransition, useActionState, useEffect, useRef } from "react";
import { signInAction, type SignInState } from "@/app/[lang]/(site)/portal/actions";
import { localLink } from "@/lib/lang";
import { inputBox } from "../inputBox";

export function SignIn() {
  const t = useT();
  const lang = useLang();
  const [state, action, pending] = useActionState<SignInState, FormData>(signInAction, {});
  const code = useRef<HTMLInputElement>(null);
  const sent = Boolean(state.email);
  useEffect(() => { if (sent) code.current?.focus(); }, [sent]);

  return (
    <form
      action={action}
      onSubmit={(e) => {
        // Sending it ourselves keeps what was typed, and the button says which step this is.
        e.preventDefault();
        const button = (e.nativeEvent as SubmitEvent).submitter;
        const data = new FormData(e.currentTarget, button);
        startTransition(() => action(data));
      }}
      className="mt-8 grid gap-4"
    >
      <input type="hidden" name="lang" value={lang} />
      <div>
        <label htmlFor="portal-email" className="mb-2 block">{t("Email")}</label>
        <input id="portal-email" name="email" type="email" autoComplete="email" required maxLength={150} readOnly={sent} defaultValue={state.email} className={`${inputBox} h-13 border-ink/45 read-only:text-ink/75`} />
      </div>
      {sent && (
        <div>
          <p className="mb-4">{t("If there is an account for this email, a code is on its way. It works for 10 minutes.")}</p>
          <label htmlFor="portal-code" className="mb-2 block">{t("6-digit code")}</label>
          <input ref={code} id="portal-code" name="code" inputMode="numeric" autoComplete="one-time-code" maxLength={10} className={`${inputBox} h-13 border-ink/45 text-xl tracking-[0.3em]`} />
        </div>
      )}
      <p role="status" className="min-h-6">{t(state.message)}</p>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <button type="submit" name="step" value={sent ? "code" : "email"} disabled={pending} className="btn h-13 px-7 disabled:opacity-60">{t(pending ? "One moment" : sent ? "Sign in" : "Send me a code")}</button>
        {sent && <button type="submit" name="step" value="again" formNoValidate disabled={pending} className="underline underline-offset-4 hover:decoration-orange">{t("Send a new code")}</button>}
        {sent && <a href={localLink(lang, "/portal/login")} className="underline underline-offset-4 hover:decoration-orange">{t("Use another email")}</a>}
      </div>
    </form>
  );
}
