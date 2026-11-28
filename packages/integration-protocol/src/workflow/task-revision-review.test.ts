import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { reviewTaskRevision } from "./task-revision.js";
import type { TaskRevisionReview } from "./task-revision.js";

const vectors: {
  name: string;
  proposalWire: string;
  intentWire: string;
  expected: TaskRevisionReview;
}[] = JSON.parse(
  readFileSync(
    new URL("../../fixtures/workflow/task-revision-review-vectors.json", import.meta.url),
    "utf8",
  ),
);
const freeze = (value: unknown): void => {
  if (!value || typeof value !== "object") return;
  for (const item of Object.values(value)) freeze(item);
  Object.freeze(value);
};
for (const vector of vectors)
  test(`proposal-relative revision review: ${vector.name}`, () => {
    const proposal = JSON.parse(vector.proposalWire),
      intent = JSON.parse(vector.intentWire);
    const before = structuredClone({ proposal, intent });
    freeze(proposal);
    freeze(intent);
    assert.deepEqual(reviewTaskRevision({ proposal, intent }), vector.expected);
    assert.deepEqual({ proposal, intent }, before);
  });
