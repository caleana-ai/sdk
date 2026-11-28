import assert from "node:assert/strict";
import { test } from "node:test";
import { CaleanaClient } from "./client.js";
import { z } from "zod";
import { GraphQLClient } from "graphql-request";
import { parse } from "graphql";
import { authorizeWorkflowRun } from "./workflow-authority.js";

const integrationId = "10000000-0000-4000-8000-000000000001";
const otherId = "10000000-0000-4000-8000-000000000002";

test("client factory owns stable per-binding handles and retires closed lifetimes without opening transport", async () => {
  const client = new CaleanaClient({
    apiUrl: "https://sdk.invalid/graphql",
    apiKey: "api_fixture",
  });
  const first = client.integration(integrationId);
  assert.equal(client.integration(integrationId), first);
  const other = client.integration(otherId);
  assert.notEqual(first, other);
  const closing = first.close();
  assert.equal(client.integration(integrationId), first);
  await closing;
  const renewed = client.integration(integrationId);
  assert.notEqual(renewed, first);
  assert.equal(client.integration(otherId), other);
  assert.throws(() => client.integration("not-a-uuid"));
  await Promise.all([other.close(), renewed.close()]);
});

test("workflow authority uses the existing actor/run/environment query and requires an exact true response", async () => {
  const calls: Record<string, unknown>[] = [];
  let authorized: boolean | null = true;
  const graphql = new GraphQLClient("https://sdk.invalid/graphql", {
    headers: { authorization: "Bearer actor.approval.signature" },
    fetch: async (_url, init) => {
      assert.equal(
        new Headers(init?.headers).get("authorization"),
        "Bearer actor.approval.signature",
      );
      const packet = z
        .object({
          operationName: z.literal("SdkAuthorizeWorkflowRun"),
          query: z.string(),
          variables: z.record(z.unknown()),
        })
        .parse(JSON.parse(String(init?.body)));
      assert.deepEqual(
        parse(packet.query, { noLocation: true }),
        parse(
          `query SdkAuthorizeWorkflowRun($runId: UUID!, $environmentId: UUID!) {
          authorized: authorizeWorkflowRun(pId: $runId, pEnvironmentId: $environmentId)
        }`,
          { noLocation: true },
        ),
      );
      calls.push(packet.variables);
      return new Response(JSON.stringify({ data: { authorized } }), {
        headers: { "content-type": "application/json" },
      });
    },
  });
  {
    const input = { runId: integrationId, environmentId: otherId };
    await authorizeWorkflowRun(graphql, input);
    assert.deepEqual(calls[0], input);
    for (const denied of [false, null]) {
      authorized = denied;
      await assert.rejects(
        authorizeWorkflowRun(graphql, input),
        /authorization denied/,
      );
    }
    const signal = AbortSignal.abort();
    await assert.rejects(authorizeWorkflowRun(graphql, input, { signal }));
    assert.equal(calls.length, 3);
    await assert.rejects(
      authorizeWorkflowRun(graphql, { ...input, runId: "invalid" }),
    );
    assert.equal(calls.length, 3);
  }
});
