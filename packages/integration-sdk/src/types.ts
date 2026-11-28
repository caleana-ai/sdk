import type { IntegrationHostConfig } from "@caleana-ai/integration-protocol/settings";
import type { DocumentWritebackStatus } from "@caleana-ai/integration-protocol/document";
import type { DocumentRevisionOrigin } from "@caleana-ai/integration-protocol/document";
import type { IntegrationEventType } from "@caleana-ai/integration-protocol/transport";
export {
  integrationEventTypes,
  type IntegrationEventType,
} from "@caleana-ai/integration-protocol/transport";

export type CaleanaClientConfig =
  import("./credentials.js").ClientCredentials & {
    apiUrl?: string;
  };

export interface WorkspaceData {
  id: string;
}

export type {
  DocumentRevisionOrigin,
  DocumentSource,
  DocumentGenerationInput,
  DocumentGenerationResult,
  CreateDocumentUploadInput,
  DocumentUploadTicket,
  UploadCompletion,
} from "@caleana-ai/integration-protocol/document";

export interface CreateSessionOptions {
  subjectIds?: string[];
  values?: Record<string, SessionValue>;
}

export type SessionValue =
  | string
  | number
  | boolean
  | SessionValue[]
  | { [key: string]: SessionValue }
  | null;

export interface Session {
  id: string;
  workspaceId: string;
  title: string | null;
  createdAt: string;
  updatedAt: string;
  context?: string | null;
  values?: Record<string, SessionValue> | null;
  dataUpdateRequestedAt?: string | null;
  subjectIds?: string[];
  envVars?: Record<string, string>;
}

export interface Collection {
  id: string;
  name: string;
  description: string | null;
  contextHints: string[];
}

export interface ClaimedCollectionInvocation {
  invocationId: string;
  workspaceSessionId: string;
  collectionId: string;
  createdAt: string;
}

export interface CollectionInvocation extends ClaimedCollectionInvocation {
  collection: Collection | null;
}

export interface WorkspaceIntegration {
  id: string;
  workspaceId: string;
  name: string;
  hostConfig: IntegrationHostConfig;
  enabled: boolean;
}

export type JsonValue =
  string | number | boolean | null | JsonValue[] | { [key: string]: JsonValue };

export interface ResourceSummary {
  id: string;
  workspaceId: string;
  kind: "subject" | "session";
}

export interface DocumentRevision {
  id: string;
  documentId: string;
  revisionNumber: number;
  origin: DocumentRevisionOrigin;
  contentSchemaId: string | null;
  contentSchemaVersion: string | null;
  data: JsonValue;
  outputDefinitionId: string | null;
  generatedParameterValues: Record<string, unknown> | null;
  createdAt: string;
}

export interface WritebackData {
  id: string;
  documentRevisionId: string;
  workspaceIntegrationId: string;
  workspaceIntegrationDestinationId: string;
  deliveryTupleId: string;
  destinationKey: string;
  claimToken: string;
  userId: string | null;
  status: DocumentWritebackStatus;
  consumerMetadata: Record<string, unknown>;
  metadata: {
    /** Total accepted audio duration captured at delivery confirmation. */
    capturedDurationMs: number | null;
  };
  createdAt: string;
  updatedAt: string;
  workspaceIntegration: WorkspaceIntegration;
  /** Identity/provenance only. Load exact reviewed bytes through loadDeliveryClaim. */
  documentRevision: Omit<DocumentRevision, "data" | "generatedParameterValues">;
}

export interface EventListenerConfig {
  /** One outbound connection for this explicit workspace integration binding. */
  integrationId: string;
  sources?: readonly import("./lookup-worker.js").LookupSourceHandler[];
  eventTypes?: readonly IntegrationEventType[];
}
