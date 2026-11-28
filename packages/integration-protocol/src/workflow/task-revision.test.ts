import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  parseRecordingAuthoringContext,
  decodeTaskRevisionIntent,
  decodeTaskPublicationReceipt,
  parseTaskPublicationRejection,
  parseTaskPublicationResolution,
  canonicalizeTaskRevisionIntent,
} from "./task-revision.js";
const vectors: {
  name: string;
  wire: string;
  valid: boolean;
  canonical?: string;
}[] = JSON.parse(
  readFileSync(
    new URL("../../fixtures/workflow/task-revision-vectors.json", import.meta.url),
    "utf8",
  ),
);
for (const vector of vectors)
  test(`task revision: ${vector.name}`, () => {
    assert.equal(decodeTaskRevisionIntent(vector.wire).ok, vector.valid);
    assert.equal(canonicalizeTaskRevisionIntent(vector.wire).ok, vector.valid);
    if (vector.valid)
      assert.deepEqual(canonicalizeTaskRevisionIntent(vector.wire), {
        ok: true,
        value: vector.canonical,
      });
  });
test("semantic revision canonicalization ignores object key order but binds the complete request", () => {
  const intent = JSON.parse(vectors[0]!.wire);
  const canonical = canonicalizeTaskRevisionIntent(vectors[0]!.wire);
  assert(canonical.ok);
  const reversed = Object.fromEntries(Object.entries(intent).reverse());
  assert.deepEqual(
    canonicalizeTaskRevisionIntent(JSON.stringify(reversed)),
    canonical,
  );
  intent.content.steps[0].instruction += " Then wait.";
  const changed = canonicalizeTaskRevisionIntent(JSON.stringify(intent));
  assert(changed.ok);
  assert.notEqual(changed.value, canonical.value);
});

const receiptVectors: { name: string; wire: string; valid: boolean }[] =
  JSON.parse(
    readFileSync(
      new URL("../../fixtures/workflow/task-publication-vectors.json", import.meta.url),
      "utf8",
    ),
  );
for (const vector of receiptVectors)
  test(`task publication: ${vector.name}`, () => {
    assert.equal(decodeTaskPublicationReceipt(vector.wire).ok, vector.valid);
  });

const rejectionVectors: { name: string; wire: string; valid: boolean }[] =
  JSON.parse(
    readFileSync(
      new URL(
        "../../fixtures/workflow/task-publication-rejection-vectors.json",
        import.meta.url,
      ),
      "utf8",
    ),
  );
for (const vector of rejectionVectors)
  test(`publication rejection: ${vector.name}`, () => {
    const value: unknown = JSON.parse(vector.wire);
    assert.equal(parseTaskPublicationRejection(value).ok, vector.valid);
    assert.equal(
      parseTaskPublicationResolution({ kind: "rejected", rejection: value }).ok,
      vector.valid,
    );
  });

const contextVectors: { name: string; wire: string; valid: boolean }[] =
  JSON.parse(
    readFileSync(
      new URL(
        "../../fixtures/workflow/recording-authoring-context-vectors.json",
        import.meta.url,
      ),
      "utf8",
    ),
  );
for (const vector of contextVectors)
  test(`recording authoring context: ${vector.name}`, () => {
    assert.equal(
      parseRecordingAuthoringContext(JSON.parse(vector.wire)).ok,
      vector.valid,
    );
  });
