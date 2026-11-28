import assert from "node:assert/strict";
import { test } from "node:test";
import { GraphQLClient } from "graphql-request";
import { integrationManifestSchema } from "@caleana-ai/integration-protocol/manifest";
import type { IntegrationBindingDescriptor } from "@caleana-ai/integration-protocol/binding";
import {
  IntegrationBinding,
  type IntegrationBindingCommands,
} from "./integration-binding.js";
import type { IntegrationConnectionOptions } from "./integration-connection.js";
import type { DeliveryReceipt } from "./delivery-dispatch.js";

const id = "11111111-1111-4111-8111-111111111111",
  workspaceId = "22222222-2222-4222-8222-222222222222";
const otherId = "33333333-3333-4333-8333-333333333333";
const installationId = "44444444-4444-4444-8444-444444444444";
const manifest = integrationManifestSchema.parse({
  schemaVersion: 1,
  key: "directory",
  version: "1",
  displayName: "Directory automation",
  capabilities: { automation: { operations: ["documents.generate"] } },
  adapterConfigSchema: {
    type: "object",
    properties: {},
    additionalProperties: false,
  },
});
const registration = { destinations: [], lookupSources: [] };
const descriptor = (): IntegrationBindingDescriptor => ({
  integrationId: id,
  workspaceId,
  installationId,
  installationRevision: "3",
  name: "Installation",
  enabled: true,
  manifest,
  registration,
  revision: "2",
  lastSeenAt: null,
});
const available = () => ({
  status: "available",
  settings: {
    integrationId: id,
    workspaceId,
    revision: "2",
    importConfigRevision: "1",
    hostConfig: { adapterConfig: {} },
  },
});
const deferred = <Value>() => {
  let resolve!: (value: Value) => void;
  const promise = new Promise<Value>((done) => {
    resolve = done;
  });
  return { promise, resolve };
};
const fixture = (
  overrides: Partial<IntegrationBindingCommands> = {},
  input = descriptor(),
  graphqlClient = new GraphQLClient("https://sdk.invalid/graphql"),
  lifetime: { stop?: () => Promise<void>; onClose?: () => void } = {},
) => {
  const calls: { name: string; input: unknown; signal: AbortSignal }[] = [];
  const commands: IntegrationBindingCommands = {
    describe: async (input, signal) => {
      calls.push({ name: "describe", input, signal });
      return structuredClone(state.descriptor);
    },
    connect: async (input, signal) => {
      calls.push({ name: "connect", input, signal });
      return structuredClone(state.descriptor);
    },
    register: async (input, signal) => {
      calls.push({ name: "register", input, signal });
      return structuredClone(state.descriptor);
    },
    settings: async (input, signal) => {
      calls.push({ name: "settings", input, signal });
      return available();
    },
    setSettings: async (input, signal) => {
      calls.push({ name: "setSettings", input, signal });
      return available().settings;
    },
    verify: async (input, signal) => {
      calls.push({ name: "verify", input, signal });
      return {
        integrationId: id,
        workspaceId,
        installationId,
        installationRevision: "3",
        revision: "2",
        enabled: true,
        operation: input.operation,
        verifiedAt: "2030-01-01T00:00:00.000Z",
      };
    },
    heartbeat: async (input, signal) => {
      calls.push({ name: "heartbeat", input, signal });
      return { ...state.descriptor, lastSeenAt: "2030-01-01T00:00:00.000Z" };
    },
    ...overrides,
  };
  const state = {
    descriptor: input,
    connections: [] as IntegrationConnectionOptions[],
    stopped: 0,
    invocationLifetime: new AbortController(),
  };
  const binding = new IntegrationBinding(
    id,
    commands,
    graphqlClient,
    { apiUrl: "https://sdk.invalid/graphql", apiKey: "api_fixture" },
    (options) => {
      state.connections.push(options);
      return async () => {
        state.invocationLifetime.abort();
        state.stopped++;
        await lifetime.stop?.();
      };
    },
    lifetime.onClose,
  );
  return { binding, calls, state, commands };
};

