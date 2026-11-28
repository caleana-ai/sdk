import type { ValidateFunction } from "ajv";
import validateValidator from "./generated/task-revision-intent.validator.js";
import validateReceiptValidator from "./generated/task-publication-receipt.validator.js";
import canonicalize from "canonicalize";
import {
  parseContract,
  isBlankContractText as blank,
} from "./contract-validation.js";
import type { ContractValidation } from "./contract-validation.js";
import { decodeContract } from "./json-wire.js";
import { validTaskContent } from "./task.js";
import type { TaskStep, TaskInput } from "./task.js";
import { parseTaskAnalysisProposal } from "./task-analysis.js";
import type { TaskAnalysisProposal } from "./task-analysis.js";
import type { TaskPublicationReceipt } from "./generated/task-publication-receipt.js";
export type { TaskPublicationReceipt } from "./generated/task-publication-receipt.js";
import schema from "./generated/task-revision-intent.schema.json" with { type: "json" };
import type {
  TaskRevisionIntent,
  TaskQuestion,
} from "./generated/task-revision-intent.js";
export type {
  TaskRevisionIntent,
  TaskRevisionContent,
  TaskResolution,
  TaskResolutionKind,
  TaskQuestion,
  ExistingWorkflowDestination,
} from "./generated/task-revision-intent.js";

export const taskQuestionIdentity = (question: TaskQuestion): string => {
  switch (question.kind) {
    case "analysis-issue":
      return `issue:${question.issueId}`;
    case "source-incomplete":
      return "source-incomplete";
    case "split":
      return `split:${question.reason}`;
  }
};
const validate = validateValidator as ValidateFunction<TaskRevisionIntent>;
export const parseTaskRevisionIntent = (
  value: unknown,
): ContractValidation<TaskRevisionIntent> =>
  parseContract(validate, value, (intent) => {
    if (
      !intent.reviewed ||
      blank(intent.content.name) ||
      !validTaskContent(intent.content)
    )
      return false;
    const steps = intent.content.steps.map((step) => step.id),
      questions = new Set<string>();
    return intent.resolutions.every((resolution) => {
      const question = taskQuestionIdentity(resolution.question);
      if (questions.has(question)) return false;
      questions.add(question);
      return (
        new Set(resolution.stepIds).size === resolution.stepIds.length &&
        resolution.stepIds.every((id) => steps.includes(id)) &&
        (resolution.kind !== "narrow" ||
          (resolution.stepIds.length === steps.length &&
            resolution.stepIds.every((id, index) => id === steps[index])))
      );
    });
  });
export const decodeTaskRevisionIntent = (
  wire: string,
): ContractValidation<TaskRevisionIntent> =>
  decodeContract(wire, parseTaskRevisionIntent);
/** Identity for a semantic request, never proof of authenticated review. */
export const canonicalizeTaskRevisionIntent = (
  wire: string,
): ContractValidation<string> => {
  const parsed = decodeTaskRevisionIntent(wire);
  if (!parsed.ok) return parsed;
  const value = canonicalize(parsed.value);
  return value === undefined
    ? { ok: false, code: "invalid-shape" }
    : { ok: true, value };
};

const validateReceipt =
  validateReceiptValidator as ValidateFunction<TaskPublicationReceipt>;
export const parseTaskPublicationReceipt = (
  value: unknown,
): ContractValidation<TaskPublicationReceipt> =>
  parseContract(validateReceipt, value);
export const decodeTaskPublicationReceipt = (
  wire: string,
): ContractValidation<TaskPublicationReceipt> =>
  decodeContract(wire, parseTaskPublicationReceipt);

export type TaskRevisionReview =
  | { ok: true; changedStepIds: string[] }
  | { ok: false; code: "invalid" | "conflict" | "unresolved" };

export const taskRevisionQuestions = (
  proposal: TaskAnalysisProposal,
): TaskQuestion[] => [
  ...proposal.candidate.issues.map((issue) => ({
    kind: "analysis-issue" as const,
    issueId: issue.id,
  })),
  ...(proposal.sourceIssue ? [{ kind: "source-incomplete" as const }] : []),
  ...(proposal.splitReason
    ? [{ kind: "split" as const, reason: proposal.splitReason }]
    : []),
];

const withoutLabel = <T extends { readonly label: string }>(
  value: T | undefined,
) => {
  if (!value) return undefined;
  const { label: _label, ...content } = value;
  return content;
};
const semanticStep = (step: TaskStep) => ({
  ...withoutLabel(step),
  targetRoleIds: [...step.targetRoleIds].sort(),
  inputKeys: [...step.inputKeys].sort(),
  allowedActions: [...step.allowedActions].sort(),
});
const semanticInput = (input: TaskInput | undefined) =>
  input?.type === "choice"
    ? { ...withoutLabel(input), options: [...input.options].sort() }
    : withoutLabel(input);
