import assert from "node:assert/strict";
import { test } from "node:test";
import {
  EMAIL_DELIVERY_LIMITS,
  emailAddressSchema,
  emailDeliveryEnvelopeSchema,
  emailMessageSchema,
  emailPdfArtifactReferenceSchema,
  emailSubmissionEvidenceSchema,
} from "./email-delivery.js";

const message = { recipient: "Recipient+report@example.com", subject: "Your report", body: "Hello,\n\nYour report is attached.\n" };
const attachment = {
  id: "10000000-0000-4000-8000-000000000002",
  documentRevisionId: "10000000-0000-4000-8000-000000000003",
  fileName: "Report.pdf",
  mediaType: "application/pdf",
  digest: "a".repeat(64),
  byteLength: 1_024,
};
const envelope = {
  schemaVersion: 1,
  sender: {
    connection: { id: "10000000-0000-4000-8000-000000000001", generation: "1" },
    account: { providerKey: "mail-adapter", issuer: "https://identity.example/tenant", subject: "account-42" },
    address: "clinician@example.com",
  },
  message,
  attachment,
};
const timestamp = "2026-11-16T03:04:05.000Z";

test("an exact reviewed message and attachment survive parsing without normalization", () => {
  const reviewed = { ...envelope, message: { ...message, subject: "  Reviewed report  ", body: "\tHello\n\n" } };
  assert.deepEqual(emailDeliveryEnvelopeSchema.parse(reviewed), reviewed);
  assert.equal(emailMessageSchema.parse(message).recipient, "Recipient+report@example.com");
});

test("composition cannot inject a sender, additional recipients, HTML or credentials", () => {
  for (const [key, value] of Object.entries({
    from: "someone-else@example.com",
    cc: ["other@example.com"], bcc: ["hidden@example.com"],
    html: "<script>bad()</script>", attachments: [attachment],
    accessToken: "secret", metadata: { bypassReview: true },
  })) {
    assert.equal(emailMessageSchema.safeParse({ ...message, [key]: value }).success, false, key);
    assert.equal(emailDeliveryEnvelopeSchema.safeParse({ ...envelope, [key]: value }).success, false, key);
  }
  assert.equal(emailMessageSchema.safeParse({ ...message, sender: envelope.sender }).success, false);
  assert.equal(emailMessageSchema.safeParse({ ...message, recipient: [message.recipient, "other@example.com"] }).success, false);
  assert.equal(emailDeliveryEnvelopeSchema.safeParse({ ...envelope, sender: { ...envelope.sender, from: "override@example.com" } }).success, false);
  assert.equal(emailDeliveryEnvelopeSchema.safeParse({ ...envelope, schemaVersion: 2 }).success, false);
});

test("email addresses reject header injection, display-name syntax and multiple recipients", () => {
  for (const recipient of [
    "recipient@example.com\r\nBcc: other@example.com",
    "Recipient <recipient@example.com>", "recipient@example.com,other@example.com",
    "recipient@example.com;other@example.com", " recipient@example.com",
    "recipient@example.com\n", "recipient@example.com\0", "é@example.com",
    "a".repeat(65) + "@example.com", "not-an-email", "one..two@example.com",
  ]) {
    assert.equal(emailAddressSchema.safeParse(recipient).success, false, recipient);
  }
});

test("subject bounds count Unicode code points and reject every header line break", () => {
  const atLimit = { ...message, subject: "😀".repeat(EMAIL_DELIVERY_LIMITS.subjectCodePoints) };
  assert.deepEqual(emailMessageSchema.parse(atLimit), atLimit);
  assert.equal(emailMessageSchema.safeParse({ ...message, subject: atLimit.subject + "x" }).success, false);
  for (const subject of ["", "   ", "x\ry", "x\ny", "x\ty", "x\0y", "x\u0085y", "x\u2028y", "x\u2029y", "\ud800"]) {
    assert.equal(emailMessageSchema.safeParse({ ...message, subject }).success, false);
  }
});

test("plain-text body preserves LF and tab, rejecting malformed or noncanonical controls", () => {
  const body = "😀".repeat(EMAIL_DELIVERY_LIMITS.bodyCodePoints);
  assert.equal(emailMessageSchema.parse({ ...message, body }).body, body);
  assert.equal(emailMessageSchema.parse({ ...message, body: "" }).body, "");
  assert.equal(emailMessageSchema.safeParse({ ...message, body: body + "x" }).success, false);
  for (const invalid of ["line\r\nline", "line\rline", "x\0y", "\u000b", "\u001b", "\u007f", "\u0085", "\ud800"]) {
    assert.equal(emailMessageSchema.safeParse({ ...message, body: invalid }).success, false);
  }
});

