import assert from "node:assert/strict";
import { test } from "node:test";
import { readHostConfig } from "./host-config.js";

test("native effective defaults do not become configured settings on SDK round trips", () => {
  const projection = {
    adapterConfig: null,
    subjectImport: null,
    writeback: { ownerKinds: null, effectiveOwnerKinds: ["session" as const] },
  };
  assert.deepEqual(readHostConfig(projection), {});
  assert.deepEqual(
    readHostConfig({
      ...projection,
      writeback: { ownerKinds: ["session"], effectiveOwnerKinds: ["session"] },
    }),
    { writeback: { ownerKinds: ["session"] } },
  );
  assert.deepEqual(
    readHostConfig({
      ...projection,
      writeback: { ownerKinds: ["subject"], effectiveOwnerKinds: ["subject"] },
    }),
    { writeback: { ownerKinds: ["subject"] } },
  );
  assert.throws(() => readHostConfig(null), /unavailable/);
});