// JCS deliberately treats numeric -0 and +0 (and 1 versus 1.0) alike.
const equal = (left: unknown, right: unknown): boolean =>
  left === undefined || right === undefined
    ? left === right
    : canonicalize(left) === canonicalize(right);
const changedStep = (
  step: TaskStep,
  content: TaskRevisionIntent["content"],
  base: TaskAnalysisProposal["candidate"]["definition"],
): boolean => {
  const previous = base?.steps.find((previous) => previous.id === step.id);
  if (
    !previous ||
    !base ||
    content.objective !== base.objective ||
    !equal(semanticStep(step), semanticStep(previous))
  )
    return true;
  return (
    step.targetRoleIds.some(
      (id) =>
        !equal(
          withoutLabel(content.targets.find((target) => target.id === id)),
          withoutLabel(base.targets.find((target) => target.id === id)),
        ),
    ) ||
    step.inputKeys.some(
      (key) =>
        !equal(
          semanticInput(content.inputs.find((input) => input.key === key)),
          semanticInput(base.inputs.find((input) => input.key === key)),
        ),
    )
  );
};

/** Pure proposal-relative eligibility, never authenticated review or Save authority.
 * Source ownership, workspace authorization and provenance stay with callers.
 */
export const reviewTaskRevision = ({
  proposal: suppliedProposal,
  intent: suppliedIntent,
}: {
  proposal: unknown;
  intent: unknown;
}): TaskRevisionReview => {
  const parsedProposal = parseTaskAnalysisProposal(suppliedProposal);
  const parsedIntent = parseTaskRevisionIntent(suppliedIntent);
  if (!parsedProposal.ok || !parsedIntent.ok)
    return { ok: false, code: "invalid" };
  const proposal = parsedProposal.value,
    intent = parsedIntent.value;
  if (intent.proposalId !== proposal.id) return { ok: false, code: "conflict" };
  const expected = new Set(
    taskRevisionQuestions(proposal).map(taskQuestionIdentity),
  );
  if (
    intent.resolutions.length !== expected.size ||
    intent.resolutions.some(
      (resolution) => !expected.has(taskQuestionIdentity(resolution.question)),
    )
  )
    return { ok: false, code: "unresolved" };
  const base = proposal.candidate.definition;
  const changedStepIds = intent.content.steps
    .filter((step) => changedStep(step, intent.content, base))
    .map((step) => step.id);
  for (const resolution of intent.resolutions) {
    if (
      resolution.kind === "specify" &&
      !resolution.stepIds.some((id) => changedStepIds.includes(id))
    )
      return { ok: false, code: "unresolved" };
    if (
      resolution.kind === "narrow" &&
      base &&
      intent.content.objective === base.objective &&
      !(
        intent.content.steps.length < base.steps.length &&
        intent.content.steps.every((step) =>
          base.steps.some((previous) => previous.id === step.id),
        )
      )
    )
      return { ok: false, code: "unresolved" };
  }
  return { ok: true, changedStepIds };
};

import validateRejectionValidator from "./generated/task-publication-rejection.validator.js";
import validateResolutionValidator from "./generated/task-publication-resolution.validator.js";
import type { TaskPublicationRejection } from "./generated/task-publication-rejection.js";
import type { TaskPublicationResolution } from "./generated/task-publication-resolution.js";
export type { TaskPublicationRejection } from "./generated/task-publication-rejection.js";
export type { TaskPublicationResolution } from "./generated/task-publication-resolution.js";
export const parseTaskPublicationRejection = (
  value: unknown,
): ContractValidation<TaskPublicationRejection> =>
  parseContract(
    validateRejectionValidator as ValidateFunction<TaskPublicationRejection>,
    value,
  );
export const parseTaskPublicationResolution = (
  value: unknown,
): ContractValidation<TaskPublicationResolution> =>
  parseContract(
    validateResolutionValidator as ValidateFunction<TaskPublicationResolution>,
    value,
  );

import validateAuthoringContext from "./generated/recording-authoring-context.validator.js";
import type { RecordingAuthoringContext } from "./generated/recording-authoring-context.js";
export type { RecordingAuthoringContext } from "./generated/recording-authoring-context.js";
export const parseRecordingAuthoringContext = (
  value: unknown,
): ContractValidation<RecordingAuthoringContext> =>
  parseContract(
    validateAuthoringContext as ValidateFunction<RecordingAuthoringContext>,
    value,
  );
