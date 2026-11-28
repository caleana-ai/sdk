/* Generated from integration-protocol/rust. Run pnpm generate:workflow. */

export type AnalysisCoverage =
  | {
      disposition: "explained";
      frameIds: IdList0To16;
      fromSequence: Integer1To4096;
      stepId: Id;
      toSequence: Integer1To4096;
    }
  | {
      disposition: "supporting";
      explanation: Text1To512;
      frameIds: IdList0To16;
      fromSequence: Integer1To4096;
      stepId?: Id;
      toSequence: Integer1To4096;
    }
  | {
      disposition: "needs-review";
      frameIds: IdList0To16;
      fromSequence: Integer1To4096;
      issueId: Id;
      toSequence: Integer1To4096;
    };
export type Id = string;
/**
 * @minItems 0
 * @maxItems 16
 */
export type IdList0To16 = Id[];
export type Integer1To4096 = number;
export type Text1To512 = string;
/**
 * @minItems 0
 * @maxItems 4096
 */
export type AnalysisCoverageList0To4096 = AnalysisCoverage[];
export type TaskExecutionKind = "desktop-task/v3";
export type TaskInput =
  | {
      key: InputKey;
      label: Text1To128;
      maxLength: Integer1To4096;
      multiline: boolean;
      type: "text";
    }
  | {
      key: InputKey;
      label: Text1To128;
      max: FiniteNumber;
      min: FiniteNumber;
      type: "number";
    }
  | {
      key: InputKey;
      label: Text1To128;
      type: "boolean";
    }
  | {
      key: InputKey;
      label: Text1To128;
      options: Text1To256List1To64;
      type: "choice";
    };
export type InputKey = string;
export type Text1To128 = string;
export type FiniteNumber = number;
/**
 * @minItems 1
 * @maxItems 64
 */
export type Text1To256List1To64 = [Text1To256, ...Text1To256[]];
export type Text1To256 = string;
/**
 * @minItems 0
 * @maxItems 16
 */
export type TaskInputList0To16 = TaskInput[];
export type Text1To4096 = string;
export type Digest = string;
/**
 * @minItems 1
 * @maxItems 32
 */
export type StepProvenanceList1To32 = [StepProvenance, ...StepProvenance[]];
export type StepProvenance =
  | {
      eventRanges: SourceRangeList0To4096;
      frameDigests: DigestList0To512;
      origin: "demonstration";
      stepId: Id;
    }
  | {
      origin: "clarification";
      stepId: Id;
    };
/**
 * @minItems 0
 * @maxItems 4096
 */
export type SourceRangeList0To4096 = SourceRange[];
/**
 * @minItems 0
 * @maxItems 512
 */
export type DigestList0To512 = Digest[];
export type Integer3To3 = number;
/**
 * @minItems 1
 * @maxItems 32
 */
export type TaskStepList1To32 = [TaskStep, ...TaskStep[]];
/**
 * @minItems 1
 * @maxItems 9
 */
export type ActionFamilyList1To9 = [ActionFamily, ...ActionFamily[]];
export type ActionFamily = "click" | "text" | "key" | "scroll" | "drag" | "focus" | "wait" | "copy" | "paste";
export type Text1To2048 = string;
/**
 * @minItems 0
 * @maxItems 16
 */
export type InputKeyList0To16 = InputKey[];
export type StoppingPoint = "continue" | "confirm" | "finish";
/**
 * @minItems 1
 * @maxItems 16
 */
export type IdList1To16 = [Id, ...Id[]];
/**
 * @minItems 1
 * @maxItems 16
 */
export type TaskTargetList1To16 = [TaskTarget, ...TaskTarget[]];
export type Text1To64 = string;
export type Text1To240 = string;
export type Text0To2048 = string;
export type AnalysisIssueCode =
  | "intent-unclear"
  | "missing-evidence"
  | "privacy-excluded"
  | "target-unavailable"
  | "unsupported-effect"
  | "needs-split";
export type Text1To1024 = string;
/**
 * @minItems 0
 * @maxItems 32
 */
export type AnalysisIssueList0To32 = AnalysisIssue[];
export type TaskAnalysisProvenance =
  | {
      origin: "model";
      references: AnalysisModelReferenceList1To8;
    }
  | {
      origin: "source-audit";
    };
