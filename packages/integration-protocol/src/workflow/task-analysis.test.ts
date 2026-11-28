import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  decodeTaskAnalysisCandidate,
  decodeTaskAnalysisIntent,
  decodeTaskAnalysisRequest,
  taskAnalysisRequestSchema,
} from "./task-analysis.js";
const vectors: {
  name: string;
  wire: string;
  valid: boolean;
  kind: "candidate" | "intent";
}[] = JSON.parse(
  readFileSync(
    new URL("../../fixtures/workflow/task-analysis-vectors.json", import.meta.url),
    "utf8",
  ),
);
for (const vector of vectors)
  test(`task analysis: ${vector.name}`, () => {
    const parsed =
      vector.kind === "candidate"
        ? decodeTaskAnalysisCandidate(vector.wire)
        : decodeTaskAnalysisIntent(vector.wire);
    assert.equal(parsed.ok, vector.valid);
  });

const request = {
  intent: {
    uploadId: "00000000-0000-0000-0000-000000000099",
    brief: "Write a reusable note",
  },
  invocationContext: {
    temporal: {
      capturedAt: "2026-10-24T04:00:00.000Z",
      localDate: "2026-10-24",
      timeZone: "Australia/Melbourne",
      locale: "en-AU",
    },
  },
};
test("analysis requests reuse canonical invocation context and one upload intent", () => {
  assert.deepEqual(taskAnalysisRequestSchema.parse(request), request);
  assert(decodeTaskAnalysisRequest(JSON.stringify(request)).ok);
  for (const value of [
    { ...request, uploadId: request.intent.uploadId },
    { ...request, workspaceId: request.intent.uploadId },
    { ...request, intent: { ...request.intent, actor: "forged" } },
    {
      ...request,
      invocationContext: {
        temporal: {
          ...request.invocationContext.temporal,
          localDate: "2026-10-23",
        },
      },
    },
    {
      ...request,
      invocationContext: {
        temporal: {
          ...request.invocationContext.temporal,
          timeZone: "unknown",
        },
      },
    },
    { ...request, invocationContext: undefined },
    { ...request, intent: undefined },
    { ...request, intent: { ...request.intent, brief: "\u0085\ufeff" } },
  ])
    assert(!decodeTaskAnalysisRequest(JSON.stringify(value)).ok);
  const wire = JSON.stringify(request);
  assert(
    !decodeTaskAnalysisRequest(
      wire.replace('"brief":', '"brief":"duplicate","brief":'),
    ).ok,
  );
});
