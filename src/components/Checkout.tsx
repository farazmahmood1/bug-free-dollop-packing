"use client";

import { useLang, useT } from "@/components/Lang";
import { eachPart } from "@/lib/lang";
import Link from "@/components/Link";
import { useSearchParams } from "next/navigation";
import { startTransition, useActionState, useEffect, useRef, useState } from "react";
import { type CheckoutState, startCheckout } from "@/app/[lang]/(site)/checkout/actions";
import { priceBook } from "@/content/prices";
import { leadDays } from "@/content/site";
import { useCart } from "@/lib/cart";
import type { Branch } from "@/lib/account";
import { type Method, methodTexts } from "@/content/payments";
import { advancePercent, cartTotal, describe, discountOn, dueNow, type Item, itemKey, number, type Plan, priceOf, productOf, rupees } from "@/lib/pricing";
import { readDraft, saveDraft } from "./checkoutDraft";
import { sendDesigns } from "./design/send";
import { FilePicker } from "./fields";
import { inputBox } from "./inputBox";
import { rich } from "./rich";
import { SampleNote } from "./SampleNote";

type Field = { name: string; label: string; type?: string; autoComplete: string; max: number; half?: boolean };
const contactFields: Field[] = [
  { name: "name", label: "Full name", autoComplete: "name", max: 100 },
  { name: "email", label: "Email", type: "email", autoComplete: "email", max: 150, half: true },
  { name: "phone", label: "Phone or WhatsApp", type: "tel", autoComplete: "tel", max: 20, half: true },
];
const addressFields: Field[] = [
  { name: "address", label: "Street address", autoComplete: "street-address", max: 300 },
  { name: "city", label: "City", autoComplete: "address-level2", max: 80 },
];

function Problem({ id, text }: { id: string; text?: string }) {
  const t = useT();
  return text ? <p id={id} className="px-1 pt-1.5 text-sm text-[#b3261e]">{t(text)}</p> : null;
}

type Business = { name: string; email: string; phone: string; company: string; discount: number };
type Props = { methods: { id: Method; name: string }[]; account: Business | null; branches: Branch[] };

const radio = "flex min-h-15 cursor-pointer items-center gap-4 rounded-md border border-ink/45 px-4 py-3 transition-colors hover:border-ink has-checked:border-ink has-checked:bg-cream";

export function Checkout(props: Props) {
  const t = useT();
  const cart = useCart();
  if (!cart) return <div className="min-h-[60svh]" aria-busy="true" />;
  if (!cart.length) {
    return (
      <>
        <p className="mt-6 text-lg text-ink/75">{t("Your cart is empty. Add a product before you check out.")}</p>
        <Link href="/shop" className="btn mt-9 h-13 px-7">{t("See box styles")}</Link>
      </>
    );
  }
  return <CheckoutForm cart={cart} {...props} />;
}

