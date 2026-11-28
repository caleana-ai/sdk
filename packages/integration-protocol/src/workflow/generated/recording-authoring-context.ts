/* Generated from integration-protocol/rust. Run pnpm generate:workflow. */

export type Text0To2000 = string;
export type Id = string;
export type Integer1To2147483647 = number;

/**
 * Local authoring text, never source evidence, consent or execution authority.
 */
export interface RecordingAuthoringContext {
  brief: Text0To2000;
  captureId: Id;
  revision: Integer1To2147483647;
}
