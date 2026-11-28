/* Generated from integration-protocol/rust. Run pnpm generate:workflow. */

export type Id = string;
export type UtcTimestamp = string;
export type TaskPublicationRejectionReason = "proposal-unavailable";
export type Digest = string;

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
