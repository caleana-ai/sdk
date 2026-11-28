import { test } from "node:test";
import assert from "node:assert/strict";
import { recordingStatusSchema } from "./recording.js";

const status = {
  phase: "idle",
  captureId: null,
  applicationName: "",
  eventCount: 0,
  frameCount: 0,
  durationMs: 0,
  issues: [],
  preview: [],
};
test("recording status carries source identity and preparation/Stop truth", () => {
  for (const phase of [
    "idle",
    "preparing",
    "recording",
    "stopping",
    "captured",
    "inferring",
    "proposed",
    "failed",
  ])
    assert.equal(
      recordingStatusSchema.safeParse({ ...status, phase }).success,
      true,
    );
  for (const value of [
    { ...status, captureId: "not-a-capture" },
    { ...status, frameCount: -1 },
    { ...status, captureId: undefined },
    { ...status, frameCount: undefined },
    { ...status, phase: "starting" },
  ])
    assert.equal(recordingStatusSchema.safeParse(value).success, false);
});
