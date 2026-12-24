"use client";

import { useLang, useT } from "@/components/Lang";
import Link from "@/components/Link";
import { useSearchParams } from "next/navigation";
import { startTransition, useActionState, useEffect, useRef } from "react";
import { trackOrder, type Tracked, type TrackState } from "@/app/[lang]/(site)/track-order/actions";
import { stages } from "@/content/tracking";
import { dayIn, eachPart } from "@/lib/lang";
import { number, rupees } from "@/lib/pricing";
import { inputBox } from "./inputBox";
import { rich } from "./rich";

const link = "underline underline-offset-4 hover:decoration-orange";

const fields = [
  { name: "order", label: "Order number", type: "text", placeholder: "PH-ABCD2345", autoComplete: "off" },
  { name: "email", label: "Email used for the order", type: "email", placeholder: "name@example.com", autoComplete: "email" },
] as const;

export function TrackOrder() {
  const t = useT();
  const preset = useSearchParams().get("order") ?? "";
  const [state, action, pending] = useActionState<TrackState, FormData>(trackOrder, {});
  const form = useRef<HTMLFormElement>(null);
  const result = useRef<HTMLElement>(null);

  useEffect(() => {
    if (state.order) result.current?.focus();
    else if (state.errors) form.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus();
  }, [state]);

  return (
    <>
      <p className="mt-6 max-w-xl text-lg text-ink/75">{t("Your order number starts with PH and was shown after you paid.")}</p>
      <form
        ref={form}
        action={action}
        noValidate
        onSubmit={(e) => {
          // Sending it ourselves keeps what the visitor typed.
          e.preventDefault();
          const data = new FormData(e.currentTarget);
          startTransition(() => action(data));
        }}
        className="mt-10 grid max-w-4xl items-start gap-x-3 gap-y-5 md:grid-cols-[1fr_1.3fr_auto]"
      >
        {fields.map((f) => {
          const error = state.errors?.[f.name];
          return (
            <div key={f.name}>
              <label htmlFor={f.name} className="mb-2 block">{t(f.label)}</label>
              <input
                id={f.name} name={f.name} type={f.type} placeholder={t(f.placeholder)} autoComplete={f.autoComplete} maxLength={150}
                defaultValue={f.name === "order" ? preset : ""}
                aria-invalid={error ? true : undefined} aria-describedby={error ? `${f.name}-error` : undefined}
                className={`${inputBox} h-13 placeholder:!text-ink/55 ${error ? "border-[#b3261e]" : "border-ink/45"}`}
              />
              {error && <p id={`${f.name}-error`} className="pt-1.5 text-sm text-[#b3261e]">{t(error)}</p>}
            </div>
          );
        })}
        <button type="submit" disabled={pending} className="btn h-13 px-7 disabled:opacity-60 md:mt-[2.1rem]">{t(pending ? "Checking" : "Track order")}</button>
      </form>
      {state.message && <p role="alert" className="mt-6 text-[#b3261e]">{t(state.message)}</p>}
      {state.order && <section ref={result} tabIndex={-1} aria-labelledby="result" className="mt-16 outline-none"><Result order={state.order} /></section>}
      <p className="mt-14 text-ink/75">{rich(t("Lost your order number, or ordered by quote? <a>Contact us</a> and we will check for you."), (words) => <Link href="/contact" className={link}>{words}</Link>)}</p>
    </>
  );
}

