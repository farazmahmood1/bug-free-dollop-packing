"use client";

/** Keeps what was typed at checkout for this tab only, in case the customer comes back from the payment page. */
const DRAFT = "package-house-checkout";
export const readDraft = (): Record<string, string> => {
  try { return JSON.parse(sessionStorage.getItem(DRAFT) ?? "{}") ?? {}; } catch { return {}; }
};
export const saveDraft = (draft: Record<string, string>) => {
  try { sessionStorage.setItem(DRAFT, JSON.stringify(draft)); } catch {}
};
/** Adds a line to the order notes, once. */
export function addNote(text: string) {
  const draft = readDraft();
  if (draft.notes?.includes(text)) return;
  saveDraft({ ...draft, notes: [draft.notes, text].filter(Boolean).join("\n").slice(0, 500) });
}
