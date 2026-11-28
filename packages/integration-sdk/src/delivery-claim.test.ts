import assert from "node:assert/strict";
import { test } from "node:test";
import {
  deliveryClaimSchema,
  deliveryDispatchSchema,
} from "./delivery-claim.js";

const artifact = deliveryClaimSchema.shape.artifact;
test("delivery artifacts preserve binary bytes using canonical base64", () => {
  const bytes = Buffer.from([0, 255, 128, 37, 80, 68, 70]);
  const input = {
    id: "c19140ed-8ae5-404a-9b2e-c6f05a3a51ab",
    bytesBase64: bytes.toString("base64"),
    mediaType: "application/pdf",
    digest: "a".repeat(64),
    byteLength: bytes.length,
  };
  assert.deepEqual(
    Buffer.from(artifact.parse(input).bytesBase64, "base64"),
    bytes,
  );
  for (const bytesBase64 of ["Zh==", "Zm9=", "Zg", "Zg==\n", "", "%%%%"]) {
    assert.equal(artifact.safeParse({ ...input, bytesBase64 }).success, false);
  }
  assert.equal(
    artifact.safeParse({ ...input, bytesBase64: undefined, text: "PDF" })
      .success,
    false,
  );
});

test("delivery claim accepts 25 MiB without regex stack overflow and rejects larger artifacts", () => {
  const bytes = Buffer.alloc(26_214_400, 32);
  const input = {
    id: "c19140ed-8ae5-404a-9b2e-c6f05a3a51ab",
    bytesBase64: bytes.toString("base64"),
    mediaType: "application/rtf",
    digest: "a".repeat(64),
    byteLength: bytes.length,
  };
  assert.equal(artifact.parse(input).byteLength, bytes.length);
  assert.equal(
    artifact.safeParse({ ...input, byteLength: bytes.length + 1 }).success,
    false,
  );
  assert.equal(
    artifact.safeParse({
      ...input,
      bytesBase64: Buffer.alloc(26_214_401).toString("base64"),
    }).success,
    false,
  );
});

test("delivery dispatch retains edit provenance without opening clinical content", () => {
  const id = "00000000-0000-4000-8000-000000000001";
  const revision = {
    id,
    documentId: id,
    revisionNumber: 2,
    origin: "user-edit",
    contentSchemaId: "html-document-v1",
    contentSchemaVersion: "1.0.0",
    createdAt: "2030-01-01T00:00:00.000Z",
    document: {
      ownerResource: { id, workspaceId: id, kind: "session" },
      generatedDocument: {
        outputDefinitionId: id,
      },
    },
  };
  assert.equal(
    deliveryDispatchSchema.shape.documentRevision.parse(revision).origin,
    "user-edit",
  );
  assert.equal(
    deliveryDispatchSchema.shape.documentRevision.safeParse({
      ...revision,
      origin: "invented-origin",
    }).success,
    false,
  );
});
