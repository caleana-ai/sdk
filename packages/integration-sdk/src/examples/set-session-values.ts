import { CaleanaClient, type SessionValue } from "../index.js";
import { exampleIntegrationManifest, exampleRegistration } from "./manifest.js";

const client = new CaleanaClient({
  apiKey: process.env.CALEANA_API_KEY!,
  apiUrl: process.env.CALEANA_API_URL,
});
const binding = client.integration(process.env.CALEANA_INTEGRATION_ID!);
const values: Record<string, SessionValue> = {
  externalSummary: "Synthetic source context",
  active: false,
  count: 0,
  note: "",
};
await binding.connect(exampleIntegrationManifest, {
  registration: exampleRegistration,
});
await binding.listen({
  events: {
    "session-created": async (session) => {
      await session.setValues(values);
    },
    "data-update-requested": async (session) => {
      await session.setValues({
        ...values,
        lastRefreshedAt: new Date().toISOString(),
      });
    },
    "collection-invoked": async (session, invocation) => {
      await session.setValues({
        lastCollectionInvocation: {
          invocationId: invocation.invocationId,
          collectionId: invocation.collectionId,
          collectionName: invocation.collection?.name ?? "",
        },
      });
    },
  },
  onError: () => console.error("Integration request failed."),
});
process.once("SIGINT", async () => {
  await binding.close();
  process.exit(0);
});
