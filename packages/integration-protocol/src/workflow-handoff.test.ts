import assert from "node:assert/strict"
import test from "node:test"
import { readFileSync } from "node:fs"
import {
  prepareWorkflowHandoffSchema,
  workflowHandoffInputValuesSchema,
  workflowHandoffSchema,
  workflowPresenceResponseSchema,
} from "./workflow-handoff.js"

const fixture = JSON.parse(readFileSync(new URL("../fixtures/workflow-handoff.json", import.meta.url), "utf8"))

test("workflow handoff fixture preserves typed zero, false and exact native association", () => {
  const handoff = workflowHandoffSchema.parse(fixture)
  assert.equal(handoff.inputs.amount, 0)
  assert.equal(handoff.inputs.enabled, false)
  assert.equal(handoff.runId, null)
  const runId = "66666666-6666-4666-8666-666666666666"
  assert.ok(workflowHandoffSchema.safeParse({ ...handoff, status: "bound", runId,
    receipt: { id: runId, status: "verified", verifiedSteps: 2 } }).success)
  assert.equal(workflowHandoffSchema.safeParse({ ...handoff, status: "bound" }).success, false)
  assert.equal(workflowHandoffSchema.safeParse({ ...handoff, runId }).success, false)
  assert.equal(workflowHandoffSchema.safeParse({ ...handoff, status: "bound", runId,
    receipt: { id: handoff.id, status: "verified", verifiedSteps: 2 } }).success, false)
})

test("handoff input budget counts UTF-8 bytes and rejects values outside typed scalars", () => {
  assert.deepEqual(workflowHandoffInputValuesSchema.parse({ count: 0, enabled: false, note: "" }), { count: 0, enabled: false, note: "" })
  assert.ok(workflowHandoffInputValuesSchema.safeParse(Object.fromEntries(Array.from({ length: 16 }, (_, i) => [String(i), ""]))).success)
  assert.equal(workflowHandoffInputValuesSchema.safeParse(Object.fromEntries(Array.from({ length: 17 }, (_, i) => [String(i), ""]))).success, false)
  const within = Object.fromEntries(Array.from({ length: 4 }, (_, i) => [String(i), "🙂".repeat(4000)]))
  assert.ok(workflowHandoffInputValuesSchema.safeParse(within).success)
  assert.equal(workflowHandoffInputValuesSchema.safeParse({ ...within, overflow: "🙂".repeat(4000) }).success, false)
  for (const value of [null, [], {}, Number.POSITIVE_INFINITY, Number.NaN]) {
    assert.equal(workflowHandoffInputValuesSchema.safeParse({ value }).success, false)
  }
})

test("presence and preparation are bounded closed envelopes, never an approval flag", () => {
  assert.ok(workflowPresenceResponseSchema.safeParse({ environmentId: fixture.environmentId, offers: [fixture] }).success)
  assert.equal(workflowPresenceResponseSchema.safeParse({ environmentId: fixture.environmentId, offers: Array.from({ length: 21 }, () => fixture) }).success, false)
  const input = { incarnationId: "55555555-5555-4555-8555-555555555555", runId: "66666666-6666-4666-8666-666666666666",
    commitment: "a".repeat(64), versionId: fixture.versionId, sessionId: fixture.sessionId, inputs: fixture.inputs }
  assert.ok(prepareWorkflowHandoffSchema.safeParse(input).success)
  assert.equal(prepareWorkflowHandoffSchema.safeParse({ ...input, approved: true }).success, false)
  assert.equal(prepareWorkflowHandoffSchema.safeParse({ ...input, commitment: "arbitrary text" }).success, false)
})