function Result({ order }: { order: Tracked }) {
  const t = useT();
  const lang = useLang();
  const day = (date: string) => (Number.isNaN(Date.parse(date)) ? date : dayIn(lang, new Date(date)));
  const paid = order.status === "paid";
  const cancelled = order.status === "cancelled", checking = order.status === "checking payment";
  // Nothing goes to a courier when the customer collects the order.
  const steps = stages.map((s) => (order.pickup && s.id === "sent" ? { ...s, name: "Ready to collect", text: "Your order is ready. Contact us to agree a time to collect it." } : order.pickup && s.id === "delivered" ? { ...s, name: "Collected", text: "You have your order. If anything is wrong, tell us within 5 days." } : s));
  const stage = steps[order.stage];
  const finished = order.stage === stages.length - 1;
  const facts = [
    ["Order number", order.id],
    ["Ordered on", day(order.placed)],
    order.pickup ? ["Getting it", "You collect it"] : ["Delivery to", order.city],
    ...(paid && order.expected && !finished ? [["Expected", day(order.expected)]] : []),
    ["Total", rupees(order.total)],
    ...(paid ? [["Paid", rupees(order.received)]] : []),
    ...(paid && order.received < order.total ? [["To pay in cash", rupees(order.total - order.received)]] : []),
  ];
  return (
    <div className="grid gap-12 border-t border-ink/30 pt-10 lg:grid-cols-[1fr_24rem] lg:gap-20">
      <div>
        <h2 id="result" className="text-[clamp(1.9rem,2.6vw,3.2rem)] leading-tight font-light">{t(paid ? stage.name : cancelled ? "Order cancelled" : checking ? "Checking your transfer" : "Payment not received")}</h2>
        <p className="mt-3 max-w-xl text-lg text-ink/75">
          {t(paid ? stage.text : cancelled ? "This order was cancelled. If you have a question about it or your refund, contact us." : checking ? "You gave us a transaction ID and we are looking for the money. We start your order as soon as we find it." : "We have not received a payment for this order, so we have not started it. To pay by JazzCash or Easypaisa, open the link in our email. If you have already paid, contact us and we will check.")}
        </p>
        {order.test && <p className="mt-3">{t("This is a test order. No money was taken.")}</p>}
        {paid && order.courier && (
          <p className="mt-6 text-lg">
            {order.courier.name}{order.courier.number && `, ${t("tracking number")} ${order.courier.number}`}{" "}
            {order.courier.link.startsWith("https://") && <a href={order.courier.link} target="_blank" rel="noreferrer" className={link}>{t("Follow the parcel")}</a>}
          </p>
        )}
        {paid && (
          <ol className="mt-10">
            {steps.map((s, i) => {
              const done = i < order.stage || finished;
              const here = i === order.stage;
              return (
                <li key={s.id} aria-current={here ? "step" : undefined} className="relative flex gap-5 pb-9 last:pb-0">
                  {i < stages.length - 1 && <span aria-hidden className={`absolute top-8 bottom-0 start-4 w-px ${i < order.stage ? "bg-ink" : "bg-ink/25"}`} />}
                  <span aria-hidden className={`grid size-8 shrink-0 place-items-center rounded-full border ${done ? "border-ink bg-ink text-cream" : here ? "border-orange bg-orange" : "border-ink/35"}`}>
                    {done && <svg viewBox="0 0 20 20" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="m4.5 10.5 3.7 3.7 7.3-8" /></svg>}
                  </span>
                  <span className={`pt-1 text-lg ${here ? "font-semibold" : done ? "" : "text-ink/65"}`}>
                    {t(s.name)}<span className="sr-only">{t(done ? ", done" : here ? ", now" : ", not started")}</span>
                  </span>
                </li>
              );
            })}
          </ol>
        )}
      </div>
      <div className="h-fit rounded-2xl bg-cream p-7 lg:p-8">
        <h3 className="text-2xl font-light">{t("Your order")}</h3>
        <ul className="mt-5 grid gap-4 border-b border-ink/30 pb-5">
          {order.items.map((i, n) => (
            <li key={n}>
              <p>{t("{name}, {quantity} pieces", { name: t(i.name), quantity: number(i.quantity) })}</p>
              <p className="mt-1 text-sm text-ink/75">{eachPart(t, i.details)}</p>
            </li>
          ))}
        </ul>
        <dl className="mt-5 grid gap-3">
          {facts.map(([k, v]) => <div key={k} className="flex justify-between gap-4"><dt className="text-ink/75">{t(k)}</dt><dd className="text-end">{t(v)}</dd></div>)}
        </dl>
      </div>
    </div>
  );
}
