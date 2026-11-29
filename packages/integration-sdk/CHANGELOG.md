# @caleana-ai/integration-sdk

## 0.4.3

### Patch Changes

- Documentation and fixture clean-up: the integration SDK README describes only what an integration needs to deploy, and the protocol's conformance fixtures use example prompt and model names. No API changes.
- Updated dependencies
  - @caleana-ai/integration-protocol@2.0.2

## 0.4.2

### Patch Changes

- The README installs the package from the public npm registry. The package contents are otherwise unchanged.

## 0.4.1

### Patch Changes

- Republished through the release workflow with npm provenance. The package contents are unchanged.
- Updated dependencies
  - @caleana-ai/integration-protocol@2.0.1

## 0.4.0

### Minor Changes

- 4324144: `linkSessionSubject`, `unlinkSessionSubject`, `deleteSubject`, `deleteDocument`, `addDocumentReference` and `removeDocumentReference` now return the API's generated command payloads instead of a bare boolean. Method variables are unchanged. Read `result` from each response: the link and reference commands return the created link (`sessionId`, `subjectId` or `resourceId`, `documentId`, and `createdAt`), and the unlink, remove and delete commands return `true`.
- 697e29d: Replace structured execution results' ambiguous `model` field with `modelProvenance`, containing the requested model identifier and a separately nullable provider-reported resolved model. Update consumers to read the explicit provenance fields; routing aliases and gateway deployment identifiers are not substituted for a missing resolved model.
- 70f4b53: Prepare public npm packages from the reproducible workspace. Integration SDK DTOs and validation use the public integration protocol, without private contract dependencies. Ship compiled entry points and concrete packed dependency versions. Existing GitHub-pinned plugin consumers remain on their published release until the public successor is available.
  
  Share the canonical document revision origin schema through the public integration protocol. Delivery claims and pushed writeback events preserve append-only schema-conversion provenance without exposing clinical content or treating conversion as a new model generation.
  
  Expose the required document configuration token and canonical recording-prefix proofs in the public generation input.
- 9086564: Expose typed desktop workflow handoff and presence contracts, with a browser-safe SDK workflow entry and shared conformance fixture.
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
- dda2968: Breaking (0.x minor): the SDK's `./workflow`, `./node/workflow` and `./node/workflow/{schemas,fixtures,rust}` exports are removed. Import workflow vocabulary from `@caleana-ai/integration-protocol/workflow`, `workflow/desktop`, `workflow/task`, `workflow/task-analysis`, `workflow/task-revision`, `workflow/evidence` and `workflow/evidence-upload`; schemas from `workflow/schemas/*`; and vectors from `workflow/fixtures/*`. The Rust workflow crate is now `caleana-workflow-protocol` at `@caleana-ai/integration-protocol/workflow/rust/Cargo.toml`. The SDK's native client no longer re-exports it as `workflow`, so depend on the protocol crate directly and regenerate `--locked` Cargo lockfiles. Integration protocol now ships that Rust source and adds `canonicalize` and `jsonc-parser` runtime dependencies.
- cd07b81: The integration SDK is now built entirely from public source. The `node/ai`, `node/observability` and `node/observability/preload` entry points are removed; the SDK no longer bundles an AI or telemetry runtime, and authenticated requests still carry the caller's active W3C trace context. All three packages now link to their source in the public `caleana-ai/sdk` repository, and the integration SDK ships its licence.

### Patch Changes

- Updated dependencies [fff377a]
- Updated dependencies [70f4b53]
- Updated dependencies [b135b6a]
- Updated dependencies [5fff86b]
- Updated dependencies [70f4b53]
- Updated dependencies [9086564]
- Updated dependencies [cca9755]
- Updated dependencies [dda2968]
- Updated dependencies [cd07b81]
  - @caleana-ai/integration-protocol@2.0.0
