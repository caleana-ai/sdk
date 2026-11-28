import type { DocumentRevisionOrigin } from "@caleana-ai/integration-protocol/document";
import assert from "node:assert/strict";
import test from "node:test";
import { GraphQLClient } from "graphql-request";
import { EventListener } from "./event-listener.js";
import { Writeback } from "./writeback.js";

const integrationId = "00000000-0000-4000-8000-000000000001";
const workspaceId = "00000000-0000-4000-8000-000000000003";
const ownerId = "00000000-0000-4000-8000-000000000004";
const revisionId = "00000000-0000-4000-8000-000000000005";
const destinationId = "00000000-0000-4000-8000-000000000006";
const tupleId = "00000000-0000-4000-8000-000000000007";
const claimToken = "00000000-0000-4000-8000-000000000008";
const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);
const response = (data: unknown) =>
  new Response(JSON.stringify({ data }), {
    headers: { "content-type": "application/json" },
  });
const bodyOf = async (input: RequestInfo | URL, init?: RequestInit) => {
  const body: unknown = await new Request(input, init).json();
  if (!isRecord(body) || typeof body.query !== "string")
    throw new Error("Expected GraphQL request");
  return { query: body.query, variables: body.variables };
};

const claimedWriteback = (
  id: string,
  origin: DocumentRevisionOrigin = "generated",
) => ({
  id,
  documentRevisionId: revisionId,
  workspaceIntegrationId: integrationId,
  workspaceIntegrationDestinationId: destinationId,
  deliveryTupleId: tupleId,
  userId: null,
  status: "processing" as const,
  consumerMetadata: {},
  capturedDurationMs: "12345",
  createdAt: "2030-01-02T00:00:00.000Z",
  updatedAt: "2030-01-02T00:00:00.000Z",
  workspaceIntegration: {
    id: integrationId,
    workspaceId,
    name: "Test integration",
    hostConfig: {},
    enabled: true,
  },
  documentRevision: {
    id: revisionId,
    documentId: "00000000-0000-4000-8000-000000000009",
    revisionNumber: 4,
    origin,
    contentSchemaId: "clinical-note-v1",
    contentSchemaVersion: "1.0.0",
    data: { sections: [{ title: "Assessment", text: "Stable" }] },
    generatedParameterValues: null,
    createdAt: "2030-01-02T00:00:00.000Z",
    document: {
      id: "00000000-0000-4000-8000-000000000009",
      workspaceId,
      ownerResource: { id: ownerId, workspaceId, kind: "subject" },
      generatedDocument: {
        outputDefinitionId: "00000000-0000-4000-8000-000000000009",
      },
    },
  },
});

for (const origin of ["generated", "user-edit"] as const)
  test(`push dispatch preserves destination and subject-owner contracts for ${origin}`, async () => {
    const id = "00000000-0000-4000-8000-000000000011";
    let handle: import("./integration-connection.js").IntegrationConnectionOptions["handleEvent"];
    const client = new GraphQLClient("https://sdk.test/graphql", {
      fetch: async () =>
        response({ documentDeliveryDispatch: claimedWriteback(id, origin) }),
    });
    const originalFetch = globalThis.fetch;
    globalThis.fetch = async () =>
      new Response(
        JSON.stringify({
          type: "writeback-requested",
          resourceId: id,
          claimToken,
          destinationId,
          deliveryTupleId: tupleId,
          destinationKey: "opaque-path",
        }),
      );
    const listener = new EventListener(
      client,
      { apiUrl: "https://sdk.test/graphql", apiKey: "api_test" },
      { integrationId, eventTypes: ["writeback-requested"] },
      (options) => {
        handle = options.handleEvent;
        return async () => {};
      },
      async () => {},
    );
    try {
      let received = false;
      listener.on("document-writeback-requested", (owner, writeback) => {
        assert.deepEqual(owner, { id: ownerId, workspaceId, kind: "subject" });
        assert.equal(writeback.destinationKey, "opaque-path");
        assert.deepEqual(writeback.metadata, { capturedDurationMs: 12345 });
        assert.equal("data" in writeback.documentRevision, false);
        assert.equal(writeback.documentRevision.origin, origin);
        received = true;
      });
      listener.start();
      assert.ok(handle);
      assert.equal(
        (
          await handle(
            { id, workspaceId, integrationId, deadline: Date.now() + 5000 },
            new AbortController().signal,
          )
        ).outcome,
        "succeeded",
      );
      assert.ok(received);
    } finally {
      globalThis.fetch = originalFetch;
      await listener.destroy();
    }
  });

test("completes an active delivery claim with its receipt", async () => {
  const calls: unknown[] = [];
  const client = new GraphQLClient("https://sdk.test/graphql", {
    fetch: async (input, init) => {
      const body = await bodyOf(input, init);
      calls.push(body.variables);
      return response({
        completeDocumentDestinationWriteback: {
          result: {
            id: "00000000-0000-4000-8000-000000000013",
            status: "succeeded",
            consumerMetadata: { externalId: "case-42" },
            updatedAt: "2030-01-03T00:00:00.000Z",
          },
        },
      });
    },
  });
  const writeback = new Writeback(client, {
    ...claimedWriteback("00000000-0000-4000-8000-000000000013"),
    destinationKey: "opaque-path",
    claimToken,
    metadata: { capturedDurationMs: 12_345 },
    workspaceIntegrationDestinationId: destinationId,
    deliveryTupleId: tupleId,
    documentRevision: {
      id: revisionId,
      documentId: "00000000-0000-4000-8000-000000000009",
      revisionNumber: 4,
      origin: "generated",
      contentSchemaId: null,
      contentSchemaVersion: null,
      outputDefinitionId: null,
      createdAt: "2030-01-01T00:00:00.000Z",
    },
  });
  await writeback.markSuccess({ externalId: "case-42" });
  assert.equal(writeback.status, "succeeded");
  assert.deepEqual(calls, [
    {
      writebackId: writeback.id,
      claimToken,
      status: "succeeded",
      consumerMetadata: { externalId: "case-42" },
    },
  ]);
});