test("PDF references bind revision, digest and bounded decoded bytes", () => {
  const maximum = { ...attachment, byteLength: EMAIL_DELIVERY_LIMITS.pdfBytes };
  assert.deepEqual(emailPdfArtifactReferenceSchema.parse(maximum), maximum);
  for (const change of [
    { id: "latest" }, { documentRevisionId: "latest" },
    { mediaType: "text/html" }, { digest: "a".repeat(63) }, { digest: "A".repeat(64) },
    { byteLength: EMAIL_DELIVERY_LIMITS.pdfBytes + 1 }, { byteLength: 0 },
    { byteLength: 1.5 }, { byteLength: "1024" },
    { url: "https://untrusted.example/report.pdf" }, { bytesBase64: "JVBERg==" },
  ]) {
    assert.equal(emailPdfArtifactReferenceSchema.safeParse({ ...attachment, ...change }).success, false);
  }
});

test("attachment filenames cannot inject MIME headers or filesystem paths", () => {
  for (const fileName of ["", ".pdf", "../report.pdf", "folder/report.pdf", "folder\\report.pdf", "report.pdf\r\nBcc:x", "report.txt", " report.pdf", "report.pdf ", "\ud800.pdf", "x".repeat(252) + ".pdf"]) {
    assert.equal(emailPdfArtifactReferenceSchema.safeParse({ ...attachment, fileName }).success, false, fileName);
  }
  const unicodeName = "😀".repeat(251) + ".PDF";
  assert.equal(emailPdfArtifactReferenceSchema.parse({ ...attachment, fileName: unicodeName }).fileName, unicodeName);
});

test("provider acceptance supports a missing message ID without claiming delivery", () => {
  for (const providerMessageId of [null, "opaque-message-42"]) {
    const accepted = { kind: "accepted", acceptedAt: timestamp, providerMessageId };
    assert.deepEqual(emailSubmissionEvidenceSchema.parse(accepted), accepted);
    assert.equal(emailSubmissionEvidenceSchema.safeParse({ ...accepted, delivered: true }).success, false);
  }
  assert.equal(emailSubmissionEvidenceSchema.safeParse({ kind: "accepted", acceptedAt: timestamp }).success, false);
});

test("unknown evidence cannot authorize retries or masquerade as confirmed rejection", () => {
  const unknown = { kind: "unknown", observedAt: timestamp, reason: "transport-interrupted" };
  const rejected = { kind: "rejected", rejectedAt: timestamp, reason: "policy-denied" };
  assert.deepEqual(emailSubmissionEvidenceSchema.parse(unknown), unknown);
  assert.deepEqual(emailSubmissionEvidenceSchema.parse(rejected), rejected);
  for (const extra of [{ retryable: true }, { retryAfterSeconds: 30 }, { providerMessageId: "x" }, { acceptedAt: timestamp }]) {
    assert.equal(emailSubmissionEvidenceSchema.safeParse({ ...unknown, ...extra }).success, false);
  }
  assert.equal(emailSubmissionEvidenceSchema.safeParse({ ...rejected, reason: "transport-interrupted" }).success, false);
  assert.equal(emailSubmissionEvidenceSchema.safeParse({ kind: "delivered", acceptedAt: timestamp, providerMessageId: "x" }).success, false);
});

test("submission evidence rejects invalid times, provider payloads and malformed references", () => {
  const accepted = { kind: "accepted", acceptedAt: timestamp, providerMessageId: "opaque-id" };
  for (const acceptedAt of ["today", "2026-11-16", "2026-13-99T00:00:00Z", "2026-11-16T03:04:05"]) {
    assert.equal(emailSubmissionEvidenceSchema.safeParse({ ...accepted, acceptedAt }).success, false);
  }
  for (const providerMessageId of ["", " ", "x\r\ny", "\ud800", "x".repeat(513)]) {
    assert.equal(emailSubmissionEvidenceSchema.safeParse({ ...accepted, providerMessageId }).success, false);
  }
  assert.equal(emailSubmissionEvidenceSchema.safeParse({ ...accepted, response: { body: "private provider data" } }).success, false);
});
