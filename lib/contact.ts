import * as z from "zod/mini";

export const REASONS = [
  { value: "internship", label: "Internship" },
  { value: "full_time", label: "Full-time role" },
  { value: "freelance", label: "Freelance project" },
  { value: "other", label: "Something else" },
] as const;

/** The same rules as ContactIn in api/_core/models/requests.py, which has the last word. */
export const contactSchema = z.object({
  name: z
    .string()
    .check(
      z.trim(),
      z.minLength(2, "Enter your name."),
      z.maxLength(80, "Keep your name under 80 characters."),
    ),
  email: z
    .string()
    .check(
      z.trim(),
      z.regex(z.regexes.email, "Enter an email address like name@example.com."),
      z.maxLength(254, "This email address is too long."),
    ),
  company: z.string().check(z.trim(), z.maxLength(120, "Keep the company under 120 characters.")),
  reason: z.enum(["internship", "full_time", "freelance", "other"], "Choose a reason."),
  message: z
    .string()
    .check(
      z.trim(),
      z.minLength(20, "Write at least 20 characters."),
      z.maxLength(4000, "Keep the message under 4,000 characters."),
    ),
  /** Hidden from people. Only bots fill it in. */
  website: z.string(),
});

export type ContactForm = z.infer<typeof contactSchema>;
export type ContactField = keyof ContactForm;

export type SendResult =
  | { status: "sent" }
  | { status: "invalid"; fields: Partial<Record<ContactField, string>> }
  | { status: "limited"; message: string }
  | { status: "failed" };

interface ApiError {
  error?: { message?: string; fields?: Partial<Record<ContactField, string>> };
}

/** Sends the form to the API and turns every answer into something the form can show. */
export async function sendContact(form: ContactForm, elapsedMs: number): Promise<SendResult> {
  try {
    const response = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, elapsed_ms: Math.round(elapsedMs) }),
      signal: AbortSignal.timeout(20_000),
    });
    if (response.ok) return { status: "sent" };
    const { error } = (await response.json()) as ApiError;
    if (response.status === 422 && error?.fields && Object.keys(error.fields).length > 0) {
      return { status: "invalid", fields: error.fields };
    }
    if (response.status === 429 && error?.message) {
      return { status: "limited", message: error.message };
    }
    return { status: "failed" };
  } catch {
    return { status: "failed" };
  }
}
