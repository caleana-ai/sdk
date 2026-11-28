import type { ValidateFunction } from "ajv";
import candidateValidator from "./generated/task-analysis-candidate.validator.js";
import intentValidator from "./generated/task-analysis-intent.validator.js";
import proposalValidator from "./generated/task-analysis-proposal.validator.js";
import { z } from "zod";
import canonicalize from "canonicalize";
import { invocationContextSchema } from "../invocation-context.js";
import {
  parseContract,
  isBlankContractText as blank,
} from "./contract-validation.js";
import type { ContractValidation } from "./contract-validation.js";
import { decodeContract } from "./json-wire.js";
import { parseDesktopTaskDefinition } from "./task.js";
import candidateSchema from "./generated/task-analysis-candidate.schema.json" with { type: "json" };
import type { TaskAnalysisCandidate } from "./generated/task-analysis-candidate.js";
import type { TaskAnalysisIntent } from "./generated/task-analysis-intent.js";
import pendingValidator from "./generated/task-analysis-pending.validator.js";
import type { TaskAnalysisPending } from "./generated/task-analysis-pending.js";
import type {
  TaskAnalysisProposal,
  TaskAnalysisStatus,
} from "./generated/task-analysis-proposal.js";
import { validSourceGapRanges } from "./source-ranges.js";
export type {
  TaskAnalysisProposal,
  TaskAnalysisStatus,
  TaskAnalysisSplitReason,
  TaskAnalysisProvenance,
  AnalysisModelReference,
  TaskSourceState,
  TaskSourceIssue,
} from "./generated/task-analysis-proposal.js";
export type {
  TaskAnalysisCandidate,
  AnalysisCoverage,
  AnalysisIssue,
  AnalysisIssueCode,
} from "./generated/task-analysis-candidate.js";
export type { TaskAnalysisIntent } from "./generated/task-analysis-intent.js";

export const taskAnalysisCandidateJsonSchema = candidateSchema;
const candidate = candidateValidator as ValidateFunction<TaskAnalysisCandidate>;
const intent = intentValidator as ValidateFunction<TaskAnalysisIntent>;
export const parseTaskAnalysisIntent = (
  value: unknown,
): ContractValidation<TaskAnalysisIntent> =>
  parseContract(intent, value, (value) => !blank(value.brief));
export const decodeTaskAnalysisIntent = (
  wire: string,
): ContractValidation<TaskAnalysisIntent> =>
  decodeContract(wire, parseTaskAnalysisIntent);

export type { TaskAnalysisPending } from "./generated/task-analysis-pending.js";
const pending = pendingValidator as ValidateFunction<TaskAnalysisPending>;
export const parseTaskAnalysisPending = (
  value: unknown,
): ContractValidation<TaskAnalysisPending> => parseContract(pending, value);

// A structurally valid model claim is not proof of source completeness. The
// authoring compiler owns final-sequence, provenance and viewed-evidence joins.
const validCandidate = (value: TaskAnalysisCandidate): boolean => {
  if (blank(value.name) || (!value.definition && !value.issues.length))
    return false;
  if (
    value.definition &&
    (!parseDesktopTaskDefinition(value.definition).ok ||
      value.definition.provenance.steps.some(
        (source) => source.origin === "clarification",
      ))
  )
    return false;
  const steps = new Set(value.definition?.steps.map((step) => step.id) ?? []);
  const issues = new Set(value.issues.map((issue) => issue.id));
  if (
    issues.size !== value.issues.length ||
    value.issues.some((issue) => blank(issue.question))
  )
    return false;
  let next = 1;
  return value.coverage.every((item) => {
    if (
      item.fromSequence !== next ||
      item.toSequence < item.fromSequence ||
      new Set(item.frameIds).size !== item.frameIds.length
    )
      return false;
    next = item.toSequence + 1;
    switch (item.disposition) {
      case "explained":
        return steps.has(item.stepId);
      case "supporting":
        return (
          !blank(item.explanation) &&
          (item.stepId === undefined || steps.has(item.stepId))
        );
      case "needs-review":
        return issues.has(item.issueId);
    }
  });
};
export const parseTaskAnalysisCandidate = (
  value: unknown,
): ContractValidation<TaskAnalysisCandidate> =>
  parseContract(candidate, value, validCandidate);
export const decodeTaskAnalysisCandidate = (
  wire: string,
): ContractValidation<TaskAnalysisCandidate> =>
  decodeContract(wire, parseTaskAnalysisCandidate);

// Compose the one existing temporal contract; do not restate it in Rust or in a
// hand-written feature schema. Upload identity belongs exclusively in intent.
export const taskAnalysisRequestSchema = z
  .object({
    intent: z.unknown().transform((value, context) => {
      const parsed = parseTaskAnalysisIntent(value);
      if (parsed.ok) return parsed.value;
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Invalid analysis intent",
      });
      return z.NEVER;
    }),
    invocationContext: invocationContextSchema,
  })
  .strict();
export type TaskAnalysisRequest = z.infer<typeof taskAnalysisRequestSchema>;
export const decodeTaskAnalysisRequest = (
  wire: string,
): ContractValidation<TaskAnalysisRequest> =>
  decodeContract(wire, (value) => {
    const parsed = taskAnalysisRequestSchema.safeParse(value);
    return parsed.success
      ? { ok: true, value: parsed.data }
      : { ok: false, code: "invalid-shape" };
  });

