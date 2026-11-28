export { CaleanaClient } from "./client.js";
export { Session } from "./session.js";
export { Sessions } from "./sessions.js";
export { Workspace } from "./workspace.js";
export { Workspaces } from "./workspaces.js";
export { Writeback } from "./writeback.js";
export { DocumentApi } from "./document-api.js";
export { DurableResources } from "./durable-resources.js";
export { integrationEventTypes } from "./types.js";
export type {
  CaleanaClientConfig,
  Collection,
  CollectionInvocation,
  CreateSessionOptions,
  IntegrationEventType,
  Session as SessionData,
  DocumentRevision,
  ResourceSummary,
  SessionValue,
  WorkspaceData,
  DocumentGenerationInput,
  DocumentGenerationResult,
  DocumentSource,
  CreateDocumentUploadInput,
  DocumentUploadTicket,
  UploadCompletion,
  WorkspaceIntegration,
  WritebackData,
} from "./types.js";

export type {
  LookupSourceHandler,
  LookupSourceDeclaration,
  LookupIntent,
  LookupReply,
} from "./lookup-worker.js";
export {
  acceptedArtifactSchema,
  destinationDeclarationSchema,
} from "@caleana-ai/integration-protocol/destination";
export type {
  AcceptedArtifact,
  DestinationDeclaration,
} from "@caleana-ai/integration-protocol/destination";
export { clientCredentialsSchema, resolveCredential } from "./credentials.js";
export type { ClientCredentials } from "./credentials.js";

export { IntegrationBinding } from "./integration-binding.js";
export type {
  IntegrationBindingRequestOptions,
  IntegrationBindingConnectOptions,
  IntegrationBindingRegisterOptions,
  IntegrationBindingWatchOptions,
  IntegrationBindingListenOptions,
} from "./integration-binding.js";
export type { DeliveryReceipt } from "./delivery-dispatch.js";
export type { IntegrationManifest } from "@caleana-ai/integration-protocol/manifest";
export type { IntegrationRegistration } from "@caleana-ai/integration-protocol/registration";
export type {
  IntegrationBindingDescriptor,
  IntegrationAuthorityReceipt,
  IntegrationOperation,
} from "@caleana-ai/integration-protocol/binding";
export type {
  IntegrationSettingsRead,
  IntegrationSettingsSnapshot,
  IntegrationHostConfig,
} from "@caleana-ai/integration-protocol/settings";
