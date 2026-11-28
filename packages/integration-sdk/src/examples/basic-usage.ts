import { CaleanaClient } from "../index.js";
import { exampleIntegrationManifest, exampleRegistration } from "./manifest.js";

const client = new CaleanaClient({
  apiKey: process.env.CALEANA_API_KEY!,
  apiUrl: process.env.CALEANA_API_URL,
});
const binding = client.integration(process.env.CALEANA_INTEGRATION_ID!);
await binding.connect(exampleIntegrationManifest, {
  registration: exampleRegistration,
});
await binding.listen({
  events: {
    "session-created": async (session) => {
      await session.setValues({
        externalSummary: "Synthetic session context",
        reviewed: false,
      });
      console.log("Session context populated.");
    },
    "data-update-requested": async (session) => {
      await session.setValues({
        externalSummary: "Refreshed synthetic context",
        lastRefreshedAt: new Date().toISOString(),
      });
      console.log("Session context refreshed.");
    },
    "collection-invoked": async (session, invocation) => {
      await session.setValues({
        lastCollectionInvocation: {
          invocationId: invocation.invocationId,
          collectionId: invocation.collectionId,
          contextHints: invocation.collection?.contextHints ?? [],
        },
      });
      console.log("Collection context populated.");
    },
  },
  onError: () => console.error("Integration request failed."),
});
process.once("SIGINT", async () => {
  await binding.close();
  process.exit(0);
});
