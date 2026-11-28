# Caleana Integration SDK

An authenticated SDK for workspace integrations. A team owns installations and
publishes immutable software manifests; each workspace independently binds,
configures and enables the installation. The same installation can serve several
workspaces in its team. Credentials and provider execution remain adapter-owned.

This repository prepares public SDK 0.3.0 and protocol 1.0.0 archives. Archive and
isolated-consumer verification do not establish npm publication. Publish the
protocol before the SDK and then the CLI through the prepared Changesets release.

## Installation and operator setup

Use Node.js 22.15 or later. Install `@caleana-ai/integration-sdk` and
`@caleana-ai/integration-protocol`. In team settings, create an installation and
publish its exact manifest. In workspace settings, create a binding, configure
its schema fields and enable it. Grant the credential's principal explicit
consumer permission for that binding; administration alone does not grant it.

All public IDs are database UUIDs. Supply exactly one credential, `apiKey` or
`accessToken`, and pin a trusted `apiUrl` before supplying it. The default API
endpoint is `https://api.caleana.ai/graphql`. Token acquisition and renewal remain
caller-owned; an interactive service JWT does not become a permanent worker key.

## Source-only example

```typescript
import { CaleanaClient } from "@caleana-ai/integration-sdk"
import { integrationManifestSchema } from "@caleana-ai/integration-protocol/manifest"

const manifest = integrationManifestSchema.parse({
  schemaVersion: 1,
  key: "session-source-example",
  version: "1",
  displayName: "Session source example",
  capabilities: { sources: { events: ["session-created"] } },
  adapterConfigSchema: { type: "object", properties: {}, additionalProperties: false },
})
const client = new CaleanaClient({ apiKey: process.env.CALEANA_API_KEY! })
const binding = client.integration(process.env.CALEANA_INTEGRATION_ID!)
await binding.connect(manifest, {
  registration: { destinations: [], lookupSources: [] },
})
await binding.listen({
  events: {
    "session-created": async (session) => {
      await session.setValues({ externalSummary: "Synthetic session context" })
    },
  },
  onError: () => console.error("Integration request failed."),
})
process.once("SIGTERM", async () => { await binding.close() })
```

Publish that exact declaration before running it. `connect` asserts the current
publication and pins one complete local registration. It does not publish,
enable, grant access or overwrite settings. Use the CLI starter for a complete
SIGINT/SIGTERM startup and shutdown example.

## Binding API

`client.integration(bindingId)` returns a client-local binding object. Closing it
drains accepted handlers and retires that object; obtain a new object for a new
lifetime. Every actual command rechecks server authority. A cached descriptor or
an earlier verification receipt grants no future operation.

| Operation | Contract |
| --- | --- |
| `describe(options?)` | Current installation, publication, workspace binding, desired registration, enabled intent, revision and last-seen facts. |
| `connect(manifest, { registration, expectedRevision?, signal?, timeoutMs? })` | Exact current publication plus full registration; null CAS permits only an undecided first connection. |
| `register(registration, { expectedRevision?, ...options })` | Replace the complete desired registration using the same explicit CAS rules. |
| `settings.get(options?)` | Discriminated `available`, `unregistered`, `disabled`, `invalid` or `unavailable` read. Only `available` carries validated settings. |
| `settings.watch({ signal, pollIntervalMs?, ...options })` | Cancellable bounded current-settings observations; this is not event transport. |
| `settings.set(hostConfig, { expectedRevision, ...options })` | Complete settings replacement with captured CAS; no silent merge or retry. |
| `authority.verify(operation, options?)` | Fresh operation-specific binding authority; it mints no NATS credentials. |
| `heartbeat(options?)` | Server-observed last-seen timestamp; it is neither health nor authority. |
| `listen({ events?, sources?, onError, ...options })` | One outbound binding connection for exactly the declared/registered handlers; returns an async stop function. |
| `deliveries.onRequested(handler)` | Register the real adapter delivery/reconciliation handler before listening; returns an unregister function. |
| `deliveries.claim(receipt, options?)` | Claim a dispatch for this exact binding. |
| `deliveries.beginSubmission(claim, state, options?)` | Persist protected original target before any external mutation. |
| `deliveries.complete(claim, status, metadata?, options?)` | Fenced success, failed or indeterminate report; provider verification remains adapter-owned. |
| `close()` | Abort pending requests, stop transport and join accepted handlers. |

