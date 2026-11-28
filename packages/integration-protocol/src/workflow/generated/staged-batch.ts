/* Generated from integration-protocol/rust. Run pnpm generate:workflow. */

/**
 * @minItems 1
 * @maxItems 16
 */
export type DesktopActionList1To16 = [DesktopAction, ...DesktopAction[]];
export type Id = string;
export type DesktopOperation =
  | {
      button: MouseButton;
      count: Integer1To3;
      kind: "click";
      target: ActionTarget;
    }
  | {
      kind: "text";
      value: Text1To4096;
    }
  | {
      key: Key;
      kind: "key";
      modifiers: ModifierList0To4;
    }
  | {
      kind: "scroll";
      target: ActionTarget;
      x: Integer1200To1200;
      y: Integer1200To1200;
    }
  | {
      durationMs: Integer50To1000;
      end: Point;
      kind: "drag";
      start: Point;
    }
  | {
      kind: "focus";
      surfaceId: Id;
    }
  | {
      durationMs: Integer0To1000;
      kind: "wait";
    }
  | {
      kind: "copy";
    }
  | {
      clipboardRef: Id;
      kind: "paste";
    };
export type MouseButton = "left" | "right" | "middle";
export type Integer1To3 = number;
export type ActionTarget =
  | {
      kind: "point";
      point: Point;
    }
  | {
      handle: Id;
      kind: "element";
    };
export type Fraction = number;
export type Text1To4096 = string;
/**
 * Portable names are translated by the adapter, never native key codes.
 */
export type Key =
  | "a"
  | "b"
  | "c"
  | "d"
  | "e"
  | "f"
  | "g"
  | "h"
  | "i"
  | "j"
  | "k"
  | "l"
  | "m"
  | "n"
  | "o"
  | "p"
  | "q"
  | "r"
  | "s"
  | "t"
  | "u"
  | "v"
  | "w"
  | "x"
  | "y"
  | "z"
  | "digit0"
  | "digit1"
  | "digit2"
  | "digit3"
  | "digit4"
  | "digit5"
  | "digit6"
  | "digit7"
  | "digit8"
  | "digit9"
  | "enter"
  | "tab"
  | "escape"
  | "space"
  | "backspace"
  | "delete"
  | "arrow-left"
  | "arrow-right"
  | "arrow-up"
  | "arrow-down"
  | "home"
  | "end"
  | "page-up"
  | "page-down"
  | "minus"
  | "equal"
  | "bracket-left"
  | "bracket-right"
  | "backslash"
  | "semicolon"
  | "quote"
  | "comma"
  | "period"
  | "slash"
  | "backquote"
  | "f1"
  | "f2"
  | "f3"
  | "f4"
  | "f5"
  | "f6"
  | "f7"
  | "f8"
  | "f9"
  | "f10"
  | "f11"
  | "f12";
export type Modifier = "command" | "control" | "alt" | "shift";
/**
 * @minItems 0
 * @maxItems 4
 */
export type ModifierList0To4 = Modifier[];
export type Integer1200To1200 = number;
export type Integer50To1000 = number;
export type Integer0To1000 = number;
export type Digest = string;
export type Text1To2048 = string;
export type Integer0To9007199254740991 = number;
export type Integer1To16000000 = number;
export type Integer1To16000 = number;
export type ObservationPrivacy = "inspected" | "needs-review" | "excluded";

export interface StagedBatch {
  actions: DesktopActionList1To16;
  binding: RuntimeBinding;
  consequence: Text1To2048;
  expectedResult: Text1To2048;
  id: Id;
  observation: DesktopObservation;
  taskStepId: Id;
}
export interface DesktopAction {
  id: Id;
  observationId: Id;
  operation: DesktopOperation;
  targetRoleId: Id;
  taskStepId: Id;
}
export interface Point {
  x: Fraction;
  y: Fraction;
}
export interface RuntimeBinding {
  actorId: Id;
  inputDigest: Digest;
  runId: Id;
  runtimeGeneration: Id;
  scopeId: Id;
  sessionId: Id;
  workflowVersionId: Id;
  workspaceId: Id;
}
/**
 * Native retains pixel buffers and identity proofs outside this wire value.
 */
export interface DesktopObservation {
  binding: RuntimeBinding;
  capturedAtMs: Integer0To9007199254740991;
  contextId: Id;
  expiresAtMs: Integer0To9007199254740991;
  geometry: SurfaceGeometry;
  id: Id;
  imageDigest: Digest;
  privacy: ObservationPrivacy;
  semanticComplete: boolean;
  surfaceId: Id;
  targetRoleId: Id;
}
export interface SurfaceGeometry {
  height: Integer1To16000000;
  scaleMilli: Integer1To16000;
  width: Integer1To16000000;
}
