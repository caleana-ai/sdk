# @caleana-ai/integration-protocol

## 2.0.2

### Patch Changes

- Documentation and fixture clean-up: the integration SDK README describes only what an integration needs to deploy, and the protocol's conformance fixtures use example prompt and model names. No API changes.

## 2.0.1

### Patch Changes

- Republished through the release workflow with npm provenance. The package contents are unchanged.

## 2.0.0

### Major Changes

- cca9755: Require explicit owner kinds whenever writeback configuration is present, and
  export the canonical resource-kind schema, type and values. Omit writeback
  configuration to use the host's default policy.
  
  Update the integration SDK to use immutable output-definition UUIDs instead of
  template/plugin discriminator fields when configuring generated documents and
  reading delivery dispatches. Read typed host-configuration projections and send
  typed integration-settings intent through the native command API.
  
  These contracts require coordinated host and integration updates. Existing
  integrations must supply the current document and settings shapes; no legacy
  payload fallback is provided.

### Minor Changes

- fff377a: Add an optional creation-request identity to initial document generation so accepted output commands retain their execution and replay fences.
- 70f4b53: Define validated integration capability, registration and settings contracts and
  one public plugin manifest schema. Share canonical template-parameter wire
  schemas without exposing private runtime helpers.
- b135b6a: Add named connection and email-delivery subpaths for immutable account pins,
  bounded plain-text email/PDF envelopes, and explicit submission evidence.
  Add private connection authorization intents, signed handoff tickets and exact
  consumer claim projections. Integration manifests can declare account-connection
  providers; destinations distinguish configured-destination authorization from
  connected-account authorization independently of their governed-subject needs.
  Maintained registration consumers now specify configured-destination explicitly.
  These declarations do not authorize a send or change existing writeback statuses.
- 5fff86b: Expose bounded catalogue descriptors and exact, retryable setup request/result
  schemas. Catalogue metadata describes software preparation and never carries
  tenant credentials or grants runtime access.
- 70f4b53: Prepare public npm packages from the reproducible workspace. Integration SDK DTOs and validation use the public integration protocol, without private contract dependencies. Ship compiled entry points and concrete packed dependency versions. Existing GitHub-pinned plugin consumers remain on their published release until the public successor is available.
  
  Share the canonical document revision origin schema through the public integration protocol. Delivery claims and pushed writeback events preserve append-only schema-conversion provenance without exposing clinical content or treating conversion as a new model generation.
  
  Expose the required document configuration token and canonical recording-prefix proofs in the public generation input.
- 9086564: Expose typed desktop workflow handoff and presence contracts, with a browser-safe SDK workflow entry and shared conformance fixture.
- dda2968: Breaking (0.x minor): the SDK's `./workflow`, `./node/workflow` and `./node/workflow/{schemas,fixtures,rust}` exports are removed. Import workflow vocabulary from `@caleana-ai/integration-protocol/workflow`, `workflow/desktop`, `workflow/task`, `workflow/task-analysis`, `workflow/task-revision`, `workflow/evidence` and `workflow/evidence-upload`; schemas from `workflow/schemas/*`; and vectors from `workflow/fixtures/*`. The Rust workflow crate is now `caleana-workflow-protocol` at `@caleana-ai/integration-protocol/workflow/rust/Cargo.toml`. The SDK's native client no longer re-exports it as `workflow`, so depend on the protocol crate directly and regenerate `--locked` Cargo lockfiles. Integration protocol now ships that Rust source and adds `canonicalize` and `jsonc-parser` runtime dependencies.

### Patch Changes

- cd07b81: The integration SDK is now built entirely from public source. The `node/ai`, `node/observability` and `node/observability/preload` entry points are removed; the SDK no longer bundles an AI or telemetry runtime, and authenticated requests still carry the caller's active W3C trace context. All three packages now link to their source in the public `caleana-ai/sdk` repository, and the integration SDK ships its licence.