Binding request options accept an abort signal and a bounded timeout. Revisions
are positive bigint strings, not software versions. After explicit registration
withdrawal, null CAS cannot reconnect; inspect current state and consciously
supply its revision. Routine disconnect does not withdraw a registration.

Software manifests declare capabilities and a finite scalar settings schema.
Unsupported schema keywords, nesting and unsafe patterns fail admission. The
host preserves absent, false, zero and empty values; defaults require explicit
operator application. Settings changes or a new required field can retain the
operator's stored configuration and enabled intent while denying new work until
repair. A stale save retains the draft and requires explicit reload/review.

## Resource APIs

`client.workspaces.find(id)` provides workspace operations. `client.durableResources`
provides typed subject, document and task operations, including the real deployment
subject-definition revision. `client.documents` provides generation/export flows;
forward configuration tokens, recording-prefix proofs and cancellation. Bound
generation also supplies its current binding revision. Workflow-run/environment
approval and resource authority remain separate from binding authority.

### `Session`

Represents a workspace session with methods to interact with it.

#### Properties

- `id` (string): Session UUID
- `workspaceId` (string): Associated workspace ID
- `title` (string | null): Persisted user-facing session title when one exists
- `createdAt` (string): ISO 8601 timestamp of creation
- `updatedAt` (string): ISO 8601 timestamp of last update
- `context` (string | null): App-owned plain text session context, exposed read-only to integrations
- `values` (Record<string, SessionValue> | null): Structured key-value pairs
- `envVars` (Record<string, string>): Environment variables for the session

#### Types

```typescript
type SessionValue =
  | string
  | number
  | boolean
  | SessionValue[]
  | { [key: string]: SessionValue }
  | null
```

#### Methods

##### `setValues(incoming: Record<string, SessionValue>): Promise<void>`

Sets structured key-value pairs on the session. Values are displayed in the structured Context view. Merges with existing values; set a key to `null` to remove it. Values can be strings, numbers, booleans, arrays, or nested objects.

**Parameters:**

- `incoming`: Key-value pairs to merge into the session's values

**Example:**

```typescript
await session.setValues({
  firstName: "Jane",
  lastName: "Smith",
  allergies: ["Penicillin", "Sulfa drugs"],
  vitals: { bp: "128/82", hr: 76 },
  externalSummary:
    "Patient presents for follow-up. History of hypertension and type 2 diabetes.",
})

// Remove a value
await session.setValues({ provider: null })
```

Integrations no longer write plain-text session context directly. If an integration needs to provide a free-form summary, send it as a structured property such as `externalSummary` or `unstructured`.

##### `requestDataUpdate(): Promise<void>`

The server timestamps the refresh request. `clearDataUpdateRequest()` acknowledges only the timestamp observed by this session instance, so it cannot clear a later request.

Requests a generic data refresh for the session.

**Example:**

```typescript
await session.requestDataUpdate()
```

---

### `Workspace`

Represents a workspace resource that can create sessions.

#### Properties

- `id` (string): Workspace UUID

#### Methods

##### `createSession(options?: { subjectIds?: string[], values?: Record<string, SessionValue> }): Promise<Session>`

Creates a session atomically within the workspace. `values` are generic raw
integration values. The SDK does not set deployment definitions, input
overrides, manifest revisions, session titles, or title provenance.

**Example:**

```typescript
const workspace = await client.workspaces.find("4b314455-5425-4bb6-be9f-e503403ac130")

const session = await workspace.createSession({
  subjectIds: ["a4574f8a-3be9-405f-9c45-fc27677bbec1"],
  values: { externalReference: "case-42" },
})

await session.requestDataUpdate()
```

---

### `Writeback`

Represents a targeted write-back request for an immutable document revision.

#### Properties

- `id` (string): Write-back UUID
- `workspaceIntegrationId` (string): Target integration UUID
- `documentRevisionId` (string): Target immutable document revision UUID
- `consumerMetadata` (Record<string, unknown>): Consumer-owned JSON metadata
- `status` (`'pending' | 'processing' | 'success' | 'failed' | 'indeterminate'`): Fenced server-owned lifecycle state
- `createdAt` (string): ISO 8601 timestamp of creation
- `updatedAt` (string): ISO 8601 timestamp of last metadata update
- `integration` (WorkspaceIntegration): Target integration metadata
- `documentRevision`: Identity/provenance only (no `data` or `generatedParameterValues`). Load the exact reviewed artifact through `loadDeliveryClaim()`.
- `metadata.capturedDurationMs`: Accepted session audio duration pinned at confirmation, or null for non-session owners.

