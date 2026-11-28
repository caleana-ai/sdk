import decisionValidator from "./generated/desktop-decision.validator.js";
import decisionSchema from "./generated/desktop-decision.schema.json" with { type: "json" };
import type { DesktopDecision } from "./generated/desktop-decision.js";
export type { DesktopDecision } from "./generated/desktop-decision.js";
export const desktopDecisionJsonSchema: object = decisionSchema;
export const parseDesktopDecision = (value: unknown): ContractValidation<DesktopDecision> => parseContract(decisionValidator as ValidateFunction<DesktopDecision>, value);
import type { ValidateFunction } from "ajv";
import actionValidator from "./generated/desktop-action.validator.js";
import observationValidator from "./generated/desktop-observation.validator.js";
import batchValidator from "./generated/staged-batch.validator.js";
import receiptValidator from "./generated/dispatch-receipt.validator.js";
import verificationValidator from "./generated/step-verification.validator.js";
import { parseContract } from "./contract-validation.js";
import type { ContractValidation } from "./contract-validation.js";
import type { DesktopAction } from "./generated/desktop-action.js";
import type { DesktopObservation } from "./generated/desktop-observation.js";
import type { StagedBatch, RuntimeBinding } from "./generated/staged-batch.js";
import type { DispatchReceipt } from "./generated/dispatch-receipt.js";
import type { StepVerification } from "./generated/step-verification.js";

export type {
  DesktopAction,
  DesktopOperation,
  ActionTarget,
  Key,
  Modifier,
  Point,
} from "./generated/desktop-action.js";
export type { DesktopObservation } from "./generated/desktop-observation.js";
export type { StagedBatch, RuntimeBinding } from "./generated/staged-batch.js";
export type { DispatchReceipt } from "./generated/dispatch-receipt.js";
export type { StepVerification } from "./generated/step-verification.js";

const action = actionValidator as ValidateFunction<DesktopAction>;
const observation =
  observationValidator as ValidateFunction<DesktopObservation>;
const batch = batchValidator as ValidateFunction<StagedBatch>;
const receipt = receiptValidator as ValidateFunction<DispatchReceipt>;
const verification =
  verificationValidator as ValidateFunction<StepVerification>;

const validAction = (value: DesktopAction): boolean => {
  if (value.operation.kind !== "key") return true;
  const { key, modifiers } = value.operation;
  return (
    new Set(modifiers).size === modifiers.length &&
    !(
      ["c", "v", "x"].includes(key) &&
      modifiers.some((item) => item === "command" || item === "control")
    )
  );
};
const validObservation = (value: DesktopObservation): boolean => {
  const lifetime = value.expiresAtMs - value.capturedAtMs;
  return (
    lifetime > 0 &&
    lifetime <= 5000 &&
    value.geometry.width * value.geometry.height <= 16000000
  );
};
const sameBinding = (a: RuntimeBinding, b: RuntimeBinding): boolean =>
  a.actorId === b.actorId &&
  a.workspaceId === b.workspaceId &&
  a.runId === b.runId &&
  a.sessionId === b.sessionId &&
  a.workflowVersionId === b.workflowVersionId &&
  a.inputDigest === b.inputDigest &&
  a.runtimeGeneration === b.runtimeGeneration &&
  a.scopeId === b.scopeId;
const validBatch = (value: StagedBatch): boolean =>
  validObservation(value.observation) &&
  value.observation.privacy === "inspected" &&
  sameBinding(value.binding, value.observation.binding) &&
  new Set(value.actions.map((item) => item.id)).size === value.actions.length &&
  value.actions.every(
    (item) =>
      validAction(item) &&
      item.taskStepId === value.taskStepId &&
      item.observationId === value.observation.id &&
      item.targetRoleId === value.observation.targetRoleId,
  );

export const parseDesktopAction = (
  value: unknown,
): ContractValidation<DesktopAction> =>
  parseContract(action, value, validAction);
export const parseDesktopObservation = (
  value: unknown,
): ContractValidation<DesktopObservation> =>
  parseContract(observation, value, validObservation);
export const parseStagedBatch = (
  value: unknown,
): ContractValidation<StagedBatch> => parseContract(batch, value, validBatch);
export const parseDispatchReceipt = (
  value: unknown,
): ContractValidation<DispatchReceipt> => parseContract(receipt, value);
export const parseStepVerification = (
  value: unknown,
): ContractValidation<StepVerification> =>
  parseContract(
    verification,
    value,
    (item) =>
      new Set(item.actionIds).size === item.actionIds.length &&
      new Set(item.observationIds).size === item.observationIds.length,
  );
