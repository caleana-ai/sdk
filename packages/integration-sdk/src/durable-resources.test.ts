import assert from "node:assert/strict";
import test from "node:test";
import { DurableResources } from "./durable-resources.js";
import { GraphQLClient } from "graphql-request";
import type {
  SdkDocumentFieldsFragment,
  SdkGetSubjectDefinitionQuery,
} from "./types/generated.js";

test("uses generated durable-resource operation variables", async () => {
  const calls: unknown[] = [];
  const resources = new DurableResources({
    request: async (_document: unknown, variables: unknown) => {
      calls.push(variables);
      return { createSubject: { id: "00000000-0000-4000-8000-000000000001" } };
    },
  } as never);
  await resources.createSubject({
    workspaceId: "00000000-0000-4000-8000-000000000002",
    definitionRevision: "v1",
    values: { name: "Ada" },
  });
  assert.deepEqual(calls, [
    {
      workspaceId: "00000000-0000-4000-8000-000000000002",
      definitionRevision: "v1",
      values: { name: "Ada" },
    },
  ]);
});

test("imports carry the exact source identity and configuration fence unchanged", async () => {
  const variables = {
    integrationId: "00000000-0000-4000-8000-000000000001",
    expectedConfigRevision: "2",
    sourceKey: "source-A",
    externalKey: " Patient-20 ",
    definitionRevision: "v1",
    initialValues: { name: "Demo" },
  };
  const resources = new DurableResources({
    request: async (_query: unknown, actual: unknown) => {
      assert.deepEqual(actual, variables);
      return {
        ensureImportedSubject: {
          subjectId: null,
          created: false,
          errorCode: "INVALID_VALUES",
        },
      };
    },
  } as never);
  assert.equal(
    (await resources.ensureImportedSubject(variables)).ensureImportedSubject
      .errorCode,
    "INVALID_VALUES",
  );
});

test("subject definition reads expose the genuine generated revision and preserve unavailable null", async () => {
  for (const definition of [{ revision: "definition-current" }, null]) {
    const authority = new AbortController();
    const data = { workspaceSubjectDefinition: definition } satisfies SdkGetSubjectDefinitionQuery;
    const resources = new DurableResources(new GraphQLClient("https://sdk.invalid/graphql", {
      fetch: async (_url, init) => {
        assert.equal(init?.signal, authority.signal);
        const request: unknown = JSON.parse(String(init?.body));
        assert.ok(request && typeof request === "object" && "query" in request && typeof request.query === "string");
        assert.match(request.query, /workspaceSubjectDefinition\(workspaceId: \$workspaceId\)\s*\{\s*revision/);
        return new Response(JSON.stringify({ data }), { headers: { "content-type": "application/json" } });
      },
    }));
    assert.deepEqual(await resources.getSubjectDefinition("00000000-0000-4000-8000-000000000001", { signal: authority.signal }), data);
  }
});

test("document reads and configure receipts include real output identity and configuration token", async () => {
  const document = {
    id: "00000000-0000-4000-8000-000000000001",
    workspaceId: "00000000-0000-4000-8000-000000000002",
    ownerResourceId: "00000000-0000-4000-8000-000000000003",
    kind: "generated", title: "Generated document", currentRevisionId: null,
    createdAt: "2026-11-05T00:00:00.000Z", updatedAt: "2026-11-05T00:00:00.000Z",
    generatedDocument: { outputInstanceId: "00000000-0000-4000-8000-000000000004", configurationToken: "a".repeat(64) },
  } satisfies SdkDocumentFieldsFragment;
  const queries: string[] = [];
  const resources = new DurableResources(new GraphQLClient("https://sdk.invalid/graphql", {
    fetch: async (_url, init) => {
      const request: unknown = JSON.parse(String(init?.body));
      assert.ok(request && typeof request === "object" && "query" in request && typeof request.query === "string");
      queries.push(request.query);
      assert.match(request.query, /generatedDocument\s*\{\s*outputInstanceId\s+configurationToken/);
      const data = request.query.includes("SdkConfigureDocument") ? { configureGeneratedDocument: document } : { document };
      return new Response(JSON.stringify({ data }), { headers: { "content-type": "application/json" } });
    },
  }));
  assert.deepEqual((await resources.getDocument({ documentId: document.id })).document?.generatedDocument, document.generatedDocument);
  const configured = await resources.configureDocument({ ownerResourceId: document.ownerResourceId, title: document.title, outputInstanceId: document.generatedDocument.outputInstanceId, outputDefinitionId: document.id, configuredParameterValues: {} });
  assert.deepEqual(configured.configureGeneratedDocument.generatedDocument, document.generatedDocument);
  assert.equal(queries.length, 2);
});

test("subject definition cancellation fences pre-dispatch and a late read", async () => {
  let calls = 0, release!: () => void;
  const held = new Promise<void>(resolve => { release = resolve; });
  const resources = new DurableResources(new GraphQLClient("https://sdk.invalid/graphql", {
    fetch: async () => {
      calls++; await held;
      return new Response(JSON.stringify({ data: { workspaceSubjectDefinition: { revision: "late" } } }), { headers: { "content-type": "application/json" } });
    },
  }));
  const before = new AbortController(); before.abort();
  await assert.rejects(resources.getSubjectDefinition("00000000-0000-4000-8000-000000000001", { signal: before.signal }), { name: "AbortError" });
  assert.equal(calls, 0);
  const after = new AbortController();
  const reading = resources.getSubjectDefinition("00000000-0000-4000-8000-000000000001", { signal: after.signal });
  const rejected = assert.rejects(reading, { name: "AbortError" });
  assert.equal(calls, 1);
  after.abort(); release(); await rejected;
});
