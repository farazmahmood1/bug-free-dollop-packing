"use server";

import { fileProblem, type Form, forms, type FormKind, maxLength } from "@/content/forms";
import { queueEmails } from "@/lib/alerts";
import { saveSubmission } from "@/lib/submissions";

export type FormState = {
  status: "idle" | "error" | "done";
  name?: string;
  message?: string;
  errors?: Partial<Record<string, string>>;
  values?: Record<string, string>;
};

export async function submitForm(_previous: FormState, data: FormData): Promise<FormState> {
  const kind = data.get("form") as FormKind;
  if (typeof kind !== "string" || !Object.hasOwn(forms, kind)) return { status: "error", message: "This form is not available." };
  const form: Form = forms[kind];
  const values: Record<string, string> = {};
  const errors: Record<string, string> = {};

  let file: File | undefined;

  for (const f of form.fields) {
    if (f.type === "file") {
      const picked = data.get(f.name);
      if (!(picked instanceof File) || picked.size === 0) continue;
      const problem = fileProblem(picked);
      if (problem) errors[f.name] = problem;
      else file = picked;
      continue;
    }
    if (f.type === "checks") {
      values[f.name] = f.options!.filter((o) => data.getAll(f.name).includes(o)).join(", ");
      continue;
    }
    const raw = data.get(f.name);
    const value = typeof raw === "string" ? raw.trim() : "";
    values[f.name] = value.slice(0, maxLength(f));
    if (!value) {
      if (f.required) errors[f.name] = f.options ? "Choose one option." : f.name === "message" ? "Tell us what you need." : `Enter your ${f.label.toLowerCase()}.`;
    } else if (value.length > maxLength(f)) errors[f.name] = `Use ${maxLength(f)} characters or fewer.`;
    else if (f.options && !f.options.includes(value)) errors[f.name] = "Choose one option.";
    else if (f.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) errors[f.name] = "Enter a full email address, such as name@example.com.";
    else if (f.type === "tel" && !/^\+?[\d\s()-]{7,20}$/.test(value)) errors[f.name] = "Enter a phone number using digits only.";
  }
  if (form.consent && data.get("consent") !== "on") errors.consent = "Tick this box so we can contact you.";
  else if (form.consent) values.consent = "on";

  if (Object.keys(errors).length) return { status: "error", message: "Check the highlighted fields.", errors, values };

  // Hidden field that people never see. Only automated spam fills it in.
  if (data.get("website")) return { status: "done", name: values.firstName };

  try {
    await saveSubmission(kind, values, file);
    queueEmails();
  } catch (error) {
    console.error("Could not save a form entry", error);
    return { status: "error", message: "Something went wrong and your details were not sent. Please try again.", values };
  }
  return { status: "done", name: values.firstName };
}
