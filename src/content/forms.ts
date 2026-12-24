import { groups } from "./products";

/** Fields for each form. The server checks entries against the same list. */

export type FieldName = "firstName" | "lastName" | "email" | "phone" | "company" | "interest" | "volume" | "message" | "need" | "country" | "source" | "size" | "quantity" | "help" | "file";

export type Field = {
  name: FieldName;
  label: string;
  type?: "text" | "email" | "tel" | "textarea" | "checks" | "file";
  autoComplete?: string;
  required?: boolean;
  half?: boolean;
  /** Choices for a dropdown, or the boxes to tick when type is "checks". */
  options?: string[];
};

const person: Field[] = [
  { name: "firstName", label: "First name", autoComplete: "given-name", required: true, half: true },
  { name: "lastName", label: "Last name", autoComplete: "family-name", required: true, half: true },
  { name: "email", label: "Email", type: "email", autoComplete: "email", required: true, half: true },
  { name: "phone", label: "Phone or WhatsApp", type: "tel", autoComplete: "tel", half: true },
];

const country: Field = { name: "country", label: "Where should we deliver?", required: true, options: ["Pakistan", "United States", "Another country"] };

export type Form = { fields: Field[]; consent?: string; button: string; done: string };

export const forms = {
  contact: {
    fields: [
      { name: "need", label: "What do you need?", required: true, options: [...groups.map((g) => g.name), "Something else"] },
      country,
      { name: "source", label: "Where did you hear about us?", options: ["Google", "Facebook or Instagram", "LinkedIn", "AI (ChatGPT, Gemini, Claude)", "A friend or colleague", "Other"] },
      ...person,
      { name: "size", label: "Inside size in mm (L x W x H)", half: true },
      { name: "quantity", label: "Quantity", half: true },
      { name: "help", label: "How can we help?", type: "checks", options: ["Price", "Sample", "Artwork", "Other"] },
      { name: "message", label: "Tell us about your product", type: "textarea", required: true },
      { name: "file", label: "Attach a file", type: "file" },
    ],
    button: "Send enquiry",
    done: "We have your enquiry and will reply using the details you gave us.",
  },
  waitlist: {
    fields: [
      ...person,
      { name: "company", label: "Company", autoComplete: "organization" },
      { name: "interest", label: "What would you like to hear about?", required: true, options: ["New products", "Rewards", "B2B portal", "Everything"] },
    ],
    consent: "I agree to receive emails from The Package House",
    button: "Join the waitlist",
    done: "You are on the list. We will email you when there is news.",
  },
  b2b: {
    fields: [
      ...person,
      { name: "company", label: "Company", autoComplete: "organization", required: true },
      { name: "volume", label: "How often do you order packaging?", required: true, options: ["Every week", "Every month", "A few times a year", "This is our first order"] },
      country,
      { name: "message", label: "What do you order, and for how many branches?", type: "textarea" },
    ],
    consent: "I agree to be contacted about this application",
    button: "Send application",
    done: "We have your application and will reply using the details you gave us.",
  },
} satisfies Record<string, Form>;

export type FormKind = keyof typeof forms;
/** Files people can attach. 4 MB keeps within the limits of most web hosts. */
export const upload = { types: ["pdf", "ai", "eps", "svg", "png", "jpg", "jpeg"], maxBytes: 4 * 1024 * 1024 };

export const fileProblem = (file: { name: string; size: number }) => {
  const type = file.name.split(".").pop()?.toLowerCase() ?? "";
  if (!upload.types.includes(type)) return "Use a PDF, AI, EPS, SVG, PNG or JPG file.";
  if (file.size > upload.maxBytes) return "Use a file under 4 MB, or paste a link to it in your message.";
  return null;
};

export const maxLength = (f: Field) => (f.type === "textarea" ? 2000 : 150);