function CheckoutForm({ cart, methods, account, branches }: Props & { cart: Item[] }) {
  const t = useT();
  const lang = useLang();
  const cancelled = useSearchParams().get("payment") === "cancelled";
  const [state, action, pending] = useActionState<CheckoutState, FormData>(startCheckout, {});
  const [draft] = useState((): Record<string, string> => ({ ...(account && { name: account.name, phone: account.phone }), ...readDraft(), ...(account && { email: account.email }) }));
  const [plan, setPlan] = useState<Plan>(draft.plan === "advance" ? "advance" : "full");
  const [method, setMethod] = useState(methods.find((m) => m.id === draft.method)?.id ?? (methods.length === 1 ? methods[0].id : ""));
  const [place, setPlace] = useState({ address: draft.address ?? "", city: draft.city ?? "" });
  const [area, setArea] = useState(draft.area ?? "");
  const form = useRef<HTMLFormElement>(null);
  const fee = priceBook.delivery.find((d) => d.id === area)?.fee;
  const pickup = area === "pickup";
  const items = cartTotal(cart);
  const discount = account ? discountOn(items, account.discount) : 0;
  const total = items - discount + (fee ?? 0);
  const now = dueNow(total, plan);
  const [sending, setSending] = useState(false);
  const [unsent, setUnsent] = useState<string | null>(null);
  const busy = pending || sending;
  const designed = cart.filter((i) => i.design).length;

  useEffect(() => {
    if (state.errors) form.current?.querySelector<HTMLElement>("[aria-invalid=true], [data-invalid=true]")?.focus();
  }, [state]);

  useEffect(() => {
    // Pressing Back on the payment page can bring this page back frozen mid-send. Start it afresh.
    const onShow = (e: PageTransitionEvent) => e.persisted && window.location.reload();
    window.addEventListener("pageshow", onShow);
    return () => window.removeEventListener("pageshow", onShow);
  }, []);

  const field = (f: Field) => {
    const error = state.errors?.[f.name];
    return (
      <div key={f.name} className={f.half ? "col-span-2 sm:col-span-1" : "col-span-2"}>
        <label htmlFor={f.name} className="sr-only">{t(f.label)}</label>
        <input
          id={f.name} name={f.name} type={f.type ?? "text"} autoComplete={f.autoComplete} maxLength={f.max} required
          placeholder={`${t(f.label)}*`}
          {...(f.name === "address" || f.name === "city"
            ? { value: place[f.name], onChange: (e: React.ChangeEvent<HTMLInputElement>) => setPlace({ ...place, [f.name]: e.target.value }) }
            : { defaultValue: draft[f.name] ?? "" })}
          readOnly={f.name === "email" && Boolean(account)}
          aria-invalid={error ? true : undefined} aria-describedby={error ? `${f.name}-error` : undefined}
          className={`${inputBox} h-15 ${error ? "border-[#b3261e]" : "border-ink/45"}`}
        />
        <Problem id={`${f.name}-error`} text={error} />
      </div>
    );
  };
  const legend = "mb-4 text-2xl font-light";

  return (
    <form
      ref={form}
      action={action}
      onSubmit={(e) => {
        // Sending it ourselves keeps what the visitor typed if something needs fixing.
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        const typed = ["name", "email", "phone", "address", "city", "area", "notes", "plan", "method"].map((k) => [k, String(data.get(k) ?? "")]);
        saveDraft(Object.fromEntries(typed));
        setUnsent(null);
        if (!designed) { startTransition(() => action(data)); return; }
        // Designs are only in this browser until now, so they go ahead of the order.
        setSending(true);
        sendDesigns(cart)
          .then((ready) => { data.set("cart", JSON.stringify(ready)); startTransition(() => action(data)); })
          .catch((problem: Error) => setUnsent(problem.message))
          .finally(() => setSending(false));
      }}
      className="mt-10 grid gap-12 lg:grid-cols-[1fr_26rem] lg:gap-20"
    >
      <div className="grid content-start gap-11">
        {cancelled && <p role="status" className="rounded-lg border border-ink/40 px-5 py-4">{t("Payment was not finished and you have not been charged. Your cart is still here.")}</p>}
        <fieldset>
          <legend className={legend}>{t("Your details")}</legend>
          {account && <p className="mb-4 text-ink/75">{rich(t("Signed in as {company}. This order will show in your <a>business portal</a>.", { company: account.company }), (words) => <Link href="/portal" className="underline underline-offset-4 hover:decoration-orange">{words}</Link>)}</p>}
          <div className="grid grid-cols-2 gap-2">{contactFields.map(field)}</div>
        </fieldset>
        <fieldset>
          <legend className={legend}>{t("Delivery")}</legend>
          <div className="grid gap-2">
            {priceBook.delivery.map((d) => (
              <label key={d.id} className={radio}>
                <input
                  type="radio" name="area" value={d.id} required checked={area === d.id} onChange={() => setArea(d.id)}
                  data-invalid={state.errors?.area ? true : undefined} className="size-4.5 accent-ink"
                />
                <span className="flex-1">{t(d.name)}<span className="block text-sm text-ink/75">{t(d.text)}</span></span>
                <span>{d.fee ? rupees(d.fee) : t("Free")}</span>
              </label>
            ))}
            <Problem id="area-error" text={state.errors?.area} />
          </div>
          {!pickup && branches.length > 0 && (
            <select
              aria-label={t("Fill in one of your branches")} defaultValue="" className={`${inputBox} mt-2 h-15 border-ink/45`}
              onChange={(e) => { const b = branches.find((v) => v.id === e.target.value); if (b) setPlace({ address: b.address, city: b.city }); }}
            >
              <option value="" disabled>{t("Choose a branch, or type an address")}</option>
              {branches.map((b) => <option key={b.id} value={b.id} className="bg-ivory">{b.name}, {b.city}</option>)}
            </select>
          )}
          {!pickup && <div className="mt-2 grid grid-cols-2 gap-2">{addressFields.map(field)}</div>}
          <label className="mt-4 flex items-start gap-3">
            <input type="checkbox" name="rush" className="mt-1 size-4.5 shrink-0 accent-ink" />
            <span>{t("I need this sooner")}<span className="block text-sm text-ink/75">{t("Orders usually arrive about {leadDays} days after you approve the proof. For a rush order we confirm the date and any extra cost before we print.", { leadDays })}</span></span>
          </label>
        </fieldset>
        <fieldset>
          <legend className={legend}>{t("Artwork and notes")}</legend>
          <p className="mb-4 max-w-xl text-ink/75">{t(designed === cart.length ? "Your design goes with this order. Attach a file only if there is something to add." : "Attach your logo or design if it is ready. If not, we will ask for it after you order.")}</p>
          <FilePicker id="file" error={state.errors?.file} />
          <label htmlFor="notes" className="sr-only">{t("Notes for your order")}</label>
          <textarea
            id="notes" name="notes" rows={3} maxLength={500} placeholder={t("Notes for your order")} defaultValue={draft.notes ?? ""}
            aria-invalid={state.errors?.notes ? true : undefined}
            className={`${inputBox} mt-4 block border-ink/45 py-4`}
          />
          <Problem id="notes-error" text={state.errors?.notes} />
        </fieldset>
        <fieldset>
          <legend className={legend}>{t("Payment")}</legend>
          <div className="grid gap-2">
            {([["full", "Pay in full now", total], ["advance", `Pay ${advancePercent}% now, the rest in cash ${pickup ? "when you collect" : "on delivery"}`, dueNow(total, "advance")]] as const).map(([id, name, amount]) => (
              <label key={id} className={radio}>
                <input type="radio" name="plan" value={id} checked={plan === id} onChange={() => setPlan(id)} className="size-4.5 accent-ink" />
                <span className="flex-1">{t(name)}</span>
                <span>{fee === undefined ? "" : rupees(amount)}</span>
              </label>
            ))}
            <Problem id="plan-error" text={state.errors?.plan} />
          </div>
          {methods.length > 0 && (
            <div className="mt-6 grid gap-2" role="radiogroup" aria-label={t("How to pay")}>
              {methods.map((m) => (
                <label key={m.id} className={radio}>
                  <input type="radio" name="method" value={m.id} required checked={method === m.id} onChange={() => setMethod(m.id)} data-invalid={state.errors?.method ? true : undefined} className="size-4.5 accent-ink" />
                  <span className="flex-1">{t(m.name)}<span className="block text-sm text-ink/75">{t(methodTexts[m.id])}</span></span>
                </label>
              ))}
              <Problem id="method-error" text={state.errors?.method} />
            </div>
          )}
        </fieldset>
        <div className="hidden" aria-hidden><input name="website" tabIndex={-1} autoComplete="off" /></div>
      </div>

      <section aria-labelledby="order" className="h-fit rounded-2xl bg-cream p-7 lg:sticky lg:top-28 lg:p-8">
        <div className="flex items-baseline justify-between gap-4">
          <h2 id="order" className="text-2xl font-light">{t("Your order")}</h2>
          <Link href="/cart" className="underline underline-offset-4 hover:decoration-orange">{t("Edit")}</Link>
        </div>
        <ul className="mt-5 grid gap-4 border-b border-ink/30 pb-5">
          {cart.map((i) => (
            <li key={itemKey(i)} className="grid grid-cols-[1fr_auto] gap-4">
              <div>
                <p>{t("{name}, {quantity} pieces", { name: t(productOf(i).name), quantity: number(i.quantity) })}</p>
                <p className="mt-1 text-sm text-ink/75">{eachPart(t, describe(i))}{t(". ")}{i.design && `${t("With your design.")} `}{t("Includes one-time setup.")}</p>
              </div>
              <p>{rupees(priceOf(i).total)}</p>
            </li>
          ))}
        </ul>
        <dl className="mt-5 grid gap-3">
          <div className="flex justify-between gap-4"><dt>{t("Items")}</dt><dd>{rupees(items)}</dd></div>
          {discount > 0 && <div className="flex justify-between gap-4"><dt>{t("Business discount, {discount}%", { discount: account!.discount })}</dt><dd><bdi>-{rupees(discount)}</bdi></dd></div>}
          <div className="flex justify-between gap-4"><dt>{t(pickup ? "Pickup" : "Delivery")}</dt><dd className={fee === undefined ? "text-ink/75" : ""}>{fee ? rupees(fee) : t(fee === undefined ? "Choose above" : "Free")}</dd></div>
          <div aria-live="polite" className="mt-1 flex items-baseline justify-between gap-4 border-t border-ink/30 pt-4">
            <dt className="text-lg">{t("Total")}</dt><dd className="text-3xl font-light">{rupees(total)}</dd>
          </div>
          {plan === "advance" && fee !== undefined && (
            <>
              <div className="flex justify-between gap-4 font-medium"><dt>{t("To pay now")}</dt><dd>{rupees(now)}</dd></div>
              <div className="flex justify-between gap-4 text-ink/75"><dt>{t(pickup ? "In cash when you collect" : "In cash on delivery")}</dt><dd>{rupees(total - now)}</dd></div>
            </>
          )}
        </dl>
        <SampleNote />
        <label className="mt-6 flex items-start gap-3">
          <input type="checkbox" name="terms" required aria-invalid={state.errors?.terms ? true : undefined} className="mt-1 size-4.5 shrink-0 accent-ink" />
          <span>
            {rich(
              t("I accept the <a>terms</a> and have read the <b>privacy policy</b>"),
              (words) => <Link href="/terms-conditions" target="_blank" className="underline underline-offset-4 hover:decoration-orange">{words}</Link>,
              (words) => <Link href="/privacy-policy" target="_blank" className="underline underline-offset-4 hover:decoration-orange">{words}</Link>,
            )}
          </span>
        </label>
        <Problem id="terms-error" text={state.errors?.terms} />
        <input type="hidden" name="cart" value={JSON.stringify(cart)} />
        <input type="hidden" name="total" value={total} />
        <input type="hidden" name="lang" value={lang} />
        <button type="submit" disabled={busy} className="btn mt-6 h-13 w-full px-7 disabled:opacity-60">{t(sending ? "Sending your design" : pending ? "Opening payment" : "Continue to payment")}</button>
        {(unsent ?? state.message) && !busy && <p role="alert" className="mt-4 text-[#b3261e]">{t(unsent ?? state.message)}</p>}
        {method && <p className="mt-4 text-sm text-ink/75">{t(method === "card" ? "You enter your card on Stripe's secure page. We never see your card number." : "On the next page we show you where to send the money. We start when it reaches us.")}</p>}
      </section>
    </form>
  );
}
