import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { decodeRecordingManifest } from "./evidence.js";
const vectors: { name: string; wire: string; valid: boolean }[] = JSON.parse(
  readFileSync(
    new URL("../../fixtures/workflow/recording-manifest-vectors.json", import.meta.url),
    "utf8",
  ),
);
for (const vector of vectors)
  test(`recording manifest: ${vector.name}`, () => {
    assert.equal(decodeRecordingManifest(vector.wire).ok, vector.valid);
  });
