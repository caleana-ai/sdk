/* Generated from integration-protocol/rust. Run pnpm generate:workflow. */

export type Digest = string;
export type Id = string;
export type EquivalenceBasis = "semantic-identity" | "visual-anchors" | "human-restaged";
export type DispatchOutcome = "attempted" | "not-attempted" | "uncertain";
export type Integer1To256 = number;

/**
 * A receipt describes dispatch facts; it is not verification of the task outcome.
 */
export interface DispatchReceipt {
  actionDigest: Digest;
  actionId: Id;
  binding: RuntimeBinding;
  dispatchObservationId: Id;
  equivalence: EquivalenceBasis;
  outcome: DispatchOutcome;
  sequence: Integer1To256;
  stagedObservationId: Id;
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
