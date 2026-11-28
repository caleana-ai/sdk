/* Generated from integration-protocol/rust. Run pnpm generate:workflow. */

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
export type Id = string;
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
