import type { ValidateFunction } from "ajv";
import validateValidator from "./generated/desktop-task-definition.validator.js";
import inputValueValidator from "./generated/task-input-value.validator.js";
import type { TaskInputValue } from "./generated/task-input-value.js";
import {
  parseContract,
  isBlankContractText as blank,
} from "./contract-validation.js";
import type { ContractValidation } from "./contract-validation.js";
import { decodeContract } from "./json-wire.js";
import schema from "./generated/desktop-task-definition.schema.json" with { type: "json" };
import type {
  DesktopTaskDefinition,
  TaskInput,
  ActionFamily,
} from "./generated/desktop-task-definition.js";
import { parseStagedBatch } from "./desktop.js";
import type { StagedBatch } from "./generated/staged-batch.js";
import type { DesktopOperation } from "./generated/desktop-action.js";
export type {
  DesktopTaskDefinition,
  TaskTarget,
  TaskInput,
  TaskStep,
  TaskProvenance,
  StepProvenance,
  SourceRange,
  ActionFamily,
  StoppingPoint,
} from "./generated/desktop-task-definition.js";

const validate = validateValidator as ValidateFunction<DesktopTaskDefinition>;
const unique = <T>(values: readonly T[]): boolean =>
  new Set(values).size === values.length;
export const validTaskContent = (
  value: Pick<
    DesktopTaskDefinition,
    "objective" | "targets" | "inputs" | "steps"
  >,
): boolean => {
  if (
    blank(value.objective) ||
    value.targets.some((target) => blank(target.label)) ||
    value.inputs.some((input) => blank(input.label)) ||
    value.steps.some(
      (step) =>
        blank(step.label) ||
        blank(step.instruction) ||
        blank(step.expectedResult),
    )
  )
    return false;
  const roles = new Set(value.targets.map((target) => target.id));
  const keys = new Set(value.inputs.map((input) => input.key));
  if (
    !unique([
      ...value.targets.map((target) => target.id),
      ...value.steps.map((step) => step.id),
    ]) ||
    !unique(value.targets.map((target) => target.label)) ||
    !unique(value.inputs.map((input) => input.key)) ||
    !unique(value.inputs.map((input) => input.label))
  )
    return false;
  for (const input of value.inputs) {
    if (input.type === "number" && input.min > input.max) return false;
    if (input.type === "choice" && !unique(input.options)) return false;
  }
  return value.steps.every((step, index) => {
    if (
      !unique(step.targetRoleIds) ||
      !step.targetRoleIds.every((id) => roles.has(id)) ||
      !unique(step.inputKeys) ||
      !step.inputKeys.every((key) => keys.has(key)) ||
      !unique(step.allowedActions) ||
      (step.stoppingPoint === "finish") !== (index === value.steps.length - 1)
    )
      return false;
    return true;
  });
};
const validReferences = (value: DesktopTaskDefinition): boolean => {
  if (
    !validTaskContent(value) ||
    value.provenance.steps.length !== value.steps.length
  )
    return false;
  return value.steps.every((step, index) => {
    const source = value.provenance.steps[index];
    if (!source || source.stepId !== step.id) return false;
    if (source.origin === "clarification") return true;
    if (
      (!source.eventRanges.length && !source.frameDigests.length) ||
      !unique(source.frameDigests)
    )
      return false;
    let previousEnd = 0;
    return source.eventRanges.every((range) => {
      const valid =
        range.fromSequence <= range.toSequence &&
        range.fromSequence > previousEnd;
      previousEnd = range.toSequence;
      return valid;
    });
  });
};
export const parseDesktopTaskDefinition = (
  value: unknown,
): ContractValidation<DesktopTaskDefinition> =>
  parseContract(validate, value, validReferences);
export const decodeDesktopTaskDefinition = (
  wire: string,
): ContractValidation<DesktopTaskDefinition> =>
  decodeContract(wire, parseDesktopTaskDefinition);
// The operation union and generated family vocabulary must remain compatible.
export const desktopActionFamily = (
  operation: DesktopOperation,
): ActionFamily => operation.kind;

export type { TaskInputValue } from "./generated/task-input-value.js";
const inputValue = inputValueValidator as ValidateFunction<TaskInputValue>;
const validInput = (
  input: TaskInput,
  value: unknown,
): value is TaskInputValue => {
  switch (input.type) {
    case "text":
      return (
        typeof value === "string" &&
        [...value].length <= input.maxLength &&
        (input.multiline || !/[\r\n\u2028\u2029]/u.test(value))
      );
    case "number":
      return (
        typeof value === "number" &&
        Number.isFinite(value) &&
        value >= input.min &&
        value <= input.max
      );
    case "boolean":
      return typeof value === "boolean";
    case "choice":
      return typeof value === "string" && input.options.includes(value);
  }
};
export const parseDesktopTaskInputs = ({
  definition,
  supplied,
}: {
  definition: DesktopTaskDefinition;
  supplied: unknown;
}): ContractValidation<Record<string, TaskInputValue>> => {
  if (!parseDesktopTaskDefinition(definition).ok)
    return { ok: false, code: "invalid-reference" };
  if (!supplied || typeof supplied !== "object" || Array.isArray(supplied))
    return { ok: false, code: "invalid-shape" };
  const values = Object.entries(supplied);
  if (values.length !== definition.inputs.length)
    return { ok: false, code: "invalid-shape" };
  const inputs = new Map(definition.inputs.map((input) => [input.key, input]));
  const result: [string, TaskInputValue][] = [];
  for (const [key, value] of values) {
    const input = inputs.get(key);
    if (
      !input ||
      !parseContract(inputValue, value).ok ||
      !validInput(input, value)
    )
      return { ok: false, code: "invalid-shape" };
    result.push([key, value]);
  }
  return { ok: true, value: Object.fromEntries(result) };
};

// Membership is not approval, freshness or proof of the saved version binding.
export const parseDesktopTaskBatch = ({
  definition,
  batch,
}: {
  definition: DesktopTaskDefinition;
  batch: unknown;
}): ContractValidation<StagedBatch> => {
  const parsed = parseStagedBatch(batch);
  if (!parsed.ok) return parsed;
  if (!parseDesktopTaskDefinition(definition).ok)
    return { ok: false, code: "invalid-reference" };
  const value = parsed.value;
  const step = definition.steps.find((step) => step.id === value.taskStepId);
  if (
    !step ||
    !step.targetRoleIds.includes(value.observation.targetRoleId) ||
    value.actions.some(
      (action) =>
        !step.targetRoleIds.includes(action.targetRoleId) ||
        !step.allowedActions.includes(desktopActionFamily(action.operation)),
    )
  )
    return { ok: false, code: "invalid-reference" };
  return parsed;
};