/** Presentation state only: no save, human-review or execution authority. */
export const deriveTaskAnalysisStatus = ({
  candidate,
  sourceIssue,
  splitReason,
}: Pick<
  TaskAnalysisProposal,
  "candidate" | "sourceIssue" | "splitReason"
>): TaskAnalysisStatus =>
  splitReason
    ? "needs-split"
    : candidate.definition && !candidate.issues.length && !sourceIssue
      ? "review-ready"
      : "needs-clarification";
const proposal = proposalValidator as ValidateFunction<TaskAnalysisProposal>;
const validProposal = (value: TaskAnalysisProposal): boolean => {
  if (!parseTaskAnalysisCandidate(value.candidate).ok) return false;
  const { sourceState: source, candidate } = value;
  const noticeIds = new Set<string>();
  for (const notice of source.notices) {
    if (
      noticeIds.has(notice.id) ||
      source.gaps.some((gap) => gap.id === notice.id) ||
      source.excludedFrameIds.includes(notice.id) ||
      notice.startedMs > notice.completedMs ||
      (notice.reason === "input-unavailable" &&
        notice.target.kind !== "unattributed") ||
      ((notice.reason === "privacy-withheld" ||
        notice.reason === "accessibility-incomplete") &&
        notice.target.kind !== "surface")
    )
      return false;
    noticeIds.add(notice.id);
  }
  if (
    (candidate.coverage.at(-1)?.toSequence ?? 0) !== source.finalSequence ||
    (candidate.definition &&
      candidate.definition.provenance.captureDigest !== value.manifestDigest)
  )
    return false;
  if (
    !validSourceGapRanges(source.gaps, source.finalSequence) ||
    new Set(source.excludedFrameIds).size !== source.excludedFrameIds.length
  )
    return false;
  let last = 0;
  for (const range of source.excludedEventRanges) {
    if (
      range.fromSequence <= last ||
      range.fromSequence > range.toSequence ||
      range.toSequence > source.finalSequence
    )
      return false;
    last = range.toSequence;
  }
  const excluded = new Set<number>();
  for (const range of source.excludedEventRanges)
    for (
      let sequence = range.fromSequence;
      sequence <= range.toSequence;
      sequence++
    )
      excluded.add(sequence);
  const forbidden = new Set(excluded);
  for (const gap of source.gaps)
    for (
      let sequence = gap.fromSequence;
      sequence <= gap.toSequence;
      sequence++
    ) {
      if (
        (gap.code === "secure-exclusion" || gap.code === "scope-exclusion") &&
        !excluded.has(sequence)
      )
        return false;
      if (gap.code === "input-loss") forbidden.add(sequence);
    }
  const excludedFrames = new Set(source.excludedFrameIds);
  for (const item of candidate.coverage) {
    if (item.frameIds.some((id) => excludedFrames.has(id))) return false;
    if (item.disposition === "explained")
      for (
        let sequence = item.fromSequence;
        sequence <= item.toSequence;
        sequence++
      )
        if (forbidden.has(sequence)) return false;
  }
  if (candidate.definition)
    for (const origin of candidate.definition.provenance.steps) {
      if (origin.origin !== "demonstration") return false;
      for (const range of origin.eventRanges) {
        if (range.toSequence > source.finalSequence) return false;
        for (
          let sequence = range.fromSequence;
          sequence <= range.toSequence;
          sequence++
        )
          if (forbidden.has(sequence)) return false;
      }
    }
  if (
    ((source.termination !== "stopped" ||
      source.gaps.length ||
      source.excludedEventRanges.length) &&
      !value.sourceIssue) ||
    (value.sourceIssue && blank(value.sourceIssue.question))
  )
    return false;
  if (
    value.status !== deriveTaskAnalysisStatus(value) ||
    (value.splitReason &&
      !candidate.issues.some((issue) => issue.code === "needs-split"))
  )
    return false;
  if (value.provenance.origin === "source-audit")
    return candidate.definition === undefined;
  const references = value.provenance.references;
  return (
    references.every(
      (reference) =>
        !blank(reference.promptName) && !blank(reference.modelAlias),
    ) &&
    new Set(
      references.map((reference) =>
        JSON.stringify([
          reference.promptName,
          reference.promptVersion,
          reference.modelAlias,
        ]),
      ),
    ).size === references.length
  );
};
export const parseTaskAnalysisProposal = (
  value: unknown,
): ContractValidation<TaskAnalysisProposal> =>
  parseContract(proposal, value, validProposal);
export const decodeTaskAnalysisProposal = (
  wire: string,
): ContractValidation<TaskAnalysisProposal> =>
  decodeContract(wire, parseTaskAnalysisProposal);
export const canonicalizeTaskAnalysisProposal = (
  wire: string,
): ContractValidation<string> => {
  const parsed = decodeTaskAnalysisProposal(wire);
  if (!parsed.ok) return parsed;
  const value = canonicalize(parsed.value);
  return value === undefined
    ? { ok: false, code: "invalid-shape" }
    : { ok: true, value };
};
