import test from "node:test";
import assert from "node:assert/strict";
import { workflowDefinitionSchema, parseWorkflowInputs } from "./index.js";
const locator = (role: string, label: string) => ({
  path: [{ role, label, identifier: label }],
});
export const validDefinition = {
  schemaVersion: 2,
  executionKind: "practice/v2",
  inputs: [{ key: "text", label: "Text", type: "text", maxLength: 32 }],
  steps: [
    {
      kind: "set-field",
      label: "Notes",
      locator: locator("AXTextArea", "Notes"),
      inputKey: "text",
      multiline: true,
    },
    {
      kind: "press",
      label: "Save",
      locator: locator("AXButton", "Save"),
      check: {
        role: "AXStaticText",
        label: "Status",
        locator: locator("AXStaticText", "Status"),
        expected: "Saved",
      },
    },
  ],
};
test("semantic recipe binds explicit inputs and observable checks", () => {
  const definition = workflowDefinitionSchema.parse(validDefinition);
  assert.deepEqual(parseWorkflowInputs(definition, { text: "A value" }), {
    text: "A value",
  });
  for (const value of [
    {},
    { text: 1 },
    { text: "" },
    { text: "x".repeat(33) },
    { text: "value", secret: "never" },
  ])
    assert.throws(() => parseWorkflowInputs(definition, value));
});
test("runtime authority, unsupported kinds and malformed recipes cannot be saved", () => {
  for (const value of [
    { ...validDefinition, executionKind: "desktop/v1" },
    { ...validDefinition, pid: 123 },
    {
      ...validDefinition,
      inputs: [...validDefinition.inputs, ...validDefinition.inputs],
    },
    {
      ...validDefinition,
      steps: [
        {
          kind: "set-field",
          label: "Notes",
          inputKey: "missing",
          multiline: true,
        },
      ],
    },
    { ...validDefinition, steps: [{ kind: "press", label: "Save" }] },
    { ...validDefinition, steps: [] },
  ])
    assert.equal(workflowDefinitionSchema.safeParse(value).success, false);
});

test("version two requires bounded closed locators and rejects legacy definitions", () => {
  assert.equal(
    workflowDefinitionSchema.safeParse({ ...validDefinition, schemaVersion: 1 })
      .success,
    false,
  );
  for (const locator of [
    { path: [] },
    { path: Array(33).fill({ role: "AXGroup", label: "", identifier: "" }) },
    {
      path: [{ role: "AXTextField", label: "Note", identifier: "id", pid: 1 }],
    },
  ]) {
    assert.equal(
      workflowDefinitionSchema.safeParse({
        ...validDefinition,
        steps: [{ ...validDefinition.steps[0], locator }],
      }).success,
      false,
    );
  }
});

test("clear is an explicit fixed empty action with no run input or value override", () => {
  const clear = {
    kind: "clear-field",
    label: "Notes",
    locator: locator("AXTextArea", "Notes"),
    multiline: true,
  };
  const supplied = {
    schemaVersion: 2,
    executionKind: "desktop-semantic/v2",
    application: { bundleId: "org.example.editor", name: "Editor" },
    inputs: [],
    steps: [clear],
  };
  const definition = workflowDefinitionSchema.parse(supplied);
  assert.deepEqual(parseWorkflowInputs(definition, {}), {});
  for (const step of [
    { ...clear, inputKey: "text" },
    { ...clear, value: "replacement" },
    { ...clear, clipboard: true },
    { ...clear, multiline: false },
    { ...clear, locator: locator("AXButton", "Notes") },
    { ...clear, locator: locator("AXTextArea", "Other") },
  ])
    assert.equal(
      workflowDefinitionSchema.safeParse({ ...supplied, steps: [step] })
        .success,
      false,
    );
});
