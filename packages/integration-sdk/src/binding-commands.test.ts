import assert from "node:assert/strict";
import { test } from "node:test";
import { GraphQLClient } from "graphql-request";
import { z } from "zod";
import { IntegrationBinding } from "./integration-binding.js";
import { createIntegrationBindingCommands } from "./binding-commands.js";
import { integrationManifestSchema } from "@caleana-ai/integration-protocol/manifest";

const integrationId = "10000000-0000-4000-8000-000000000001";
const workspaceId = "10000000-0000-4000-8000-000000000002";
const installationId = "10000000-0000-4000-8000-000000000003";
const otherId = "10000000-0000-4000-8000-000000000004";
const manifest = integrationManifestSchema.parse({
  schemaVersion: 1,
  key: "automation",
  version: "1",
  displayName: "Automation",
  capabilities: { automation: { operations: ["documents.generate"] } },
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
  installationRevision: "3",
  revision: "7",
  name: "Site",
  enabled: true,
  manifest,
  registration,
  lastSeenAt: null,
};
const settings = {
  integrationId,
  workspaceId,
  revision: "7",
  importConfigRevision: "4",
  hostConfig: { adapterConfig: {} },
};
const operation = {
  kind: "automation",
  operation: "documents.generate",
} as const;
const receipt = {
  integrationId,
  workspaceId,
  installationId,
  installationRevision: "3",
  revision: "7",
  enabled: true,
  operation,
  verifiedAt: "2030-01-01T00:00:00Z",
};
const packetSchema = z.object({
  operationName: z.string(),
  query: z.string(),
  variables: z.record(z.unknown()),
});
const fixture = (
  reply: (
    operation: string,
    variables: Record<string, unknown>,
  ) => unknown | Promise<unknown>,
) => {
  const calls: {
    operation: string;
    variables: Record<string, unknown>;
    signal: AbortSignal | null | undefined;
  }[] = [];
  const client = new GraphQLClient("https://sdk.invalid/graphql", {
    headers: { authorization: "Bearer api_fixture" },
    fetch: async (_url, init) => {
      const packet = packetSchema.parse(JSON.parse(String(init?.body)));
      assert.equal(
        new Headers(init?.headers).get("authorization"),
        "Bearer api_fixture",
      );
      calls.push({
        operation: packet.operationName,
        variables: packet.variables,
        signal: init?.signal,
      });
      return new Response(
        JSON.stringify({
          data: await reply(packet.operationName, packet.variables),
        }),
        { headers: { "content-type": "application/json" } },
      );
    },
  });
  const binding = new IntegrationBinding(
    integrationId,
    createIntegrationBindingCommands(client),
    client,
    { apiUrl: "https://sdk.invalid/graphql", apiKey: "api_fixture" },
  );
  return { binding, calls };
};

test("generated commands project exact binding, settings and authority fields without a second transport", async () => {
  const f = fixture((name) => {
    switch (name) {
      case "SdkDescribeIntegrationBinding":
        return { binding: descriptor };
      case "SdkConnectIntegrationBinding":
      case "SdkRegisterIntegrationBinding":
        return { command: { binding: descriptor } };
      case "SdkReadIntegrationSettings":
        return { read: { status: "available", settings, revision: null } };
      case "SdkUpdateIntegrationSettings":
        return { command: { settings } };
      case "SdkVerifyIntegrationAuthority":
        return { receipt };
      case "SdkHeartbeatIntegrationBinding":
        return {
          command: {
            binding: { ...descriptor, lastSeenAt: "2030-01-02T00:00:00Z" },
          },
        };
      default:
        throw new Error(`Unexpected operation ${name}`);
    }
  });
  assert.deepEqual(
    await f.binding.connect(manifest, { registration }),
    descriptor,
  );
  assert.deepEqual(
    await f.binding.register(registration, { expectedRevision: "7" }),
    descriptor,
  );
  assert.deepEqual(await f.binding.describe(), descriptor);
  assert.deepEqual(await f.binding.settings.get(), {
    status: "available",
    settings,
  });
  assert.deepEqual(
    await f.binding.settings.set({}, { expectedRevision: "7" }),
    settings,
  );
  assert.deepEqual(await f.binding.authority.verify(operation), receipt);
  assert.equal(
    (await f.binding.heartbeat()).lastSeenAt,
    "2030-01-02T00:00:00Z",
  );
  assert.deepEqual(f.calls[0]?.variables, {
    integrationId,
    expectedRevision: null,
    manifest,
    registration,
  });
  assert.deepEqual(f.calls[1]?.variables, {
    integrationId,
    expectedRevision: "7",
    registration,
  });
  assert.deepEqual(f.calls[4]?.variables, {
    integrationId,
    expectedRevision: "7",
    hostConfig: {},
  });
  assert.deepEqual(f.calls[5]?.variables, { integrationId, operation });
  assert.ok(f.calls.every((call) => call.signal instanceof AbortSignal));
  await f.binding.close();
});

test("settings projection preserves every unavailable status and never repairs malformed available data", async () => {
  let read: unknown;
  const f = fixture(() => ({ read }));
  for (const status of ["disabled", "unregistered", "unavailable"]) {
    read = { status, settings: null, revision: null };
    assert.deepEqual(await f.binding.settings.get(), { status });
  }
  read = { status: "invalid", settings: null, revision: "8" };
  assert.deepEqual(await f.binding.settings.get(), {
    status: "invalid",
    revision: "8",
  });
  for (const malformed of [
    null,
    { status: null },
    { status: "future" },
    { status: "available", settings: null },
    { status: "invalid", revision: null },
  ]) {
    read = malformed;
    await assert.rejects(f.binding.settings.get());
  }
  read = {
    status: "available",
    settings: { ...settings, integrationId: otherId },
  };
  await assert.rejects(f.binding.settings.get(), /binding mismatch/);
  await f.binding.close();
});

test("generated descriptors and authority receipts retain immutable identity checks", async () => {
  let returnedDescriptor: unknown = descriptor;
  let returnedReceipt: unknown = receipt;
  const f = fixture((name) =>
    name === "SdkVerifyIntegrationAuthority"
      ? { receipt: returnedReceipt }
      : { binding: returnedDescriptor },
  );
  await f.binding.describe();
  returnedDescriptor = { ...descriptor, installationId: otherId };
  await assert.rejects(f.binding.describe(), /installation changed/);
  returnedReceipt = { ...receipt, installationId: otherId };
  await assert.rejects(
    f.binding.authority.verify(operation),
    /binding mismatch/,
  );
  returnedReceipt = null;
  await assert.rejects(f.binding.authority.verify(operation));
  returnedDescriptor = null;
  await assert.rejects(f.binding.describe());
  await f.binding.close();
});

test("cancelled generated requests cannot return late data or admit new calls", async () => {
  let release: (value: unknown) => void = () => {};
  const held = new Promise<unknown>((resolve) => {
    release = resolve;
  });
  const f = fixture(() => held);
  const authority = new AbortController();
  const pending = f.binding.describe({ signal: authority.signal });
  authority.abort();
  await assert.rejects(pending);
  assert.equal(f.calls[0]?.signal?.aborted, true);
  release({ binding: descriptor });
  await assert.rejects(f.binding.describe({ signal: authority.signal }));
  assert.equal(f.calls.length, 1);
  await f.binding.close();
});