test("connect/register preserve explicit CAS and never describe then overwrite", async () => {
  const f = fixture();
  await f.binding.connect(manifest, { registration });
  await f.binding.register(registration, { expectedRevision: "2" });
  assert.deepEqual(
    f.calls.map((call) => call.name),
    ["connect", "register"],
  );
  assert.deepEqual(f.calls[0].input, {
    integrationId: id,
    expectedRevision: null,
    manifest,
    registration,
  });
  assert.deepEqual(f.calls[1].input, {
    integrationId: id,
    expectedRevision: "2",
    registration,
  });
  f.commands.register = async () => {
    throw new Error("stale revision");
  };
  await assert.rejects(
    f.binding.register(registration, { expectedRevision: "1" }),
    /stale/,
  );
  assert.equal(f.calls.filter((call) => call.name === "describe").length, 0);
  await f.binding.close();
});

test("automation uses authenticated authority without opening a transport or minting credentials", async () => {
  const f = fixture();
  await f.binding.connect(manifest, { registration });
  await f.binding.authority.verify({
    kind: "automation",
    operation: "documents.generate",
  });
  const stop = await f.binding.listen({
    onError: (error) => {
      throw error;
    },
  });
  await stop();
  assert.equal(f.state.connections.length, 0);
  assert.equal(f.calls.filter((call) => call.name === "verify").length, 1);
  f.commands.verify = async () => {
    throw new Error("disabled");
  };
  await assert.rejects(
    f.binding.authority.verify({
      kind: "automation",
      operation: "documents.generate",
    }),
    /disabled/,
  );
  await f.binding.close();
});

test("descriptor, settings and authority responses must match the exact binding and operation", async () => {
  const f = fixture();
  await f.binding.describe();
  f.commands.describe = async () => ({
    ...descriptor(),
    integrationId: otherId,
  });
  await assert.rejects(f.binding.describe(), /binding mismatch/);
  f.commands.describe = async () => ({ ...descriptor(), workspaceId: otherId });
  await assert.rejects(f.binding.describe(), /workspace changed/);
  f.commands.settings = async () => ({
    ...available(),
    settings: { ...available().settings, integrationId: otherId },
  });
  await assert.rejects(f.binding.settings.get(), /binding mismatch/);
  f.commands.verify = async () => ({
    integrationId: id,
    workspaceId,
    installationId,
    installationRevision: "3",
    revision: "2",
    enabled: true,
    operation: { kind: "automation", operation: "subjects.import" },
    verifiedAt: "2030-01-01T00:00:00.000Z",
  });
  await assert.rejects(
    f.binding.authority.verify({
      kind: "automation",
      operation: "documents.generate",
    }),
    /binding mismatch/,
  );
  await f.binding.close();
});

test("binding pins installation identity while returning fresh publication and binding revisions", async () => {
  const f = fixture();
  await f.binding.describe();
  f.state.descriptor.installationRevision = "4";
  f.state.descriptor.revision = "9";
  const current = await f.binding.describe();
  assert.equal(current.installationRevision, "4");
  assert.equal(current.revision, "9");
  f.commands.verify = async (packet) => ({
    integrationId: id,
    workspaceId,
    installationId,
    installationRevision: "5",
    revision: "10",
    enabled: true,
    operation: packet.operation,
    verifiedAt: "2030-01-01T00:00:00Z",
  });
  const operation = {
    kind: "automation",
    operation: "documents.generate",
  } as const;
  assert.equal((await f.binding.authority.verify(operation)).revision, "10");
  f.commands.verify = async (packet) => ({
    integrationId: id,
    workspaceId,
    installationId: otherId,
    installationRevision: "5",
    revision: "10",
    enabled: true,
    operation: packet.operation,
    verifiedAt: "2030-01-01T00:00:00Z",
  });
  await assert.rejects(
    f.binding.authority.verify(operation),
    /binding mismatch/,
  );
  f.state.descriptor.installationId = otherId;
  await assert.rejects(f.binding.describe(), /installation changed/);
  await f.binding.close();
});

test("settings-only workspace bootstrap still obtains installation identity before authority verification", async () => {
  const f = fixture();
  await f.binding.settings.get();
  await f.binding.authority.verify({
    kind: "automation",
    operation: "documents.generate",
  });
  assert.deepEqual(
    f.calls.map((call) => call.name),
    ["settings", "describe", "verify"],
  );
  assert.equal(f.state.connections.length, 0);
  await f.binding.close();
});

