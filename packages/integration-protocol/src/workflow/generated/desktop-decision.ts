/* Generated from integration-protocol/rust. Run pnpm generate:workflow. */

/**
 * A grounder proposes mechanics or a visual judgment; it cannot mint runtime identities, approval or dispatch authority.
 */
export type DesktopDecision =
  | {
      consequence: DecisionConsequence;
      explanation: Text1To512;
      kind: "action";
      operation: DesktopOperation;
    }
  | {
      explanation: Text1To512;
      kind: "observe-again";
    }
  | {
      explanation: Text1To512;
      kind: "verified";
    }
  | {
      explanation: Text1To512;
      kind: "handoff";
    };
export type DecisionConsequence = "ordinary" | "confirm";
export type Text1To512 = string;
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
export type Id = string;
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

export interface Point {
  x: Fraction;
  y: Fraction;
}
