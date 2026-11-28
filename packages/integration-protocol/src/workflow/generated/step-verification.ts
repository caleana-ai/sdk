/* Generated from integration-protocol/rust. Run pnpm generate:workflow. */

/**
 * @minItems 1
 * @maxItems 256
 */
export type IdList1To256 = [Id, ...Id[]];
export type Id = string;
export type VerificationBasis = "semantic-readback" | "visual-comparison" | "human-confirmation";
/**
 * @minItems 1
 * @maxItems 16
 */
export type IdList1To16 = [Id, ...Id[]];
export type VerificationOutcome = "verified" | "not-verified" | "needs-human";

export interface StepVerification {
  actionIds: IdList1To256;
  basis: VerificationBasis;
  observationIds: IdList1To16;
  outcome: VerificationOutcome;
  taskStepId: Id;
}
