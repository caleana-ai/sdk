/* Generated from integration-protocol/rust. Run pnpm generate:workflow. */

export type UtcTimestamp = string;
export type Id = string;
export type Digest = string;

/**
 * Durable acknowledgement contains immutable server facts, never execution authority.
 */
export interface TaskPublicationReceipt {
  createdAt: UtcTimestamp;
  id: Id;
  proposalId: Id;
  requestDigest: Digest;
  requestId: Id;
  workflowId: Id;
  workflowVersionId: Id;
  workspaceId: Id;
}
