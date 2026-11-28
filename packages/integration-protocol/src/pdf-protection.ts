import { z } from "zod";

/** Versioned recipient convention; credentials remain transient and never enter send history. */
export const pdfRecipientProtectionSchema = z.object({
  lastName: z.string().trim().min(1).max(100).refine(value => /^[\p{L}\p{M}\p{N} '\u2019-]+$/u.test(value) && /[\p{L}\p{N}]/u.test(value), "Enter the recipient’s last name"),
  dateOfBirth: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine(value => {
    const date = new Date(`${value}T00:00:00.000Z`);
    return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value && value >= "1800-01-01" && date.getTime() <= Date.now();
  }, "Enter a valid date of birth"),
}).strict().refine(value => new TextEncoder().encode(value.lastName.normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{M}\p{N}]/gu, "")).length + 8 <= 127, "Last name is too long for PDF password protection");
export type PdfRecipientProtection = z.infer<typeof pdfRecipientProtectionSchema>;

export function recipientPdfPassword(input: PdfRecipientProtection): string {
  const { lastName, dateOfBirth } = pdfRecipientProtectionSchema.parse(input);
  const surname = lastName.normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{M}\p{N}]/gu, "");
  if (!surname) throw new Error("Enter the recipient’s last name");
  return surname + dateOfBirth.slice(8, 10) + dateOfBirth.slice(5, 7) + dateOfBirth.slice(0, 4);
}

export const PDF_PASSWORD_INSTRUCTIONS = "Your PDF is password-protected. To open it, enter your last name in lowercase, without spaces, apostrophes or hyphens, followed by your date of birth as DDMMYYYY. For example, Smith born on 4 February 1980 uses smith04021980. Accented letters stay accented.";