/**
 * @minItems 1
 * @maxItems 8
 */
export type AnalysisModelReferenceList1To8 = [AnalysisModelReference, ...AnalysisModelReference[]];
export type Integer1To9007199254740991 = number;
export type TaskSourceIssueCode = "source-incomplete";
/**
 * @minItems 0
 * @maxItems 512
 */
export type IdList0To512 = Id[];
export type Integer0To4096 = number;
export type GapCode = "input-loss" | "visual-loss" | "secure-exclusion" | "scope-exclusion" | "interruption";
/**
 * @minItems 0
 * @maxItems 256
 */
export type CaptureGapList0To256 = CaptureGap[];
export type Integer0To301000 = number;
export type SourceNoticeReason =
  "privacy-withheld" | "visual-unavailable" | "accessibility-incomplete" | "input-unavailable";
export type CaptureAttribution =
  | {
      kind: "surface";
      scopeApplicationId: Id;
      surfaceId: Id;
    }
  | {
      kind: "application";
      scopeApplicationId: Id;
    }
  | {
      kind: "unattributed";
    };
/**
 * @minItems 0
 * @maxItems 1024
 */
export type SourceNoticeList0To1024 = SourceNotice[];
export type CaptureTermination = "stopped" | "interrupted" | "limit";
export type TaskAnalysisSplitReason = "evidence-budget" | "task-size";
export type TaskAnalysisStatus = "review-ready" | "needs-clarification" | "needs-split";

export interface TaskAnalysisProposal {
  candidate: TaskAnalysisCandidate;
  captureId: Id;
  id: Id;
  manifestDigest: Digest;
  provenance: TaskAnalysisProvenance;
  sourceIssue?: TaskSourceIssue;
  sourceState: TaskSourceState;
  splitReason?: TaskAnalysisSplitReason;
  status: TaskAnalysisStatus;
}
export interface TaskAnalysisCandidate {
  coverage: AnalysisCoverageList0To4096;
  definition?: DesktopTaskDefinition;
  description: Text0To2048;
  issues: AnalysisIssueList0To32;
  name: Text1To128;
}
export interface DesktopTaskDefinition {
  executionKind: TaskExecutionKind;
  inputs: TaskInputList0To16;
  objective: Text1To4096;
  provenance: TaskProvenance;
  schemaVersion: Integer3To3;
  steps: TaskStepList1To32;
  targets: TaskTargetList1To16;
}
export interface TaskProvenance {
  captureDigest: Digest;
  steps: StepProvenanceList1To32;
}
export interface SourceRange {
  fromSequence: Integer1To4096;
  toSequence: Integer1To4096;
}
export interface TaskStep {
  allowedActions: ActionFamilyList1To9;
  expectedResult: Text1To2048;
  id: Id;
  inputKeys: InputKeyList0To16;
  instruction: Text1To4096;
  label: Text1To128;
  stoppingPoint: StoppingPoint;
  targetRoleIds: IdList1To16;
}
export interface TaskTarget {
  application?: ApplicationIdentity;
  id: Id;
  label: Text1To128;
}
export interface ApplicationIdentity {
  namespace: Text1To64;
  value: Text1To240;
}
export interface AnalysisIssue {
  code: AnalysisIssueCode;
  id: Id;
  question: Text1To1024;
}
export interface AnalysisModelReference {
  modelAlias: Text1To128;
  promptName: Text1To128;
  promptVersion: Integer1To9007199254740991;
}
export interface TaskSourceIssue {
  code: TaskSourceIssueCode;
  question: Text1To1024;
}
export interface TaskSourceState {
  excludedEventRanges: SourceRangeList0To4096;
  excludedFrameIds: IdList0To512;
  finalSequence: Integer0To4096;
  gaps: CaptureGapList0To256;
  notices: SourceNoticeList0To1024;
  termination: CaptureTermination;
}
export interface CaptureGap {
  code: GapCode;
  fromSequence: Integer1To4096;
  id: Id;
  toSequence: Integer1To4096;
}
export interface SourceNotice {
  completedMs: Integer0To301000;
  id: Id;
  reason: SourceNoticeReason;
  startedMs: Integer0To301000;
  target: CaptureAttribution;
}
