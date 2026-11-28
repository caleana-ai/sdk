import type { IntegrationManifest, IntegrationRegistration } from "../index.js";

/** Publish this exact declaration and grant the workspace binding before running either example. */
export const exampleIntegrationManifest: IntegrationManifest = {
  schemaVersion: 1,
  key: "session-source-example",
  version: "1",
  displayName: "Session source example",
  capabilities: {
    sources: {
      events: [
        "session-created",
        "data-update-requested",
        "collection-invoked",
      ],
    },
  },
  adapterConfigSchema: {
    type: "object",
    properties: {},
    additionalProperties: false,
  },
};
export const exampleRegistration: IntegrationRegistration = {
  destinations: [],
  lookupSources: [],
};
