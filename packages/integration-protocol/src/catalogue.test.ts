import assert from "node:assert/strict";
import { test } from "node:test";
import { integrationCatalogueSchema, integrationSetupRequestSchema } from "./catalogue.js";
const source = { manifest: { schemaVersion: 1, key: "fixture", version: "1", displayName: "Fixture", capabilities: { sources: { events: ["session-created"] } }, adapterConfigSchema: { type: "object", properties: {}, additionalProperties: false } }, description: "Fixture integration", connectionKind: "external-service", setupInstructions: ["Connect the service."] };
test("catalogue requires immutable revisions, bounded metadata and unique software identities", () => {
 const entry = { ...source, revision: "a".repeat(64) };
 assert.equal(integrationCatalogueSchema.parse([entry]).length, 1);
 assert.equal(integrationCatalogueSchema.safeParse([entry,entry]).success, false);
 assert.equal(integrationCatalogueSchema.safeParse([{ ...entry, revision: "latest" }]).success, false);
 assert.equal(integrationCatalogueSchema.safeParse([{ ...entry, credentials: "forbidden" }]).success, false);
 assert.equal(integrationCatalogueSchema.safeParse([{ ...entry, setupInstructions: [] }]).success, false);
});
test("setup accepts an exact catalogue reference, never a caller-supplied manifest", () => {
 const request = { requestId: "10000000-0000-4000-8000-000000000001", workspaceId: "10000000-0000-4000-8000-000000000002", catalogueKey: "fixture", catalogueRevision: "a".repeat(64), name: "Fixture", hostConfig: {}, enabled: false };
 assert.equal(integrationSetupRequestSchema.parse(request).enabled, false);
 assert.equal(integrationSetupRequestSchema.safeParse({ ...request, manifest: source.manifest }).success, false);
 assert.equal(integrationSetupRequestSchema.safeParse({ ...request, requestId: "display-name" }).success, false);
});
