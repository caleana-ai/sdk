import assert from "node:assert/strict";
import test from "node:test";
import { createServer } from "node:http";
import { CaleanaClient } from "./client.js";
import { createGraphQLClient } from "./graphql-client.js";
import { integrationPost } from "./integration-connection.js";
import { clientCredentialsSchema, resolveCredential } from "./credentials.js";
import { integrationManifestSchema } from "@caleana-ai/integration-protocol/manifest";
import { z } from "zod";

test("credentials reject missing, mixed, malformed and header-injection input", () => {
  for (const input of [
    {},
    { apiKey: "api_test", accessToken: "header.payload.signature" },
    { apiKey: "invalid" },
    { apiKey: "api_test\nsecret" },
    { accessToken: "opaque-cookie-token" },
    { accessToken: "a.b.c\r\n" },
  ]) {
    assert.equal(clientCredentialsSchema.safeParse(input).success, false);
  }
  assert.equal(resolveCredential({ apiKey: "api_test" }), "api_test");
  assert.equal(
    resolveCredential({ accessToken: "header.payload.signature" }),
    "header.payload.signature",
  );
});

test("API keys and service tokens use the same GraphQL, document and transport request seams", async () => {
  const id = "00000000-0000-4000-8000-000000000001";
  const calls: { path: string; authorization: string | undefined }[] = [];
  const server = createServer((request, response) => {
    calls.push({
      path: request.url!,
      authorization: request.headers.authorization,
    });
    request.resume();
    response.setHeader("content-type", "application/json");
    response.end(
      JSON.stringify(
        request.url === "/graphql"
          ? { data: { __typename: "Query" } }
          : request.url === `/documents/${id}/generate`
            ? {
                requestId: id,
                documentId: id,
                revisionId: id,
                revisionNumber: 1,
              }
            : { ok: true },
      ),
    );
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const address = server.address();
  assert.ok(address && typeof address === "object");
  const apiUrl = `http://127.0.0.1:${address.port}/graphql`;
  try {
    for (const credentials of [
      { apiKey: "api_test" },
      { accessToken: "header.payload.signature" },
    ]) {
      const client = new CaleanaClient({ ...credentials, apiUrl });
      await createGraphQLClient({ ...credentials, apiUrl }).request(
        "{ __typename }",
      );
      await client.documents.generate(id, {
        requestId: id,
        ownerResourceId: id,
        outputInstanceId: id,
        expectedCurrentRevisionId: null,
        expectedConfigurationToken: "a".repeat(64),
        transcriptFreshness: [],
        sources: [],
        invocationContext: {
          temporal: {
            capturedAt: "2026-10-18T00:00:00.000Z",
            localDate: "2026-10-18",
            timeZone: "Australia/Melbourne",
            locale: "en-AU",
          },
        },
      });
      await integrationPost(
        { ...credentials, apiUrl },
        "integration-transport/credentials",
        {},
        new AbortController().signal,
      );
      assert.deepEqual(
        calls.splice(0).map((call) => [call.path, call.authorization]),
        [
          "/graphql",
          `/documents/${id}/generate`,
          "/integration-transport/credentials",
        ].map((path) => [path, `Bearer ${resolveCredential(credentials)}`]),
      );
    }
  } finally {
    await new Promise<void>((resolve, reject) =>
      server.close((error) => (error ? reject(error) : resolve())),
    );
  }
});

test("authenticated SDK transports reject redirects without contacting the redirected target", async () => {
  let redirectedRequests = 0;
  const server = createServer((request, response) => {
    request.resume();
    if (request.url === "/captured") redirectedRequests++;
    response.writeHead(307, { location: "/captured" });
    response.end();
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const address = server.address();
  assert.ok(address && typeof address === "object");
  const apiUrl = `http://127.0.0.1:${address.port}/graphql`;
  const credentials = { accessToken: "header.payload.signature" };
  const id = "00000000-0000-4000-8000-000000000001";
  try {
    await assert.rejects(() =>
      createGraphQLClient({ ...credentials, apiUrl }).request("{ __typename }"),
    );
    await assert.rejects(() =>
      integrationPost(
        { ...credentials, apiUrl },
        "integration-transport/credentials",
        {},
        new AbortController().signal,
      ),
    );
    await assert.rejects(() =>
      new CaleanaClient({ ...credentials, apiUrl }).documents.generate(id, {
        requestId: id,
        ownerResourceId: id,
        outputInstanceId: id,
        expectedCurrentRevisionId: null,
        expectedConfigurationToken: "a".repeat(64),
        transcriptFreshness: [],
        sources: [],
        invocationContext: {
          temporal: {
            capturedAt: "2026-10-18T00:00:00.000Z",
            localDate: "2026-10-18",
            timeZone: "Australia/Melbourne",
            locale: "en-AU",
          },
        },
      }),
    );
    assert.equal(redirectedRequests, 0);
  } finally {
    await new Promise<void>((resolve, reject) =>
      server.close((error) => (error ? reject(error) : resolve())),
    );
  }
});

test("the actual binding factory carries both credential forms through atomic registration and its one transport edge", async () => {
  const integrationId = "10000000-0000-4000-8000-000000000001";
  const workspaceId = "10000000-0000-4000-8000-000000000002";
  const installationId = "10000000-0000-4000-8000-000000000003";
  const manifest = integrationManifestSchema.parse({
    schemaVersion: 1,
    key: "source-fixture",
    version: "1",
    displayName: "Source fixture",
    capabilities: { sources: { events: ["session-created"] } },
    adapterConfigSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
  });
  const registration = { destinations: [], lookupSources: [] };
  const descriptor = {
    integrationId,
    workspaceId,
    installationId,
    installationRevision: "1",
    revision: "2",
    name: "Site",
    enabled: true,
    manifest,
    registration,
    lastSeenAt: null,
  };
  const calls: {
    path: string;
    authorization: string | undefined;
    operation?: string;
  }[] = [];
  const server = createServer(async (request, response) => {
    const chunks: Buffer[] = [];
    for await (const chunk of request) chunks.push(Buffer.from(chunk));
    const body = JSON.parse(Buffer.concat(chunks).toString("utf8"));
    response.setHeader("content-type", "application/json");
    if (request.url === "/graphql") {
      const packet = z
        .object({ operationName: z.string(), variables: z.record(z.unknown()) })
        .parse(body);
      calls.push({
        path: "/graphql",
        authorization: request.headers.authorization,
        operation: packet.operationName,
      });
      assert.equal(packet.variables.integrationId, integrationId);
      switch (packet.operationName) {
        case "SdkConnectIntegrationBinding":
          assert.equal(packet.variables.expectedRevision, null);
          assert.deepEqual(packet.variables.manifest, manifest);
          assert.deepEqual(packet.variables.registration, registration);
          response.end(
            JSON.stringify({ data: { command: { binding: descriptor } } }),
          );
          return;
        case "SdkDescribeIntegrationBinding":
          response.end(JSON.stringify({ data: { binding: descriptor } }));
          return;
        case "SdkReadIntegrationSettings":
          response.end(
            JSON.stringify({
              data: {
                read: {
                  status: "available",
                  revision: null,
                  settings: {
                    integrationId,
                    workspaceId,
                    revision: "2",
                    importConfigRevision: "1",
                    hostConfig: {},
                  },
                },
              },
            }),
          );
          return;
        default:
          assert.fail("Unexpected GraphQL operation");
      }
    }
    assert.equal(request.url, "/integration-transport/credentials");
    const packet = z
      .object({
        integrationId: z.literal(integrationId),
        publicKey: z.string().min(1),
        eventTypes: z.array(z.literal("session-created")),
        lookups: z.literal(false),
      })
      .parse(body);
    assert.deepEqual(packet.eventTypes, ["session-created"]);
    calls.push({
      path: request.url,
      authorization: request.headers.authorization,
    });
    response.statusCode = 403;
    response.end(
      JSON.stringify({ error: "Fixture does not issue NATS credentials" }),
    );
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const address = server.address();
  assert.ok(address && typeof address === "object");
  const apiUrl = `http://127.0.0.1:${address.port}/graphql`;
  try {
    for (const credentials of [
      { apiKey: "api_fixture" },
      { accessToken: "header.payload.signature" },
    ]) {
      const client = new CaleanaClient({ ...credentials, apiUrl });
      const binding = client.integration(integrationId);
      assert.equal(client.integration(integrationId), binding);
      await binding.connect(manifest, { registration });
      let failed: (error: Error) => void = () => {};
      const denied = new Promise<Error>((resolve) => {
        failed = resolve;
      });
      await binding.listen({
        events: {
          "session-created": () => {
            assert.fail("No provider work was admitted");
          },
        },
        onError: failed,
      });
      assert.ok((await denied) instanceof Error);
      await binding.close();
      const accepted = calls.splice(0);
      assert.deepEqual(
        accepted.map((call) => call.operation ?? call.path),
        [
          "SdkConnectIntegrationBinding",
          "SdkDescribeIntegrationBinding",
          "SdkDescribeIntegrationBinding",
          "SdkReadIntegrationSettings",
          "/integration-transport/credentials",
        ],
      );
      assert.ok(
        accepted.every(
          (call) =>
            call.authorization === `Bearer ${resolveCredential(credentials)}`,
        ),
      );
      assert.ok(
        accepted.every(
          (call) => call.path !== "/integration-transport/register",
        ),
      );
    }
  } finally {
    await new Promise<void>((resolve, reject) =>
      server.close((error) => (error ? reject(error) : resolve())),
    );
  }
});
