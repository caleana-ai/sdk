/* Generated from integration-protocol/rust. Run pnpm generate:workflow. */

export type TaskPublicationResolution =
  | {
      kind: "committed";
      receipt: TaskPublicationReceipt;
    }
  | {
      kind: "rejected";
      rejection: TaskPublicationRejection;
    };
export type UtcTimestamp = string;
export type Id = string;
export type Digest = string;
export type TaskPublicationRejectionReason = "proposal-unavailable";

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
/**
 * Durable proof that this exact request cannot subsequently publish.
 */
export interface TaskPublicationRejection {
  actorId: Id;
  createdAt: UtcTimestamp;
  id: Id;
  proposalId: Id;
  reason: TaskPublicationRejectionReason;
  requestDigest: Digest;
  requestId: Id;
  workspaceId: Id;
}
