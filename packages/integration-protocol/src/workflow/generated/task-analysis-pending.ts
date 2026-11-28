/* Generated from integration-protocol/rust. Run pnpm generate:workflow. */

export type Id = string;
export type Integer250To10000 = number;

/**
 * Interpretation runs several bounded model calls, so it outlives one HTTP request. The service accepts it as background work; the caller polls the analysis until it returns the proposal or the rejection.
 */
export interface TaskAnalysisPending {
  analysisId: Id;
  pollAfterMs: Integer250To10000;
}
