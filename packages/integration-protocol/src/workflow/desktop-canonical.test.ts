import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import canonicalize from "canonicalize";
import {
  canonicalizeDesktopAction,
  canonicalizeStagedBatch,
} from "./desktop-canonical.js";
const standard: { name: string; wire: string; canonical: string }[] =
  JSON.parse(
    readFileSync(
      new URL("../../fixtures/workflow/canonical-json-vectors.json", import.meta.url),
      "utf8",
    ),
  );
for (const vector of standard) {
  test(`canonical JSON: ${vector.name}`, () => {
    assert.equal(canonicalize(JSON.parse(vector.wire)), vector.canonical);
  });
}
const contracts: {
  name: string;
  wire: string;
  kind: string;
  valid: boolean;
  canonical?: string;
}[] = JSON.parse(
  readFileSync(
    new URL("../../fixtures/workflow/desktop-contract-vectors.json", import.meta.url),
    "utf8",
  ),
);
for (const vector of contracts.filter(
  (item) => item.kind === "action" || item.kind === "batch",
)) {
  test(`canonical authority input: ${vector.name}`, () => {
    const result =
      vector.kind === "action"
        ? canonicalizeDesktopAction(vector.wire)
        : canonicalizeStagedBatch(vector.wire);
    assert.equal(result.ok, vector.valid);
    if (result.ok) assert.equal(result.value, vector.canonical);
  });
}
