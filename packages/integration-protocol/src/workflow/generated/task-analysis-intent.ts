/* Generated from integration-protocol/rust. Run pnpm generate:workflow. */

export type Text1To2000 = string;
export type Id = string;

export interface TaskAnalysisIntent {
  brief: Text1To2000;
  uploadId: Id;
}
