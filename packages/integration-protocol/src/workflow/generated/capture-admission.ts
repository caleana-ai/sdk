/* Generated from integration-protocol/rust. Run pnpm generate:workflow. */

export type Id = string;
export type Text1To4096 = string;
export type Integer0To301000 = number;
export type ContextReason = "initial" | "window" | "document" | "focus" | "scope-expanded";
export type Integer1To4096 = number;
export type Integer1To16000000 = number;
export type Integer1To16000 = number;
export type Text1To512 = string;
/**
 * @minItems 0
 * @maxItems 4096
 */
export type ContextEpochList0To4096 = ContextEpoch[];
export type SourceAxes = "right-down";
export type CoordinateUnit = "pixel" | "logical-point";
/**
 * @minItems 0
 * @maxItems 32
 */
export type CaptureCoordinateSpaceList0To32 = CaptureCoordinateSpace[];
export type Integer1To301000 = number;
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
export type ObservedInput =
  | {
      button: SourceInteger;
      count: SourceInteger;
      kind: "pointer";
      phase: PointerPhase;
      point: SourcePoint;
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
      point: SourcePoint;
      unit: ScrollUnit;
      x: SourceMeasure;
      y: SourceMeasure;
    }
  | {
      kind: "focus";
    }
  | {
      kind: "copy";
    }
  | {
      kind: "paste";
    }
  | {
      kind: "unknown";
      reason: UnknownReason;
    };
export type SourceInteger = Integer0To9007199254740991 | null;
export type Integer0To9007199254740991 = number;
export type PointerPhase = "down" | "up" | "drag";
export type SourceMeasure = number;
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
export type ScrollUnit = "pixel" | "logical-point" | "line";
export type UnknownReason =
  | "unrecognized-input"
  | "enrichment-unavailable"
  | "scope-excluded"
  | "secure-excluded"
  | "privacy-excluded"
  | "input-lost";
export type ObservationPrivacy = "inspected" | "needs-review" | "excluded";
export type Text0To512 = string;
export type Text1To128 = string;
export type Text0To4096 = string;
/**
 * @minItems 0
 * @maxItems 4096
 */
export type CaptureInputList0To4096 = CaptureInput[];
export type Integer0To4096 = number;
export type Integer0To512 = number;
export type Integer1To1048576 = number;
export type Digest = string;
export type Integer1To1600 = number;
export type FrameMime = "image/jpeg";
export type Fraction = number;
/**
 * @minItems 0
 * @maxItems 128
 */
export type RedactionRectList0To128 = RedactionRect[];
/**
 * @minItems 0
 * @maxItems 512
 */
export type CaptureFrameList0To512 = CaptureFrame[];
export type GapCode = "input-loss" | "visual-loss" | "secure-exclusion" | "scope-exclusion" | "interruption";
/**
 * @minItems 0
 * @maxItems 256
 */
export type CaptureGapList0To256 = CaptureGap[];
export type Integer5To5 = number;
/**
 * @minItems 1
 * @maxItems 16
 */
export type ApplicationGrantList1To16 = [ApplicationGrant, ...ApplicationGrant[]];
export type Text1To64 = string;
export type Text1To240 = string;
export type Text1To256 = string;
export type CaptureWindows =
  | {
      kind: "selected";
      surfaceIds: IdList1To64;
    }
  | {
      kind: "application";
    };
/**
 * @minItems 1
 * @maxItems 64
 */
export type IdList1To64 = [Id, ...Id[]];
export type Integer1To9007199254740991 = number;
export type UtcTimestamp = string;
export type CaptureTermination = "stopped" | "interrupted" | "limit";
export type SourceNoticeReason =
  "privacy-withheld" | "visual-unavailable" | "accessibility-incomplete" | "input-unavailable";
/**
 * @minItems 0
 * @maxItems 1024
 */
export type SourceNoticeList0To1024 = SourceNotice[];
/**
 * @minItems 0
 * @maxItems 4096
 */
