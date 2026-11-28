import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  canonicalizeCaptureAdmission,
  canonicalizeRecordingManifestPayload,
  decodeCaptureAdmission,
  parseSourceNotices,
} from "./evidence-upload.js";
const vectors: {
  name: string;
  wire: string;
  valid: boolean;
  canonical?: string;
  manifestPayload?: string;
}[] = JSON.parse(
  readFileSync(
    new URL("../../fixtures/workflow/capture-admission-vectors.json", import.meta.url),
    "utf8",
  ),
);
for (const vector of vectors)
  test(`capture admission: ${vector.name}`, () => {
    const parsed = decodeCaptureAdmission(vector.wire);
    assert.equal(parsed.ok, vector.valid);
    assert.equal(canonicalizeCaptureAdmission(vector.wire).ok, vector.valid);
    if (parsed.ok) {
      assert.deepEqual(canonicalizeCaptureAdmission(vector.wire), {
        ok: true,
        value: vector.canonical,
      });
      assert.deepEqual(
        canonicalizeRecordingManifestPayload(
          JSON.stringify(parsed.value.manifest),
        ),
        { ok: true, value: vector.manifestPayload },
      );
    }
  });

test("local disclosures validate against manifest ownership, identities and duration", () => {
  const admitted = vectors.find((vector) => vector.valid);
  assert.ok(admitted);
  const source = JSON.parse(admitted.wire);
  const view = { manifest: source.manifest, notices: source.notices };
  assert.equal(parseSourceNotices(view).ok, true);
  for (const notices of [
    [
      {
        id: source.manifest.captureId,
        target: { kind: "unattributed" },
        startedMs: 0,
        completedMs: 1,
        reason: "visual-unavailable",
      },
    ],
    [
      {
        id: "ffffffff-ffff-4fff-8fff-fffffffffff0",
        target: { kind: "unattributed" },
        startedMs: 0,
        completedMs: source.manifest.durationMs + 1,
        reason: "visual-unavailable",
      },
    ],
    [
      {
        id: "ffffffff-ffff-4fff-8fff-fffffffffff0",
        target: {
          kind: "surface",
          scopeApplicationId: "ffffffff-ffff-4fff-8fff-fffffffffff1",
          surfaceId: "ffffffff-ffff-4fff-8fff-fffffffffff2",
        },
        startedMs: 0,
        completedMs: 1,
        reason: "visual-unavailable",
      },
    ],
    [
      {
        id: "ffffffff-ffff-4fff-8fff-fffffffffff0",
        target: { kind: "unattributed" },
        startedMs: 0,
        completedMs: 1,
        reason: "accessibility-incomplete",
      },
    ],
  ])
    assert.equal(parseSourceNotices({ ...view, notices }).ok, false);
});