test("unpublished and withdrawn bindings stay visible but cannot start transport or register implicitly", async () => {
  for (const manifestValue of [manifest, null]) {
    const f = fixture(
      {},
      { ...descriptor(), manifest: manifestValue, registration: null },
    );
    assert.equal((await f.binding.describe()).registration, null);
    await assert.rejects(
      f.binding.listen({ onError: () => {} }),
      /unregistered/,
    );
    assert.equal(f.state.connections.length, 0);
    assert.deepEqual(
      f.calls.map((call) => call.name),
      ["describe", "describe"],
    );
    await f.binding.close();
    assert.equal(
      f.calls.some((call) => call.name === "register"),
      false,
    );
  }
});

test("same installation bindings retain independent workspace settings and liveness", async () => {
  const f = fixture();
  const secondDescriptor = {
    ...descriptor(),
    integrationId: otherId,
    workspaceId: installationId,
    revision: "8",
    lastSeenAt: "2030-01-02T00:00:00Z",
  };
  const second = new IntegrationBinding(
    otherId,
    {
      ...f.commands,
      describe: async () => secondDescriptor,
      settings: async () => ({
        status: "available",
        settings: {
          ...available().settings,
          integrationId: otherId,
          workspaceId: installationId,
          revision: "8",
          hostConfig: { adapterConfig: { site: "second" } },
        },
      }),
    },
    new GraphQLClient("https://sdk.invalid/graphql"),
    { apiUrl: "https://sdk.invalid/graphql", apiKey: "api_fixture" },
  );
  const firstDescription = await f.binding.describe();
  assert.equal(
    (await second.describe()).installationId,
    firstDescription.installationId,
  );
  assert.equal(firstDescription.lastSeenAt, null);
  const secondSettings = await second.settings.get();
  assert.equal(secondSettings.status, "available");
  if (secondSettings.status !== "available")
    throw new Error("Expected second settings");
  assert.deepEqual(secondSettings.settings.hostConfig, {
    adapterConfig: { site: "second" },
  });
  assert.deepEqual(await f.binding.settings.get(), available());
  assert.equal((await second.describe()).revision, "8");
  assert.equal((await f.binding.describe()).revision, "2");
  await Promise.all([f.binding.close(), second.close()]);
});

test("watch is sequential, yields invalidation instead of stale available state, and cancels promptly", async () => {
  let reads = 0;
  const f = fixture({
    settings: async () =>
      ++reads === 1 ? available() : { status: "invalid", revision: "3" },
  });
  const controller = new AbortController();
  const watch = f.binding.settings.watch({
    signal: controller.signal,
    pollIntervalMs: 1000,
  });
  assert.equal((await watch.next()).value?.status, "available");
  assert.equal(reads, 1);
  assert.deepEqual((await watch.next()).value, {
    status: "invalid",
    revision: "3",
  });
  const next = watch.next();
  controller.abort();
  assert.equal((await next).done, true);
  assert.equal(reads, 2);
  await f.binding.close();
});

test("watch cancellation rejects hung work without admitting late results or implicit retries", async () => {
  const pending = deferred<unknown>(),
    started = deferred<void>();
  const f = fixture({
    settings: async () => {
      started.resolve();
      return pending.promise;
    },
  });
  const controller = new AbortController();
  const iterator = f.binding.settings.watch({ signal: controller.signal });
  const next = iterator.next();
  await started.promise;
  controller.abort();
  assert.equal((await next).done, true);
  pending.resolve(available());
  assert.equal((await iterator.next()).done, true);
  f.commands.settings = async () => {
    throw new Error("unavailable");
  };
  const failed = f.binding.settings.watch({
    signal: new AbortController().signal,
  });
  await assert.rejects(failed.next(), /unavailable/);
  assert.equal((await failed.next()).done, true);
  await f.binding.close();
});

