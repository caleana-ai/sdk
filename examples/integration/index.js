import { readFile } from "node:fs/promises"
import { CaleanaClient } from "@caleana-ai/integration-sdk"
import { integrationManifestSchema } from "@caleana-ai/integration-protocol/manifest"
import { integrationEvents } from "./register-handlers.js"

/** @param {string} name */
const requireEnv = (name) => {
  const value = process.env[name]
  if (!value) throw new Error(`${name} is required`)
  return value
}

const manifest = integrationManifestSchema.parse(
  JSON.parse(await readFile(new URL("./manifest.json", import.meta.url), "utf8")),
)
const client = new CaleanaClient({
  apiKey: requireEnv("CALEANA_API_KEY"),
  apiUrl: process.env.CALEANA_API_URL,
})
const binding = client.integration(requireEnv("CALEANA_INTEGRATION_ID"))
const shutdown = new AbortController()
for (const signal of ["SIGINT", "SIGTERM"]) {
  process.once(signal, () => shutdown.abort())
}
shutdown.signal.addEventListener("abort", () => {
  void binding.close().catch(() => {
    console.error("Integration shutdown failed.")
    process.exitCode = 1
  })
}, { once: true })

try {
  await binding.connect(manifest, {
    registration: { destinations: [], lookupSources: [] },
    // A reset registration requires the operator's current revision.
    expectedRevision: process.env.CALEANA_BINDING_REVISION ?? null,
    signal: shutdown.signal,
  })
  await binding.heartbeat({ signal: shutdown.signal })
  await binding.listen({
    events: integrationEvents,
    signal: shutdown.signal,
    onError: () => console.error("Integration request failed."),
  })
  console.log("Integration listener started.")
} catch (error) {
  await binding.close()
  if (!shutdown.signal.aborted) throw error
}
