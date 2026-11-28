/* Generated from integration-protocol/rust. Run pnpm generate:workflow. */

export type Id = string;
export type Digest = string;
export type Integer0To9007199254740991 = number;
export type Integer1To16000000 = number;
export type Integer1To16000 = number;
export type ObservationPrivacy = "inspected" | "needs-review" | "excluded";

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
export interface SurfaceGeometry {
  height: Integer1To16000000;
  scaleMilli: Integer1To16000;
  width: Integer1To16000000;
}
