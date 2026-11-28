/* Generated from integration-protocol/rust. Run pnpm generate:workflow. */

export type Integer1To1800000 = number;
export type CaptureUploadState = "uploading" | "ready";
export type Id = string;

export interface CaptureAdmissionReceipt {
  expiresInMs: Integer1To1800000;
  state: CaptureUploadState;
  uploadId: Id;
}