#### Methods

`loadDeliveryClaim()` reads exact artifact bytes, renderer tuple, pinned subject
UUID/revisions, and protected original submission state. `beginSubmission(state)`
atomically persists that encrypted target and consumes the submission fence;
call it before the external operation, and never submit if it fails.

`markSuccess(metadata?)`, `markFailed(metadata?)`, and
`markIndeterminate(metadata?)` require the active claim. Success requires verified
delivery; failed means confirmed no delivery; uncertain transport outcomes stay
indeterminate. Metadata must contain safe outcome codes, not clinical target data.

The listener claims only explicitly configured integration IDs with direct
consumer grants. Two-minute leases recover interrupted batches, and per-item
fetch failures do not starve later claims. Reclaimed submitted work is emitted as
indeterminate and must **only reconcile**, never replay the external mutation.
Its narrow evidence envelope works after owner expiry without granting access
to expired source content. Unresolved delivery evidence prevents deletion.

## Authentication

The SDK supports API keys for integration operators and current Caleana service
JWTs for signed-in callers. The API verifies either credential and retains all
workspace and consumer authorization. Credential syntax validation in the SDK
does not verify a JWT or confer authority. To create an API key:

1. Log in to your Caleana account
2. Navigate to Settings → API Keys
3. Click "Create New Key"
4. Save the key securely (it will only be shown once)

Use the API key in your SDK configuration:

```typescript
const client = new CaleanaClient({
  apiKey: process.env.CALEANA_API_KEY!,
})
```

An interactive caller that has obtained a service JWT through the existing
authenticated `POST /api/auth/token` boundary can instead use:

```typescript
const client = new CaleanaClient({ accessToken, apiUrl: trustedDeploymentApiUrl })
```

GraphQL, document operations and integration transport use the same credential
resolver and reject HTTP redirects. Token acquisition/renewal remains caller-owned;
the SDK neither stores sessions nor refreshes or retries expired effects. Create
a client with a fresh token for bounded work. Background consumers should use an
appropriate operator credential rather than assume a static user JWT renews.
Pin the deployment API destination before supplying a credential; never derive
its destination from untrusted workflow/model content.

**Security guidance:**

- Store API keys in environment variables, never in code
- Use separate keys for development and production
- Revoke keys immediately if compromised
- Rotate keys periodically

---

## Searchable parameter sources

Declare lookup source keys in the software manifest, and supply complete immutable
source declarations in `registration.lookupSources` during `connect` or `register`.
Provide exactly matching `{ declaration, handle }` entries to `binding.listen`'s
`sources` option. Events and lookups share the binding's one outbound connection.
The adapter owns upstream authentication, matching, ordering and mapping. Respect
its supplied abort signal; never log queries, labels or values.

A reference contains `workspaceIntegrationId`, `sourceKey` and `version`; changing a
source schema requires a new version. Withdrawal stops new searches and preserves
previously accepted snapshots. Source declarations remain workspace-readable for
historical receipt verification; the server's computed `available` fact controls
new search/resolve admission and includes current publication/configuration state.
Generation verifies saved host-issued receipts without calling the worker.

Requests expire after 30 seconds, search pages contain at most 50 options and
validated replies are bounded to 128 KiB. The API limits each requester to 30
searches/resolutions per workspace per minute. Value schemas permit bounded scalar,
object and array shapes; objects require `additionalProperties: false` and arrays
require `maxItems` (1–100). References and custom keywords are disallowed.
`resolve: true` permits summary search options whose complete values arrive from a
resolve call; otherwise search returns complete values. IDs are stable and cursors
opaque. A source's immutable history is not an authorization grant.

## Native and workflow capabilities

The SDK has one root entry point. It does not bundle AI provider, telemetry or
other host runtimes, and importing it initializes neither. When the caller's
process registers OpenTelemetry, each authenticated SDK request carries the
active W3C trace context.

