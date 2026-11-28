import type { ValidateFunction } from "ajv";
import { z } from "zod";
import { invocationContextSchema } from "../invocation-context.js";
import decisionValidator from "./generated/desktop-agent-decision.validator.js";
import turnValidator from "./generated/desktop-agent-turn.validator.js";
import decisionSchema from "./generated/desktop-agent-decision.schema.json" with { type: "json" };
import { parseContract } from "./contract-validation.js";
import type { ContractValidation } from "./contract-validation.js";
import type { DesktopAgentDecision } from "./generated/desktop-agent-decision.js";
import type { DesktopAgentTurn } from "./generated/desktop-agent-turn.js";
import type { DesktopOperation, Key } from "./generated/desktop-action.js";

export type { DesktopAgentDecision } from "./generated/desktop-agent-decision.js";
export type { DesktopAgentTurn } from "./generated/desktop-agent-turn.js";
export const desktopAgentDecisionJsonSchema: object = decisionSchema;

const printableNamed = new Set<Key>([
  "space",
  "minus",
  "equal",
  "bracket-left",
  "bracket-right",
  "backslash",
  "semicolon",
  "quote",
  "comma",
  "period",
  "slash",
  "backquote",
]);
/** Mirrors `Key::printable` in the Rust contract. */
export const isPrintableDesktopKey = (key: Key): boolean =>
  key.length === 1 || key.startsWith("digit") || printableNamed.has(key);

/** Mirrors `validate_agent_operation` in the Rust contract. */
export const isLiveDesktopOperation = (operation: DesktopOperation): boolean => {
  switch (operation.kind) {
    case "copy":
    case "paste":
    case "focus":
      return false;
    case "click":
    case "scroll":
      return operation.target.kind === "point";
    case "key": {
      const chord = operation.modifiers.some(
        (modifier) => modifier === "command" || modifier === "control",
      );
      return (
        (chord || !isPrintableDesktopKey(operation.key)) &&
        new Set(operation.modifiers).size === operation.modifiers.length &&
        !(chord && ["c", "v", "x"].includes(operation.key))
      );
    }
    default:
      return true;
  }
};

export const parseDesktopAgentDecision = (
  value: unknown,
): ContractValidation<DesktopAgentDecision> =>
  parseContract(
    decisionValidator as ValidateFunction<DesktopAgentDecision>,
    value,
    (decision) =>
      decision.kind !== "act" || decision.operations.every(isLiveDesktopOperation),
  );
export const parseDesktopAgentTurn = (
  value: unknown,
): ContractValidation<DesktopAgentTurn> =>
  parseContract(
    turnValidator as ValidateFunction<DesktopAgentTurn>,
    value,
    (turn) =>
      turn.completed <= turn.operations.length &&
      turn.operations.every(isLiveDesktopOperation),
  );

export const DESKTOP_AGENT_LIMITS = {
  instructionCharacters: 2000,
  imageCharacters: 1_400_000,
  turns: 40,
} as const;

/** One model turn request: the delegated instruction, the current window image and what earlier turns did. */
export const desktopAgentTurnRequestSchema = z
  .object({
    workspaceId: z.string().uuid(),
    runId: z.string().uuid(),
    instruction: z
      .string()
      .trim()
      .min(1)
      .max(DESKTOP_AGENT_LIMITS.instructionCharacters),
    invocationContext: invocationContextSchema,
    image: z
      .string()
      .max(DESKTOP_AGENT_LIMITS.imageCharacters)
      .regex(/^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/),
    history: z
      .array(z.unknown())
      .max(DESKTOP_AGENT_LIMITS.turns)
      .transform((items, context) =>
        items.map((item) => {
          const turn = parseDesktopAgentTurn(item);
          if (!turn.ok) {
            context.addIssue({ code: "custom", message: "Invalid agent turn" });
            return z.NEVER;
          }
          return turn.value;
        }),
      ),
  })
  .strict();
export type DesktopAgentTurnRequest = z.input<typeof desktopAgentTurnRequestSchema>;
export type DesktopAgentTurnInput = z.output<typeof desktopAgentTurnRequestSchema>;
