/* Generated from integration-protocol/rust. Run pnpm generate:workflow. */

export type Text0To1024 = string;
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
export type Integer1To4096 = number;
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
export type Id = string;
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
export type TaskResolutionKind = "specify" | "narrow";
export type TaskQuestion =
  | {
      issueId: Id;
      kind: "analysis-issue";
    }
  | {
      kind: "source-incomplete";
    }
  | {
      kind: "split";
      reason: TaskAnalysisSplitReason;
    };
export type TaskAnalysisSplitReason = "evidence-budget" | "task-size";
/**
 * @minItems 1
 * @maxItems 32
 */
export type IdList1To32 = [Id, ...Id[]];
/**
 * @minItems 0
 * @maxItems 34
 */
export type TaskResolutionList0To34 = TaskResolution[];

export interface TaskRevisionIntent {
  content: TaskRevisionContent;
  proposalId: Id;
  requestId: Id;
  resolutions: TaskResolutionList0To34;
  reviewed: boolean;
  workflow?: ExistingWorkflowDestination;
  workspaceId: Id;
}
export interface TaskRevisionContent {
  description: Text0To1024;
  inputs: TaskInputList0To16;
  name: Text1To128;
  objective: Text1To4096;
  steps: TaskStepList1To32;
  targets: TaskTargetList1To16;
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
export interface TaskResolution {
  kind: TaskResolutionKind;
  question: TaskQuestion;
  stepIds: IdList1To32;
}
export interface ExistingWorkflowDestination {
  expectedVersionId: Id;
  id: Id;
}
