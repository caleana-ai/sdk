import { z } from "zod";
import { externalConnectionAccountPinSchema } from "./connection.js";
import { isWellFormedExtensionText } from "./extension-validation.js";
import { integrationTimestampSchema } from "./integration-timestamp.js";

export const EMAIL_DELIVERY_LIMITS = {
  pdfBytes: 2 * 1024 * 1024,
  addressCharacters: 254,
  subjectCodePoints: 200,
  bodyCodePoints: 10_000,
  fileNameCodePoints: 255,
  providerReferenceCodePoints: 512,
} as const;

const boundedText = (maximum: number) => z.string().max(maximum * 2).refine(
  value => isWellFormedExtensionText(value) && [...value].length <= maximum,
  `Expected well-formed text of at most ${maximum} Unicode code points`,
);

const headerText = (maximum: number) => boundedText(maximum).refine(
  value => !/[\u0000-\u001f\u007f-\u009f\u2028\u2029]/u.test(value),
  "Header values must not contain controls or line separators",
);

export const EMAIL_ADDRESS_PATTERN = "^(?!\\.)(?!.*\\.\\.)([A-Z0-9_'+\\-\\.]*)[A-Z0-9_+-]@([A-Z0-9][A-Z0-9\\-]*\\.)+[A-Z]{2,}$";

export const emailAddressSchema = z.string()
  .max(EMAIL_DELIVERY_LIMITS.addressCharacters)
  .regex(new RegExp(EMAIL_ADDRESS_PATTERN, "i"), "Expected an email address")
  .refine(value => /^[\x21-\x7e]+$/.test(value), "Expected an ASCII email address")
  .refine(value => (value.split("@")[0] ?? "").length <= 64, "Email local part exceeds 64 characters");

/** User composition is not permission to send and cannot select a From address. */
export const emailMessageSchema = z.object({
  recipient: emailAddressSchema,
  subject: headerText(EMAIL_DELIVERY_LIMITS.subjectCodePoints).refine(
    value => value.trim().length > 0,
    "Email subject is required",
  ),
  body: boundedText(EMAIL_DELIVERY_LIMITS.bodyCodePoints).refine(
    value => !/[\u0000-\u0008\u000b-\u001f\u007f-\u009f]/u.test(value),
    "Plain-text body permits tabs and LF newlines, but no other controls",
  ),
}).strict();

export const emailPdfArtifactReferenceSchema = z.object({
  id: z.string().uuid(),
  documentRevisionId: z.string().uuid(),
  fileName: headerText(EMAIL_DELIVERY_LIMITS.fileNameCodePoints).refine(
    value => value === value.trim() && !/[\\/]/u.test(value) &&
      value.length > 4 && /\.pdf$/i.test(value),
    "Expected a PDF filename without path separators or surrounding whitespace",
  ),
  mediaType: z.literal("application/pdf"),
  digest: z.string().regex(/^[a-f0-9]{64}$/),
  byteLength: z.number().int().positive().max(EMAIL_DELIVERY_LIMITS.pdfBytes),
}).strict();

/** Constructed by authorized admission from verified identity and stored bytes. */
export const emailDeliveryEnvelopeSchema = z.object({
  schemaVersion: z.literal(1),
  sender: externalConnectionAccountPinSchema.extend({ address: emailAddressSchema }).strict(),
  message: emailMessageSchema,
  attachment: emailPdfArtifactReferenceSchema,
}).strict();

const providerReferenceSchema = headerText(EMAIL_DELIVERY_LIMITS.providerReferenceCodePoints)
  .refine(value => value.trim().length > 0, "Provider reference must not be blank");

/** Evidence describes an authenticated adapter result, never recipient delivery. */
export const emailSubmissionEvidenceSchema = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal("accepted"),
    acceptedAt: integrationTimestampSchema,
    providerMessageId: providerReferenceSchema.nullable(),
  }).strict(),
  z.object({
    kind: z.literal("rejected"),
    rejectedAt: integrationTimestampSchema,
    reason: z.enum([
      "invalid-recipient",
      "message-rejected",
      "authorization-required",
      "policy-denied",
      "rate-limited",
    ]),
  }).strict(),
  z.object({
    kind: z.literal("unknown"),
    observedAt: integrationTimestampSchema,
    reason: z.enum(["transport-interrupted", "response-unverifiable", "worker-interrupted"]),
  }).strict(),
]);

export type EmailMessage = z.infer<typeof emailMessageSchema>;
export type EmailPdfArtifactReference = z.infer<typeof emailPdfArtifactReferenceSchema>;
export type EmailDeliveryEnvelope = z.infer<typeof emailDeliveryEnvelopeSchema>;
export type EmailSubmissionEvidence = z.infer<typeof emailSubmissionEvidenceSchema>;