export type SourceRangeList0To4096 = SourceRange[];
/**
 * @minItems 0
 * @maxItems 512
 */
export type IdList0To512 = Id[];

export interface CaptureAdmission {
  manifest: RecordingManifest;
  notices: SourceNoticeList0To1024;
  review: CaptureReview;
}
export interface RecordingManifest {
  captureId: Id;
  contexts: ContextEpochList0To4096;
  coordinateSpaces: CaptureCoordinateSpaceList0To32;
  durationMs: Integer1To301000;
  events: CaptureInputList0To4096;
  finalSequence: Integer0To4096;
  frameCount: Integer0To512;
  frames: CaptureFrameList0To512;
  gaps: CaptureGapList0To256;
  manifestDigest: Digest;
  schemaVersion: Integer5To5;
  scope: CaptureGrant;
  startedAt: UtcTimestamp;
  termination: CaptureTermination;
  workspaceId: Id;
}
export interface ContextEpoch {
  documentUrl?: Text1To4096;
  endedMs?: Integer0To301000;
  id: Id;
  reason: ContextReason;
  scopeApplicationId: Id;
  sequence: Integer1To4096;
  startedMs: Integer0To301000;
  surface: CaptureSurface;
  surfaceId: Id;
  title?: Text1To512;
}
export interface CaptureSurface {
  height: Integer1To16000000;
  scaleMilli: Integer1To16000;
  width: Integer1To16000000;
}
export interface CaptureCoordinateSpace {
  axes: SourceAxes;
  id: Id;
  unit: CoordinateUnit;
}
export interface CaptureInput {
  afterFrameId?: Id;
  attribution: CaptureAttribution;
  beforeFrameId?: Id;
  id: Id;
  input: ObservedInput;
  occurredMs: Integer0To301000;
  privacy: ObservationPrivacy;
  receivedMs: Integer0To301000;
  semantic?: SemanticHint;
  sequence: Integer1To4096;
}
export interface SourcePoint {
  spaceId: Id;
  x: SourceMeasure;
  y: SourceMeasure;
}
export interface SemanticHint {
  label: Text0To512;
  role: Text1To128;
  value?: Text0To4096;
}
export interface CaptureFrame {
  byteLength: Integer1To1048576;
  completedMs: Integer0To301000;
  contextId: Id;
  digest: Digest;
  height: Integer1To1600;
  id: Id;
  mimeType: FrameMime;
  privacy: ObservationPrivacy;
  redactions: RedactionRectList0To128;
  sourceCrop: SourceCrop;
  startedMs: Integer0To301000;
  width: Integer1To1600;
}
export interface RedactionRect {
  height: Fraction;
  width: Fraction;
  x: Fraction;
  y: Fraction;
}
export interface SourceCrop {
  height: SourceMeasure;
  spaceId: Id;
  width: SourceMeasure;
  x: SourceMeasure;
  y: SourceMeasure;
}
export interface CaptureGap {
  code: GapCode;
  fromSequence: Integer1To4096;
  id: Id;
  toSequence: Integer1To4096;
}
export interface CaptureGrant {
  applications: ApplicationGrantList1To16;
  generation: Integer1To9007199254740991;
  id: Id;
}
export interface ApplicationGrant {
  id: Id;
  identity: ApplicationIdentity;
  name: Text1To256;
  windows: CaptureWindows;
}
export interface ApplicationIdentity {
  namespace: Text1To64;
  value: Text1To240;
}
export interface SourceNotice {
  completedMs: Integer0To301000;
  id: Id;
  reason: SourceNoticeReason;
  startedMs: Integer0To301000;
  target: CaptureAttribution;
}
export interface CaptureReview {
  eventRanges: SourceRangeList0To4096;
  frameIds: IdList0To512;
  metadataReviewed: boolean;
}
export interface SourceRange {
  fromSequence: Integer1To4096;
  toSequence: Integer1To4096;
}