test("bounded reads time out even when a request implementation ignores cancellation", async () => {
  const f = fixture({ describe: async () => new Promise(() => {}) });
  const hold = setTimeout(() => {}, 1000);
  try {
    await assert.rejects(
      f.binding.describe({ timeoutMs: 10 }),
      (error) => error instanceof Error && error.name === "TimeoutError",
    );
  } finally {
    clearTimeout(hold);
    await f.binding.close();
  }
});
test("returning a watch cancels an outstanding read without aborting the whole binding", async () => {
  const pending = deferred<unknown>(),
    started = deferred<void>();
  const f = fixture({
    settings: async () => {
      started.resolve();
      return pending.promise;
    },
  });
  const watch = f.binding.settings.watch({
    signal: new AbortController().signal,
  });
  const next = watch.next();
  await started.promise;
  assert.equal((await watch.return!()).done, true);
  assert.equal((await next).done, true);
  pending.resolve(available());
  assert.equal((await f.binding.describe()).integrationId, id);
  await f.binding.close();
});

test("close while listen is preparing cannot create a late connection", async () => {
  const pending = deferred<unknown>(),
    started = deferred<void>();
  const f = fixture({
    describe: async () => {
      started.resolve();
      return pending.promise;
    },
  });
  const listening = f.binding.listen({ onError: () => {} });
  const rejected = assert.rejects(
    listening,
    (error) => error instanceof Error && error.name === "AbortError",
  );
  await started.promise;
  await f.binding.close();
  pending.resolve(descriptor());
  await rejected;
  assert.equal(f.state.connections.length, 0);
  await assert.rejects(f.binding.describe(), /abort/i);
});

test("registered events share one connection and preparation never performs legacy registration", async () => {
  const sourceManifest = {
    ...manifest,
    capabilities: {
      sources: {
        events: ["session-created" as const, "data-update-requested" as const],
      },
    },
  };
  const f = fixture({}, { ...descriptor(), manifest: sourceManifest });
  const errors: Error[] = [],
    handler = async () => {};
  const options = {
    events: { "session-created": handler, "data-update-requested": handler },
    onError: (error: Error) => {
      errors.push(error);
    },
  };
  const stop = await f.binding.listen(options);
  await f.state.connections[0].prepare!(new AbortController().signal);
  assert.equal(f.state.connections.length, 1);
  assert.deepEqual(f.state.connections[0].eventTypes, [
    "session-created",
    "data-update-requested",
  ]);
  assert.equal(f.state.connections[0].handleLookup, undefined);
  await assert.rejects(f.binding.listen(options), /already listening/);
  assert.deepEqual(
    f.calls.map((call) => call.name),
    ["describe", "describe", "settings"],
  );
  await Promise.all([stop(), f.binding.close()]);
  assert.equal(f.state.stopped, 1);
  assert.deepEqual(errors, []);
});
test("close retires its client owner only after transport draining and is idempotent", async () => {
  const draining = deferred<void>();
  let retired = 0;
  const f = fixture(
    {},
    {
      ...descriptor(),
      manifest: {
        ...manifest,
        capabilities: { sources: { events: ["session-created"] } },
      },
    },
    undefined,
    {
      stop: () => draining.promise,
      onClose: () => {
        retired++;
      },
    },
  );
  await f.binding.listen({
    events: { "session-created": () => {} },
    onError: () => {},
  });
  const first = f.binding.close(),
    second = f.binding.close();
  assert.equal(first, second);
  assert.equal(retired, 0);
  assert.equal(f.state.stopped, 1);
  draining.resolve();
  await first;
  assert.equal(retired, 1);
});

test("heartbeat returns server time without granting authority and settings writes require explicit CAS", async () => {
  const f = fixture();
  assert.equal(
    (await f.binding.heartbeat()).lastSeenAt,
    "2030-01-01T00:00:00.000Z",
  );
  await f.binding.settings.set(
    { adapterConfig: { enabled: false, count: 0, label: "" } },
    { expectedRevision: "2" },
  );
  assert.deepEqual(
    f.calls.map((call) => call.name),
    ["heartbeat", "setSettings"],
  );
  assert.deepEqual(f.calls[1].input, {
    integrationId: id,
    expectedRevision: "2",
    hostConfig: { adapterConfig: { enabled: false, count: 0, label: "" } },
  });
  await assert.rejects(f.binding.settings.set({}, { expectedRevision: "0" }));
  await f.binding.close();
});

