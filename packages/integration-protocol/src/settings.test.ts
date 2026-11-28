import assert from "node:assert/strict";
import { test } from "node:test";
import { integrationHostConfigSchema } from "./settings.js";

test("host policy has configured absence or a complete finite resource allowance", () => {
  assert.deepEqual(integrationHostConfigSchema.parse({}), {});
  for (const ownerKinds of [["session"], ["subject"], ["session", "subject"]])
    assert.deepEqual(
      integrationHostConfigSchema.parse({ writeback: { ownerKinds } }),
      { writeback: { ownerKinds } },
    );
  for (const writeback of [
    {},
    { ownerKinds: null },
    { ownerKinds: [] },
    { ownerKinds: ["session", "session"] },
    { ownerKinds: ["other"] },
    { ownerKinds: ["session"], effectiveOwnerKinds: ["session"] },
  ])
    assert.equal(
      integrationHostConfigSchema.safeParse({ writeback }).success,
      false,
    );
});
