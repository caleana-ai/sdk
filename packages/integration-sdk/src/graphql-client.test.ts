import assert from "node:assert/strict";
import { test } from "node:test";
import { propagation } from "@opentelemetry/api";
import { createGraphQLClient } from "./graphql-client.js";

test("SDK GraphQL edge injects the current shared telemetry context on every request while preserving credentials and headers", async () => {
  let current = "00-11111111111111111111111111111111-1111111111111111-01";
  assert.equal(
    propagation.setGlobalPropagator({
      inject(_context, carrier, setter) {
        setter.set(carrier, "traceparent", current);
      },
      extract(context) {
        return context;
      },
      fields: () => ["traceparent"],
    }),
    true,
  );
  const headers: Headers[] = [];
  try {
    const client = createGraphQLClient({
      apiUrl: "https://sdk.invalid/graphql",
      apiKey: "api_fixture",
    });
    client.requestConfig.fetch = async (_url, init) => {
      headers.push(new Headers(init?.headers));
      return new Response(JSON.stringify({ data: { __typename: "Query" } }), {
        headers: { "content-type": "application/json" },
      });
    };
    const request = () =>
      client.request<{ __typename: string }>({
        document: "query SdkTraceProbe { __typename }",
        variables: {},
        requestHeaders: { "x-extra": "preserved" },
      });
    await request();
    current = "00-22222222222222222222222222222222-2222222222222222-01";
    await request();
    assert.deepEqual(
      headers.map((value) => value.get("traceparent")),
      [
        "00-11111111111111111111111111111111-1111111111111111-01",
        "00-22222222222222222222222222222222-2222222222222222-01",
      ],
    );
    for (const value of headers) {
      assert.equal(value.get("authorization"), "Bearer api_fixture");
      assert.equal(value.get("x-extra"), "preserved");
    }
  } finally {
    propagation.disable();
  }
});