test("heartbeat and authority preserve actual PostgreSQL offset timestamps and reject timezone-free facts", async () => {
  const timestamp = "2026-11-04T16:41:26.820655+00:00";
  const f = fixture({
    heartbeat: async () => ({ ...descriptor(), lastSeenAt: timestamp }),
    verify: async (packet) => ({
      integrationId: id,
      workspaceId,
      installationId,
      installationRevision: "3",
      revision: "2",
      enabled: true,
      operation: packet.operation,
      verifiedAt: timestamp,
    }),
  });
  assert.equal((await f.binding.heartbeat()).lastSeenAt, timestamp);
  const operation = {
    kind: "automation",
    operation: "documents.generate",
  } as const;
  assert.equal(
    (await f.binding.authority.verify(operation)).verifiedAt,
    timestamp,
  );
  f.commands.heartbeat = async () => ({
    ...descriptor(),
    lastSeenAt: "2026-11-04T16:41:26.820655",
  });
  await assert.rejects(f.binding.heartbeat(), /datetime/);
  f.commands.verify = async (packet) => ({
    integrationId: id,
    workspaceId,
    installationId,
    installationRevision: "3",
    revision: "2",
    enabled: true,
    operation: packet.operation,
    verifiedAt: "2026-11-04T16:41:26.820655",
  });
  await assert.rejects(f.binding.authority.verify(operation), /datetime/);
  await f.binding.close();
});

test("delivery claims require the complete active receipt and retain disabled reconciliation fences", async () => {
  const writebackId = "44444444-4444-4444-8444-444444444444",
    claimToken = "55555555-5555-4555-8555-555555555555";
  const destinationId = "66666666-6666-4666-8666-666666666666",
    tupleId = "77777777-7777-4777-8777-777777777777";
  const revisionId = "88888888-8888-4888-8888-888888888888";
  const receipt: DeliveryReceipt = {
    type: "writeback-requested",
    resourceId: writebackId,
    claimToken,
    destinationId,
    deliveryTupleId: tupleId,
    destinationKey: "letter",
  };
  const requests: { query: string; variables: Record<string, unknown> }[] = [];
  const client = new GraphQLClient("https://sdk.invalid/graphql", {
    fetch: async (url, init) => {
      const request = (await new Request(url, init).json()) as {
        query: string;
        variables: Record<string, unknown>;
      };
      requests.push(request);
      assert.equal(request.variables.claimToken, claimToken);
      if (request.query.includes("FetchClaimedDocumentWriteback"))
        return Response.json({
          data: {
            documentDeliveryDispatch: {
              id: writebackId,
              documentRevisionId: revisionId,
              workspaceIntegrationId: id,
              workspaceIntegrationDestinationId: destinationId,
              deliveryTupleId: tupleId,
              userId: null,
              status: "indeterminate",
              consumerMetadata: {},
              capturedDurationMs: null,
              createdAt: "2030-01-01T00:00:00Z",
              updatedAt: "2030-01-01T00:00:00Z",
              workspaceIntegration: {
                id,
                workspaceId,
                name: "Disabled installation",
                enabled: false,
                hostConfig: {},
              },
              documentRevision: {
                id: revisionId,
                documentId: otherId,
                revisionNumber: 1,
                origin: "generated",
                contentSchemaId: "note",
                contentSchemaVersion: "1",
                createdAt: "2030-01-01T00:00:00Z",
                document: {
                  ownerResource: { id: otherId, workspaceId, kind: "subject" },
                  generatedDocument: null,
                },
              },
            },
          },
        });
      if (request.query.includes("BeginDocumentDeliverySubmission"))
        return Response.json({
          data: { beginDocumentDeliverySubmission: false },
        });
      if (request.query.includes("CompleteDocumentDestinationWriteback"))
        return Response.json({
          data: {
            completeDocumentDestinationWriteback: {
              result: {
                id: writebackId,
                status: request.variables.status,
                consumerMetadata: request.variables.consumerMetadata,
                updatedAt: "2030-01-02T00:00:00Z",
              },
            },
          },
        });
      throw new Error("Unexpected delivery operation");
    },
  });
  const f = fixture({}, descriptor(), client);
  await assert.rejects(
    f.binding.deliveries.claim({ resourceId: writebackId } as DeliveryReceipt),
  );
  assert.equal(requests.length, 0);
  const claim = await f.binding.deliveries.claim(receipt);
  assert.equal(claim.integration.enabled, false);
  await assert.rejects(
    f.binding.deliveries.beginSubmission(claim, { destination: "pinned" }),
    /not authorised/,
  );
  await f.binding.deliveries.complete(claim, "indeterminate", {
    code: "awaiting-confirmation",
  });
  assert.equal(claim.status, "indeterminate");
  assert.deepEqual(requests[0].variables, { id: writebackId, claimToken });
  assert.equal(requests.length, 3);
  assert.equal(
    f.calls.length,
    0,
    "delivery reconciliation must not be gated by cached operational admission",
  );
  const foreign = fixture({}, descriptor(), client);
  await assert.rejects(
    foreign.binding.deliveries.claim({ ...receipt, destinationId: otherId }),
    /Invalid delivery dispatch/,
  );
  await f.binding.close();
  await foreign.binding.close();
});

