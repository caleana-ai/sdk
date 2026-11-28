import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import {
  createLookupHandler,
  type LookupSourceDeclaration,
} from "./lookup-worker.js";

const declaration: LookupSourceDeclaration = {
  key: "offices",
  version: "1",
  protocolVersion: 1,
  label: "Offices",
  valueSchema: { type: "string" },
  search: { emptyQuery: false, minQueryLength: 2, pagination: false },
  resolve: false,
};
const integrationId = randomUUID();
const claim = () => ({
  id: randomUUID(),
  claimToken: randomUUID(),
  expiresAt: new Date(Date.now() + 5000).toISOString(),
  intent: {
    operation: "search",
    source: {
      workspaceIntegrationId: integrationId,
      sourceKey: "offices",
      version: "1",
    },
    query: "north",
    pageSize: 20,
  },
});

test("push lookup resolves a scalar using an exact authorized claim", async () => {
  const request = claim();
  const replies: unknown[] = [];
  const handle = createLookupHandler({
    apiUrl: "https://example.invalid/graphql",
    apiKey: "api_test",
    integrationId,
    sources: [
      {
        declaration,
        handle: async () => ({
          status: "search",
          options: [{ id: "north", label: "North", value: "North office" }],
        }),
      },
    ],
    onError: (error) => {
      throw error;
    },
    fetcher: async (url, init) => {
      if (String(url).endsWith("/claim")) {
        assert.deepEqual(JSON.parse(String(init?.body)), {
          id: request.id,
          integrationId,
        });
        return Response.json({ request });
      }
      replies.push(JSON.parse(String(init?.body)));
      return Response.json({ ok: true });
    },
  });
  assert.equal(
    (
      await handle(
        {
          id: request.id,
          integrationId,
          workspaceId: randomUUID(),
          deadline: Date.now() + 5000,
        },
        new AbortController().signal,
      )
    ).outcome,
    "succeeded",
  );
  assert.deepEqual(replies, [
    {
      id: request.id,
      claimToken: request.claimToken,
      reply: {
        status: "search",
        options: [{ id: "north", label: "North", value: "North office" }],
      },
    },
  ]);
});
test("cancellation joins a cooperative lookup provider", async () => {
  const request = claim();
  const handle = createLookupHandler({
    apiUrl: "https://example.invalid/graphql",
    apiKey: "api_test",
    integrationId,
    sources: [
      {
        declaration,
        handle: async (_intent, signal) =>
          new Promise((_resolve, reject) => {
            signal.addEventListener("abort", () => reject(signal.reason), {
              once: true,
            });
          }),
      },
    ],
    onError: () => {},
    fetcher: async () => Response.json({ request }),
  });
  const controller = new AbortController();
  const running = handle(
    {
      id: request.id,
      integrationId,
      workspaceId: randomUUID(),
      deadline: Date.now() + 5000,
    },
    controller.signal,
  );
  setTimeout(() => controller.abort(), 10);
  await assert.rejects(running);
});
