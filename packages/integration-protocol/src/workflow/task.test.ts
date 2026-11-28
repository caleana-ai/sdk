import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  decodeDesktopTaskDefinition,
  parseDesktopTaskDefinition,
  parseDesktopTaskInputs,
  parseDesktopTaskBatch,
} from "./task.js";
const vectors: { name: string; wire: string; valid: boolean }[] = JSON.parse(
  readFileSync(
    new URL("../../fixtures/workflow/desktop-task-vectors.json", import.meta.url),
    "utf8",
  ),
);
for (const vector of vectors)
  test(`desktop task: ${vector.name}`, () => {
    assert.equal(decodeDesktopTaskDefinition(vector.wire).ok, vector.valid);
  });
const definition = decodeDesktopTaskDefinition(vectors[0]!.wire);
if (!definition.ok) throw new Error("invalid definition fixture");
const inputVectors: { name: string; wire: string; valid: boolean }[] =
  JSON.parse(
    readFileSync(
      new URL("../../fixtures/workflow/desktop-task-input-vectors.json", import.meta.url),
      "utf8",
    ),
  );
for (const vector of inputVectors)
  test(`task input: ${vector.name}`, () => {
    const supplied: unknown = JSON.parse(vector.wire);
    const result = parseDesktopTaskInputs({
      definition: definition.value,
      supplied,
    });
    assert.equal(result.ok, vector.valid);
    if (result.ok) assert.deepEqual(result.value, supplied);
  });
test("single line inputs reject line separators without coercing values", () => {
  const singleLine = structuredClone(definition.value);
  const input = singleLine.inputs[0];
  assert.equal(input?.type, "text");
  if (input?.type !== "text") throw new Error("text fixture required");
  input.multiline = false;
  for (const note of ["a\nb", "a\rb", "a\u2028b", "a\u2029b", "\ud800"]) {
    assert.equal(
      parseDesktopTaskInputs({
        definition: singleLine,
        supplied: { note, amount: 0, enabled: false, category: "Work" },
      }).ok,
      false,
    );
  }
});
const batchVectors: {
  name: string;
  definition: unknown;
  batch: unknown;
  valid: boolean;
}[] = JSON.parse(
  readFileSync(
    new URL("../../fixtures/workflow/desktop-task-batch-vectors.json", import.meta.url),
    "utf8",
  ),
);
for (const vector of batchVectors)
  test(`task capability membership: ${vector.name}`, () => {
    const definition = parseDesktopTaskDefinition(vector.definition);
    const valid =
      definition.ok &&
      parseDesktopTaskBatch({
        definition: definition.value,
        batch: vector.batch,
      }).ok;
    assert.equal(valid, vector.valid);
  });