for (const kind of ["session-created", "collection-invoked"] as const)
  test(`close fences a late ${kind} GraphQL read before provider callbacks`, async () => {
    const session = {
      id: otherId,
      workspaceId,
      sessionTitle: null,
      context: null,
      values: {},
      dataUpdateRequestedAt: null,
      createdAt: "2030-01-01T00:00:00Z",
      updatedAt: "2030-01-01T00:00:00Z",
      sessionSubjects: { nodes: [] },
    };
    const collection = {
      id: otherId,
      name: "Collection",
      description: null,
      contextHints: [],
    };
    const pending = deferred<Response>(),
      started = deferred<void>();
    let hold = false,
      callbacks = 0;
    const client = new GraphQLClient("https://sdk.invalid/graphql", {
      fetch: async (url, init) => {
        const request = (await new Request(url, init).json()) as {
          query: string;
        };
        const isCollection = request.query.includes("FetchCollectionById");
        if (
          hold &&
          (kind === "collection-invoked" ? isCollection : !isCollection)
        ) {
          assert.ok(
            init?.signal,
            "hydration reads must receive the invocation cancellation signal",
          );
          started.resolve();
          return pending.promise;
        }
        return Response.json({
          data: isCollection
            ? { workspaceCollection: collection }
            : { workspaceSession: session },
        });
      },
    });
    const f = fixture(
      {},
      {
        ...descriptor(),
        manifest: {
          ...manifest,
          capabilities: { sources: { events: [kind] } },
        },
      },
      client,
    );
    const original = globalThis.fetch;
    globalThis.fetch = async () =>
      Response.json({
        type: kind,
        resourceId: otherId,
        ...(kind === "collection-invoked"
          ? {
              sessionId: otherId,
              collectionId: otherId,
              createdAt: "2030-01-01T00:00:00Z",
            }
          : {}),
      });
    try {
      await f.binding.listen({
        events: {
          [kind]: async () => {
            callbacks++;
          },
        },
        onError: () => {},
      });
      const handle = f.state.connections[0].handleEvent!;
      const invocation = {
        id: otherId,
        workspaceId,
        integrationId: id,
        deadline: Date.now() + 10_000,
      };
      await handle(invocation, f.state.invocationLifetime.signal);
      assert.equal(callbacks, 1);
      hold = true;
      const late = handle(invocation, f.state.invocationLifetime.signal);
      const rejected = assert.rejects(
        late,
        (error) => error instanceof Error && error.name === "AbortError",
      );
      await started.promise;
      await f.binding.close();
      pending.resolve(
        Response.json({
          data:
            kind === "collection-invoked"
              ? { workspaceCollection: collection }
              : { workspaceSession: session },
        }),
      );
      await rejected;
      assert.equal(callbacks, 1);
    } finally {
      globalThis.fetch = original;
      await f.binding.close();
    }
  });
