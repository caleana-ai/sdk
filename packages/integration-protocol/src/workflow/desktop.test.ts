import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  decodeDesktopAction,
  decodeDesktopObservation,
  decodeStagedBatch,
  decodeDispatchReceipt,
  decodeStepVerification,
} from "./desktop-wire.js";
const vectors: { name: string; kind: string; wire: string; valid: boolean }[] =
  JSON.parse(
    readFileSync(
      new URL("../../fixtures/workflow/desktop-contract-vectors.json", import.meta.url),
      "utf8",
    ),
  );
const parse = {
  action: decodeDesktopAction,
  observation: decodeDesktopObservation,
  batch: decodeStagedBatch,
  receipt: decodeDispatchReceipt,
  verification: decodeStepVerification,
};
for (const vector of vectors) {
  test(`desktop contract: ${vector.name}`, () => {
    assert.ok(vector.kind in parse);
    const validate = parse[vector.kind as keyof typeof parse];
    assert.equal(validate(vector.wire).ok, vector.valid);
  });
}