Workflow wire vocabulary, JSON Schemas, conformance vectors and the
`caleana-workflow-protocol` Rust crate belong to `@caleana-ai/integration-protocol`
(`workflow/*` subpaths, `workflow/schemas/*`, `workflow/fixtures/*` and
`workflow/rust/Cargo.toml`). Rust consumers depend on that crate directly through
their own `node_modules/@caleana-ai/integration-protocol/rust` link; Cargo treats
one crate reached through two links as two crates. The `native/` directory provides the typed
`caleana-integration-sdk` Rust client, generated from the same checked-in GraphQL
operations as the web consumer. It accepts a closed operation union, not arbitrary
GraphQL documents. Bind its installed crate path from the SDK package. Packaged Rust tests establish the client contract;
platform-specific desktop execution still requires its own OS verification.

## Push transport deployment

Adapters need outbound HTTPS to Caleana and outbound TLS to the configured
NATS servers. They expose no inbound endpoint. The authenticated API registers
capabilities and issues 15-minute, binding-scoped broker credentials; private
adapter NKeys never leave the adapter. Renewal overlaps subscriptions in one queue
group before draining outstanding replies. Reconnect restores admission but never
replays a request.

The platform uses PostgreSQL/Graphile Worker for transactional enqueue and durable
attempt fences, then Core NATS request/reply for routing. Scale the separate
`integration-worker` process pool; do not embed it in adapters. Broker messages
carry opaque identifiers only. Clinical payloads use authenticated HTTP and the
existing encrypted persistence path. Lookup requests have 30-second deadlines;
events have five-minute deadlines. A dispatched write is never automatically
retried: explicit rejection is failed, timeout/disconnect is unknown. Completion
recorded by the adapter remains authoritative if its broker response is lost.

Local setup from the repository root:

```sh
pnpm install --frozen-lockfile
pnpm --filter @caleana-ai/build-tools run setup:nats ../.integration-nats
pnpm --filter @caleana-ai/build-tools run setup:nats ../.integration-nats-e2e
```

Compose mounts the ignored local TLS identity and signing key. External adapters
set `INTEGRATION_NATS_CA_FILE` to the local CA for development; production uses a
trusted certificate and reachable `INTEGRATION_NATS_PUBLIC_SERVERS`. Account
signing keys are platform secrets and must never be copied to adapters. The local
single-broker fixture does not establish HA or production fleet capacity.

Session context reaches browsers through authenticated SSE invalidations backed
by one PostgreSQL LISTEN connection per API process. Each notification rechecks
access and triggers an authorized context read; reconnect fetches current state.
Browser and adapter context polling have both been removed. Provider-owned
scheduled directory imports are independent of this transport.

### Document destination artifacts

Register destinations with `acceptedArtifacts`, validated by
`destinationDeclarationSchema`. Each entry has `representationKey`,
`representationVersion` and `mediaType`; for example:

```ts
const destination = destinationDeclarationSchema.parse({
  key: "archive",
  label: "Archive",
  targetRequirement: "none",
  acceptedArtifacts: [
    { representationKey: "pdf", representationVersion: "1", mediaType: "application/pdf" },
  ],
});
```

The host resolves installed source/rendering paths. A PDF destination can accept
both text and form outputs without knowing their schemas or renderer names.
Old `deliveries` declarations containing source/renderer fields are rejected.
The host catalogue's exact delivery tuples are resolved paths for authoring and
immutable delivery provenance, not adapter declarations. Consumers validate the
accepted artifact representation/version, media type, bounded bytes and digest;
they must not reject valid artifacts based on the host's original source format.
Adding a host renderer refreshes available paths without an adapter reconnect.
Mappings and previously prepared artifacts never change renderer implicitly.

## Browser workflow handoffs

Use `@caleana-ai/integration-sdk/workflow` for browser-safe workflow host and
handoff schemas. The canonical wire lives in
`@caleana-ai/integration-protocol/workflow-handoff`; its published conformance
fixture is `@caleana-ai/integration-protocol/fixtures/workflow-handoff.json`.
Typed values preserve numbers and booleans. An offer is an invitation to review;
it grants no permission to execute. Native clients still require target review,
a local approval commitment, exact server run binding and once-only execution
claims. Never turn polling or delivery into implicit approval.
