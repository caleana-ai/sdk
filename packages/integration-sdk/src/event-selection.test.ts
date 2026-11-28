import assert from "node:assert/strict";
import { test } from "node:test";
import { GraphQLClient } from "graphql-request";
import { EventListener } from "./event-listener.js";
import type { IntegrationConnectionOptions } from "./integration-connection.js";
const integrationId = "00000000-0000-4000-8000-000000000001";
test("one binding connection registers only selected events and drains on stop", async () => {
  const selected: Array<"session-created"> = ["session-created"];
  let observed: IntegrationConnectionOptions | undefined;
  let stops = 0;
  const listener = new EventListener(
    new GraphQLClient("https://unit.test/graphql"),
    { apiUrl: "https://unit.test/graphql", apiKey: "api_test" },
    { integrationId, eventTypes: selected },
    (options) => {
      observed = options;
      return async () => {
        stops++;
      };
    },
    async () => {},
  );
  selected.length = 0;
  listener.start();
  listener.start();
  assert.deepEqual(observed?.eventTypes, ["session-created"]);
  assert.equal(observed?.integrationId, integrationId);
  await listener.destroy();
  assert.equal(stops, 1);
});
test("invalid event registration fails before connection", () => {
  assert.throws(
    () =>
      new EventListener(
        new GraphQLClient("https://unit.test/graphql"),
        { apiUrl: "https://unit.test/graphql", apiKey: "api_test" },
        JSON.parse('{"eventTypes":["wrong"]}'),
        () => async () => {},
        async () => {},
      ),
    /Unknown/,
  );
});
