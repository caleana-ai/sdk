import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  isPrintableDesktopKey,
  parseDesktopAgentDecision,
  parseDesktopAgentTurn,
} from "./desktop-agent.js";
const vectors: { name: string; kind: string; wire: string; valid: boolean }[] =
  JSON.parse(
    readFileSync(
      new URL("../../fixtures/workflow/desktop-agent-decision-vectors.json", import.meta.url),
      "utf8",
    ),
  );
for (const vector of vectors)
  test(`desktop agent ${vector.kind}: ${vector.name}`, () => {
    const parse =
      vector.kind === "turn" ? parseDesktopAgentTurn : parseDesktopAgentDecision;
    assert.equal(parse(JSON.parse(vector.wire)).ok, vector.valid);
  });
test("printable keys match the Rust contract", () => {
  assert.ok(isPrintableDesktopKey("a") && isPrintableDesktopKey("digit7"));
  assert.ok(isPrintableDesktopKey("space"));
  assert.ok(!isPrintableDesktopKey("enter") && !isPrintableDesktopKey("f5"));
});
test("turn requests validate history through the agent turn contract", async () => {
  const { desktopAgentTurnRequestSchema } = await import("./desktop-agent.js");
  const request = {
    workspaceId: "8f0d4bb4-8d4c-4c34-9f1a-0d8c1d0b8a11",
    runId: "1f0d4bb4-8d4c-4c34-9f1a-0d8c1d0b8a11",
    instruction: "Open the second tab",
    invocationContext: {
      temporal: {
        capturedAt: "2026-11-26T02:00:00.000Z",
        localDate: "2026-11-26",
        timeZone: "Australia/Melbourne",
        locale: "en-AU",
      },
    },
    image: "data:image/jpeg;base64,AAAA",
    history: [
      {
        narration: "Wait",
        operations: [{ kind: "wait", durationMs: 10 }],
        completed: 1,
      },
    ],
  };
  assert.ok(desktopAgentTurnRequestSchema.safeParse(request).success);
  for (const forged of [
    { ...request, history: [{ ...request.history[0], completed: 2 }] },
    { ...request, instruction: " " },
    { ...request, image: "data:image/png;base64,AAAA" },
    { ...request, extra: true },
  ])
    assert.ok(!desktopAgentTurnRequestSchema.safeParse(forged).success);
});
