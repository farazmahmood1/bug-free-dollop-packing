"use client";

import { useT } from "@/components/Lang";
import Link from "@/components/Link";
import { useSearchParams } from "next/navigation";
import { startTransition, useActionState, useEffect, useRef } from "react";
import { submitForm, type FormState } from "@/app/actions";
import { type Form, forms, type FormKind, maxLength } from "@/content/forms";
import { groups, products } from "@/content/products";
import { FilePicker } from "./fields";
import { inputBox } from "./inputBox";
import { rich } from "./rich";

/** `preset` fills in fields for visitors who arrive from a particular page. */
type Props = { kind: FormKind; preset?: Record<string, string> };

export function SignupForm({ kind, preset }: Props) {
  const t = useT();
  const form: Form = forms[kind];
  const [state, action, pending] = useActionState<FormState, FormData>(submitForm, { status: "idle" });
  const done = useRef<HTMLDivElement>(null);
  const element = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.status === "done") done.current?.focus();
    if (state.errors) element.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus();
  }, [state]);

  if (state.status === "done") {
    return (
      <div ref={done} tabIndex={-1} role="status" className="rounded-lg border border-ink/40 p-8 outline-none lg:p-10">
        <svg viewBox="0 0 40 40" className="size-12" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
          <circle cx="20" cy="20" r="18" />
          <path d="m12 20.5 5.5 5.5L28.5 15" />
        </svg>
        <p className="mt-6 text-[clamp(1.6rem,2vw,2.3rem)] leading-tight font-light">{t("Thank you, {name}.", { name: state.name ?? "" })}</p>
        <p className="mt-3 text-lg">{t(form.done)}</p>
      </div>
    );
  }

  return (
    <form
      ref={element}
      action={action}
      onSubmit={(e) => {
        // Sending it ourselves keeps what the visitor typed if something needs fixing.
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        startTransition(() => action(data));
      }}
      className="grid grid-cols-2 gap-2"
    >
      {/* Sent as a field. Using submitForm.bind() here makes a new function on every render, which can freeze the server. */}
      <input type="hidden" name="form" value={kind} />
      {form.fields.map((f) => {
        const error = state.errors?.[f.name];
        const id = `${kind}-${f.name}`;
        const label = f.required ? `${t(f.label)}*` : t(f.label);
        const value = state.values?.[f.name] ?? preset?.[f.name] ?? "";
        if (f.type === "file") return <div key={f.name} className="col-span-2 mt-2"><FilePicker id={id} error={error} /></div>;
        if (f.type === "checks") {
          return (
            <fieldset key={f.name} className="col-span-2 py-3">
              <legend className="float-left mb-3 w-full text-lg font-light">{t(f.label)}</legend>
              <div className="clear-both flex flex-wrap gap-x-7 gap-y-2">
                {f.options!.map((o) => (
                  <label key={o} className="flex items-center gap-2.5 py-1">
                    <input type="checkbox" name={f.name} value={o} defaultChecked={value.split(", ").includes(o)} className="size-4.5 accent-ink" />
                    {t(o)}
                  </label>
                ))}
              </div>
            </fieldset>
          );
        }
        const shared = {
          id,
          name: f.name,
          required: f.required,
          defaultValue: value,
          "aria-invalid": error ? true : undefined,
          "aria-describedby": error ? `${id}-error` : undefined,
          className: `${inputBox} ${error ? "border-[#b3261e]" : "border-ink/45"}`,
        };
        return (
          <div key={f.name} className={f.half ? "col-span-2 sm:col-span-1" : "col-span-2"}>
            <label htmlFor={id} className="sr-only">{label}</label>
            {f.options ? (
              <div className="relative">
                <select {...shared} className={`${shared.className} h-15 appearance-none pe-12`}>
                  <option value="" disabled>{label}</option>
                  {f.options.map((o) => <option key={o} className="bg-ivory">{t(o)}</option>)}
                </select>
                <svg viewBox="0 0 20 20" className="pointer-events-none absolute top-1/2 end-4 size-5 -translate-y-1/2" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden>
                  <path d="m5 7.5 5 5 5-5" />
                </svg>
              </div>
            ) : f.type === "textarea" ? (
              <textarea {...shared} rows={4} maxLength={maxLength(f)} placeholder={label} className={`${shared.className} block py-4`} />
            ) : (
              <input {...shared} type={f.type ?? "text"} autoComplete={f.autoComplete} maxLength={maxLength(f)} placeholder={label} className={`${shared.className} h-15`} />
            )}
            {error && <p id={`${id}-error`} className="px-1 pt-1.5 pb-1 text-sm text-[#b3261e]">{t(error)}</p>}
          </div>
        );
      })}

      <div className="hidden" aria-hidden>
        <input name="website" tabIndex={-1} autoComplete="off" />
      </div>

      {form.consent && <div className="col-span-2 mt-2">
        <label className="flex items-start gap-3 px-1 py-1">
          <input
            type="checkbox"
            name="consent"
            required
            defaultChecked={state.values?.consent === "on"}
            aria-invalid={state.errors?.consent ? true : undefined}
            className="mt-1 size-4.5 shrink-0 accent-ink"
          />
          {t(form.consent)}
        </label>
        {state.errors?.consent && <p className="px-1 text-sm text-[#b3261e]">{t(state.errors.consent)}</p>}
      </div>}
      <div className="col-span-2 mt-3 flex flex-wrap items-center gap-5">
        <button type="submit" disabled={pending} className="btn h-12 px-6 disabled:opacity-60">{t(pending ? "Sending" : form.button)}</button>
        {state.status === "error" && <p role="alert" className="text-[#b3261e]">{t(state.message)}</p>}
      </div>
      <p className="col-span-2 mt-2 px-1 text-sm text-ink/75">
        {rich(t("Our <a>privacy policy</a> explains how we use your details."), (words) => <Link href="/privacy-policy" className="underline underline-offset-4 hover:text-ink hover:decoration-orange">{words}</Link>)}
      </p>
    </form>
  );
}

/** Picks "Rewards" for visitors who come from the Rewards page (/waitlist?for=rewards). */
export function WaitlistForm() {
  const rewards = useSearchParams().get("for") === "rewards";
  return <SignupForm kind="waitlist" preset={rewards ? { interest: "Rewards" } : undefined} />;
}

/** Fills in the product (/contact?product=kraft-mailer-box) or ticks "Sample" (/contact?for=sample). */
export function ContactForm() {
  const t = useT();
  const params = useSearchParams();
  const product = products.find((p) => p.slug === params.get("product"));
  const preset: Record<string, string> = {};
  if (product) {
    preset.need = groups.find((g) => g.id === product.group)!.name;
    preset.message = `${t("I would like a price for: {name}.", { name: product.name })} `;
    preset.help = "Price";
  }
  if (params.get("for") === "sample") preset.help = "Sample";
  // The key starts a fresh form when the visitor follows a link to the same page.
  return <SignupForm key={params.toString()} kind="contact" preset={preset} />;
}
