import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  decodeTaskAnalysisProposal,
  deriveTaskAnalysisStatus,
} from "./task-analysis.js";
const vectors: { name: string; wire: string; valid: boolean }[] = JSON.parse(
  readFileSync(
    new URL("../../fixtures/workflow/task-proposal-vectors.json", import.meta.url),
    "utf8",
  ),
);
for (const vector of vectors)
  test(`task proposal: ${vector.name}`, () => {
    const parsed = decodeTaskAnalysisProposal(vector.wire);
    assert.equal(parsed.ok, vector.valid);
    if (parsed.ok)
      assert.equal(deriveTaskAnalysisStatus(parsed.value), parsed.value.status);
  });
