import type { ResourceKind } from '@caleana-ai/integration-protocol/settings';
import type { DocumentWritebackStatus } from '@caleana-ai/integration-protocol/document';
export type Maybe<T> = T | null;
export type InputMaybe<T> = Maybe<T>;
export type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
export type MakeOptional<T, K extends keyof T> = Omit<T, K> & { [SubKey in K]?: Maybe<T[SubKey]> };
export type MakeMaybe<T, K extends keyof T> = Omit<T, K> & { [SubKey in K]: Maybe<T[SubKey]> };
export type MakeEmpty<T extends { [key: string]: unknown }, K extends keyof T> = { [_ in K]?: never };
export type Incremental<T> = T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
/** All built-in and custom scalars, mapped to their actual values */
export type Scalars = {
  ID: { input: string; output: string; }
  String: { input: string; output: string; }
  Boolean: { input: boolean; output: boolean; }
  Int: { input: number; output: number; }
  Float: { input: number; output: number; }
  /**
   * A signed eight-byte integer. The upper big integer values are greater than the
   * max value for a JavaScript number. Therefore all big integers will be output as
   * strings and not numbers.
   */
  BigInt: { input: string; output: string; }
  /** A location in a connection that can be used for resuming pagination. */
  Cursor: { input: string; output: string; }
  /** A calendar date in YYYY-MM-DD format. */
  Date: { input: string; output: string; }
  /**
   * A point in time as described by the [ISO
   * 8601](https://en.wikipedia.org/wiki/ISO_8601) and, if it has a timezone, [RFC
   * 3339](https://datatracker.ietf.org/doc/html/rfc3339) standards. Input values
   * that do not conform to both ISO 8601 and RFC 3339 may be coerced, which may lead
   * to unexpected results.
   */
  Datetime: { input: string; output: string; }
  /** Represents JSON values as specified by [ECMA-404](http://www.ecma-international.org/publications/files/ECMA-ST/ECMA-404.pdf). */
  JSON: { input: unknown; output: unknown; }
  /** A universally unique identifier as defined by [RFC 4122](https://tools.ietf.org/html/rfc4122). */
  UUID: { input: string; output: string; }
};

/**
 * A condition to be used against `AccountOnboarding` object types. All fields are
 * tested for equality and combined with a logical ‘and.’
 */
export type AccountOnboardingCondition = {
  /** Checks for equality with the object’s `fieldId` field. */
  fieldId?: InputMaybe<Scalars['UUID']['input']>;
  /** Checks for equality with the object’s `id` field. */
  id?: InputMaybe<Scalars['UUID']['input']>;
  /** Checks for equality with the object’s `planId` field. */
  planId?: InputMaybe<Scalars['UUID']['input']>;
  /** Checks for equality with the object’s `teamId` field. */
  teamId?: InputMaybe<Scalars['UUID']['input']>;
  /** Checks for equality with the object’s `userId` field. */
  userId?: InputMaybe<Scalars['UUID']['input']>;
  /** Checks for equality with the object’s `workspaceId` field. */
  workspaceId?: InputMaybe<Scalars['UUID']['input']>;
};

/** Methods to use when ordering `AccountOnboarding`. */
export enum AccountOnboardingOrderBy {
  FieldIdAsc = 'FIELD_ID_ASC',
  FieldIdDesc = 'FIELD_ID_DESC',
  IdAsc = 'ID_ASC',
  IdDesc = 'ID_DESC',
  Natural = 'NATURAL',
  PlanIdAsc = 'PLAN_ID_ASC',
  PlanIdDesc = 'PLAN_ID_DESC',
  PrimaryKeyAsc = 'PRIMARY_KEY_ASC',
  PrimaryKeyDesc = 'PRIMARY_KEY_DESC',
  TeamIdAsc = 'TEAM_ID_ASC',
  TeamIdDesc = 'TEAM_ID_DESC',
  UserIdAsc = 'USER_ID_ASC',
  UserIdDesc = 'USER_ID_DESC',
  WorkspaceIdAsc = 'WORKSPACE_ID_ASC',
  WorkspaceIdDesc = 'WORKSPACE_ID_DESC'
}

/** All input for the `acknowledgeWorkspaceSessionRefresh` mutation. */
export type AcknowledgeWorkspaceSessionRefreshInput = {
  /**
   * An arbitrary string value with no semantic meaning. Will be included in the
   * payload verbatim. May be used to track mutations by the client.
   */
  clientMutationId?: InputMaybe<Scalars['String']['input']>;
  pExpectedRequestedAt?: InputMaybe<Scalars['Datetime']['input']>;
  pId?: InputMaybe<Scalars['UUID']['input']>;
};

/** All input for the `addDocumentReference` mutation. */
export type AddDocumentReferenceInput = {
  /**
   * An arbitrary string value with no semantic meaning. Will be included in the
   * payload verbatim. May be used to track mutations by the client.
   */
  clientMutationId?: InputMaybe<Scalars['String']['input']>;
  documentId?: InputMaybe<Scalars['UUID']['input']>;
  resourceId?: InputMaybe<Scalars['UUID']['input']>;
};

/** All input for the `addWorkspaceCollectionTarget` mutation. */
export type AddWorkspaceCollectionTargetInput = {
  /**
   * An arbitrary string value with no semantic meaning. Will be included in the
   * payload verbatim. May be used to track mutations by the client.
   */
  clientMutationId?: InputMaybe<Scalars['String']['input']>;
  pCollectionId?: InputMaybe<Scalars['UUID']['input']>;
  pOutputDefinitionId?: InputMaybe<Scalars['UUID']['input']>;
  pPosition?: InputMaybe<Scalars['Int']['input']>;
  pTargetKind?: InputMaybe<CollectionOutputTargetKind>;
  pTemplateId?: InputMaybe<Scalars['UUID']['input']>;
};

export type ApplyWorkspaceSuggestionInput = {
  applicationId: Scalars['UUID']['input'];
  expectedRevision: Scalars['BigInt']['input'];
  outputs: Array<SuggestionOutputApplicationInput>;
  ruleId: Scalars['UUID']['input'];
  sessionId: Scalars['UUID']['input'];
};

/** All input for the `archiveIntegrationInstallation` mutation. */
export type ArchiveIntegrationInstallationInput = {
  /**
   * An arbitrary string value with no semantic meaning. Will be included in the
   * payload verbatim. May be used to track mutations by the client.
   */
  clientMutationId?: InputMaybe<Scalars['String']['input']>;
  pExpectedInstallationRevision?: InputMaybe<Scalars['BigInt']['input']>;
  pInstallationId?: InputMaybe<Scalars['UUID']['input']>;
};

/** All input for the `archivePlugin` mutation. */
export type ArchivePluginInput = {
  /**
   * An arbitrary string value with no semantic meaning. Will be included in the
   * payload verbatim. May be used to track mutations by the client.
   */
  clientMutationId?: InputMaybe<Scalars['String']['input']>;
  pPluginId?: InputMaybe<Scalars['UUID']['input']>;
  pTeamId?: InputMaybe<Scalars['UUID']['input']>;
};

/** All input for the `archiveTemplate` mutation. */
export type ArchiveTemplateInput = {
  /**
   * An arbitrary string value with no semantic meaning. Will be included in the
   * payload verbatim. May be used to track mutations by the client.
   */
  clientMutationId?: InputMaybe<Scalars['String']['input']>;
  pTemplateId?: InputMaybe<Scalars['UUID']['input']>;
};

/** All input for the `archiveWorkspaceCollection` mutation. */
export type ArchiveWorkspaceCollectionInput = {
  /**
   * An arbitrary string value with no semantic meaning. Will be included in the
   * payload verbatim. May be used to track mutations by the client.
   */
  clientMutationId?: InputMaybe<Scalars['String']['input']>;
  pId: Scalars['UUID']['input'];
};

/** All input for the `assignSessionSubject` mutation. */
export type AssignSessionSubjectInput = {
  /**
   * An arbitrary string value with no semantic meaning. Will be included in the
   * payload verbatim. May be used to track mutations by the client.
   */
  clientMutationId?: InputMaybe<Scalars['String']['input']>;
  pExpectedSubjectIds?: InputMaybe<Array<InputMaybe<Scalars['UUID']['input']>>>;
  pSessionId?: InputMaybe<Scalars['UUID']['input']>;
  pSubjectId?: InputMaybe<Scalars['UUID']['input']>;
};

/** All input for the `assignWorkspaceProfile` mutation. */
export type AssignWorkspaceProfileInput = {
  /**
   * An arbitrary string value with no semantic meaning. Will be included in the
   * payload verbatim. May be used to track mutations by the client.
   */
  clientMutationId?: InputMaybe<Scalars['String']['input']>;
  pUserProfileId?: InputMaybe<Scalars['UUID']['input']>;
  pWorkspaceId?: InputMaybe<Scalars['UUID']['input']>;
};

/** All input for the `authCurrentUserCanReadWorkspaceRow` mutation. */
export type AuthCurrentUserCanReadWorkspaceRowInput = {
  /**
   * An arbitrary string value with no semantic meaning. Will be included in the
   * payload verbatim. May be used to track mutations by the client.
   */
  clientMutationId?: InputMaybe<Scalars['String']['input']>;
  pTeamId?: InputMaybe<Scalars['UUID']['input']>;
  pWorkspaceId?: InputMaybe<Scalars['UUID']['input']>;
};

export enum AuthResourceType {
  KnowledgeCollection = 'knowledge_collection',
  Template = 'template',
  TemplateCollection = 'template_collection',
  Workspace = 'workspace'
}

/** All input for the `beginAccountOnboarding` mutation. */
export type BeginAccountOnboardingInput = {
  /**
   * An arbitrary string value with no semantic meaning. Will be included in the
   * payload verbatim. May be used to track mutations by the client.
   */
  clientMutationId?: InputMaybe<Scalars['String']['input']>;
  pName?: InputMaybe<Scalars['String']['input']>;
};

/** All input for the `beginDocumentUpload` mutation. */
export type BeginDocumentUploadInput = {
  /**
   * An arbitrary string value with no semantic meaning. Will be included in the
   * payload verbatim. May be used to track mutations by the client.
   */
  clientMutationId?: InputMaybe<Scalars['String']['input']>;
  pByteSize?: InputMaybe<Scalars['BigInt']['input']>;
  pContentTypeCiphertext?: InputMaybe<Scalars['String']['input']>;
  pDocumentId?: InputMaybe<Scalars['UUID']['input']>;
  pExpiresAt?: InputMaybe<Scalars['Datetime']['input']>;
  pObjectKey?: InputMaybe<Scalars['String']['input']>;
  pOriginalNameCiphertext?: InputMaybe<Scalars['String']['input']>;
  pOwnerResourceId?: InputMaybe<Scalars['UUID']['input']>;
  pTitleCiphertext?: InputMaybe<Scalars['String']['input']>;
  pUploadId?: InputMaybe<Scalars['UUID']['input']>;
};

export enum BillingCustomerStatus {
  Failed = 'failed',
  Indeterminate = 'indeterminate',
  Pending = 'pending',
  Processing = 'processing',
  Succeeded = 'succeeded'
}

/** All input for the `bindWorkflowSession` mutation. */
export type BindWorkflowSessionInput = {
  /**
   * An arbitrary string value with no semantic meaning. Will be included in the
   * payload verbatim. May be used to track mutations by the client.
   */
  clientMutationId?: InputMaybe<Scalars['String']['input']>;
  pId?: InputMaybe<Scalars['UUID']['input']>;
  pWorkflowId?: InputMaybe<Scalars['UUID']['input']>;
};

/** All input for the `blockExternalConnection` mutation. */
export type BlockExternalConnectionInput = {
  /**
   * An arbitrary string value with no semantic meaning. Will be included in the
   * payload verbatim. May be used to track mutations by the client.
   */
  clientMutationId?: InputMaybe<Scalars['String']['input']>;
  pConnectionId?: InputMaybe<Scalars['UUID']['input']>;
  pExpectedGeneration?: InputMaybe<Scalars['BigInt']['input']>;
};

/** All input for the `cancelWorkflowRun` mutation. */
export type CancelWorkflowRunInput = {
  /**
   * An arbitrary string value with no semantic meaning. Will be included in the
   * payload verbatim. May be used to track mutations by the client.
   */
  clientMutationId?: InputMaybe<Scalars['String']['input']>;
  pId?: InputMaybe<Scalars['UUID']['input']>;
};

/** All input for the `claimWorkflowRun` mutation. */
export type ClaimWorkflowRunInput = {
  /**
   * An arbitrary string value with no semantic meaning. Will be included in the
   * payload verbatim. May be used to track mutations by the client.
   */
  clientMutationId?: InputMaybe<Scalars['String']['input']>;
  pCommitment?: InputMaybe<Scalars['String']['input']>;
  pEnvironmentId?: InputMaybe<Scalars['UUID']['input']>;
  pId?: InputMaybe<Scalars['UUID']['input']>;
};

/** All input for the `clearIntegrationRegistration` mutation. */
export type ClearIntegrationRegistrationInput = {
  /**
   * An arbitrary string value with no semantic meaning. Will be included in the
   * payload verbatim. May be used to track mutations by the client.
   */
  clientMutationId?: InputMaybe<Scalars['String']['input']>;
  pExpectedRevision?: InputMaybe<Scalars['BigInt']['input']>;
  pIntegrationId?: InputMaybe<Scalars['UUID']['input']>;
};

/** All input for the `clearOnboardingExample` mutation. */
export type ClearOnboardingExampleInput = {
  /**
   * An arbitrary string value with no semantic meaning. Will be included in the
   * payload verbatim. May be used to track mutations by the client.
   */
  clientMutationId?: InputMaybe<Scalars['String']['input']>;
  pRevision?: InputMaybe<Scalars['Int']['input']>;
  pUse?: InputMaybe<OnboardingUse>;
};

export enum CollectionOutputTargetKind {
  PluginBuild = 'plugin_build',
  Template = 'template'
}

/** All input for the `commitOnboardingExample` mutation. */
export type CommitOnboardingExampleInput = {
  /**
   * An arbitrary string value with no semantic meaning. Will be included in the
   * payload verbatim. May be used to track mutations by the client.
   */
  clientMutationId?: InputMaybe<Scalars['String']['input']>;
  pFileName?: InputMaybe<Scalars['String']['input']>;
  pRequestId?: InputMaybe<Scalars['UUID']['input']>;
  pRevision?: InputMaybe<Scalars['Int']['input']>;
  pSource?: InputMaybe<Scalars['String']['input']>;
  pTemplateName?: InputMaybe<Scalars['String']['input']>;
  pUse?: InputMaybe<OnboardingUse>;
};

/** All input for the `completeAccountOnboarding` mutation. */
export type CompleteAccountOnboardingInput = {
  /**
   * An arbitrary string value with no semantic meaning. Will be included in the
   * payload verbatim. May be used to track mutations by the client.
   */
  clientMutationId?: InputMaybe<Scalars['String']['input']>;
  pRevision?: InputMaybe<Scalars['Int']['input']>;
};

/** All input for the `completeDocumentDestinationWriteback` mutation. */
export type CompleteDocumentDestinationWritebackInput = {
  claimToken?: InputMaybe<Scalars['UUID']['input']>;
  /**
   * An arbitrary string value with no semantic meaning. Will be included in the
   * payload verbatim. May be used to track mutations by the client.
   */
  clientMutationId?: InputMaybe<Scalars['String']['input']>;
  consumerMetadata?: InputMaybe<Scalars['JSON']['input']>;
  status?: InputMaybe<DocumentWritebackStatus>;
  writebackId?: InputMaybe<Scalars['UUID']['input']>;
};

/** All input for the `completeDocumentUpload` mutation. */
export type CompleteDocumentUploadInput = {
  /**
   * An arbitrary string value with no semantic meaning. Will be included in the
   * payload verbatim. May be used to track mutations by the client.
   */
  clientMutationId?: InputMaybe<Scalars['String']['input']>;
  pContentCiphertext?: InputMaybe<Scalars['String']['input']>;
  pContentSchemaId?: InputMaybe<Scalars['String']['input']>;
  pContentSchemaVersion?: InputMaybe<Scalars['String']['input']>;
  pRevisionId?: InputMaybe<Scalars['UUID']['input']>;
  pUploadId?: InputMaybe<Scalars['UUID']['input']>;
};

/** All input for the `confirmSessionRecordingConsent` mutation. */
export type ConfirmSessionRecordingConsentInput = {
  /**
   * An arbitrary string value with no semantic meaning. Will be included in the
   * payload verbatim. May be used to track mutations by the client.
   */
  clientMutationId?: InputMaybe<Scalars['String']['input']>;
  pExpectedUserId?: InputMaybe<Scalars['UUID']['input']>;
  pSessionId?: InputMaybe<Scalars['UUID']['input']>;
};

/** All input for the `connectIntegrationBinding` mutation. */
export type ConnectIntegrationBindingInput = {
  /**
   * An arbitrary string value with no semantic meaning. Will be included in the
   * payload verbatim. May be used to track mutations by the client.
   */
  clientMutationId?: InputMaybe<Scalars['String']['input']>;
  pExpectedRevision?: InputMaybe<Scalars['BigInt']['input']>;
  pIntegrationId?: InputMaybe<Scalars['UUID']['input']>;
  pManifest?: InputMaybe<Scalars['JSON']['input']>;
  pRegistration?: InputMaybe<Scalars['JSON']['input']>;
};

/** All input for the `createDocumentDestinationWriteback` mutation. */
export type CreateDocumentDestinationWritebackInput = {
  artifactId?: InputMaybe<Scalars['UUID']['input']>;
  /**
   * An arbitrary string value with no semantic meaning. Will be included in the
   * payload verbatim. May be used to track mutations by the client.
   */
  clientMutationId?: InputMaybe<Scalars['String']['input']>;
  confirmationKey?: InputMaybe<Scalars['UUID']['input']>;
};

/** All input for the `createIntegrationInstallation` mutation. */
export type CreateIntegrationInstallationInput = {
  /**
   * An arbitrary string value with no semantic meaning. Will be included in the
   * payload verbatim. May be used to track mutations by the client.
   */
  clientMutationId?: InputMaybe<Scalars['String']['input']>;
  pName?: InputMaybe<Scalars['String']['input']>;
  pTeamId?: InputMaybe<Scalars['UUID']['input']>;
};

/** All input for the `createPlugin` mutation. */
export type CreatePluginInput = {
  /**
   * An arbitrary string value with no semantic meaning. Will be included in the
   * payload verbatim. May be used to track mutations by the client.
   */
  clientMutationId?: InputMaybe<Scalars['String']['input']>;
  pName?: InputMaybe<Scalars['String']['input']>;
  pTeamId?: InputMaybe<Scalars['UUID']['input']>;
};

/** All input for the `createTeam` mutation. */
export type CreateTeamInput = {
  /**
   * An arbitrary string value with no semantic meaning. Will be included in the
   * payload verbatim. May be used to track mutations by the client.
   */
  clientMutationId?: InputMaybe<Scalars['String']['input']>;
  pName?: InputMaybe<Scalars['String']['input']>;
};

/** All input for the `createTemplate` mutation. */
export type CreateTemplateInput = {
  /**
   * An arbitrary string value with no semantic meaning. Will be included in the
   * payload verbatim. May be used to track mutations by the client.
   */
  clientMutationId?: InputMaybe<Scalars['String']['input']>;
  pAssetId?: InputMaybe<Scalars['UUID']['input']>;
  pContext?: InputMaybe<Scalars['String']['input']>;
  pFields?: InputMaybe<Scalars['JSON']['input']>;
  pName?: InputMaybe<Scalars['String']['input']>;
  pRuntimeConfig?: InputMaybe<Scalars['JSON']['input']>;
  pSource?: InputMaybe<Scalars['String']['input']>;
  pTeamId?: InputMaybe<Scalars['UUID']['input']>;
  pType?: InputMaybe<Scalars['String']['input']>;
};

/** All input for the `createUserSnippet` mutation. */
export type CreateUserSnippetInput = {
  /**
   * An arbitrary string value with no semantic meaning. Will be included in the
   * payload verbatim. May be used to track mutations by the client.
   */
  clientMutationId?: InputMaybe<Scalars['String']['input']>;
  pContent?: InputMaybe<Scalars['String']['input']>;
  pTitle?: InputMaybe<Scalars['String']['input']>;
};

/** All input for the `createWorkflowSession` mutation. */
export type CreateWorkflowSessionInput = {
  /**
   * An arbitrary string value with no semantic meaning. Will be included in the
   * payload verbatim. May be used to track mutations by the client.
   */
  clientMutationId?: InputMaybe<Scalars['String']['input']>;
  pWorkflowId?: InputMaybe<Scalars['UUID']['input']>;
  pWorkspaceId?: InputMaybe<Scalars['UUID']['input']>;
};

/** All input for the `createWorkspaceCollection` mutation. */
export type CreateWorkspaceCollectionInput = {
  /**
   * An arbitrary string value with no semantic meaning. Will be included in the
   * payload verbatim. May be used to track mutations by the client.
   */
  clientMutationId?: InputMaybe<Scalars['String']['input']>;
  pContextHints?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  pDescription?: InputMaybe<Scalars['String']['input']>;
  pName?: InputMaybe<Scalars['String']['input']>;
  pWorkspaceId?: InputMaybe<Scalars['UUID']['input']>;
};

/** All input for the `createWorkspace` mutation. */
export type CreateWorkspaceInput = {
  /**
   * An arbitrary string value with no semantic meaning. Will be included in the
   * payload verbatim. May be used to track mutations by the client.
   */
  clientMutationId?: InputMaybe<Scalars['String']['input']>;
  pName?: InputMaybe<Scalars['String']['input']>;
  pTeamId?: InputMaybe<Scalars['UUID']['input']>;
};

/** All input for the `createWorkspaceIntegrationBinding` mutation. */
export type CreateWorkspaceIntegrationBindingInput = {
  /**
   * An arbitrary string value with no semantic meaning. Will be included in the
   * payload verbatim. May be used to track mutations by the client.
   */
  clientMutationId?: InputMaybe<Scalars['String']['input']>;
  pEnabled?: InputMaybe<Scalars['Boolean']['input']>;
  pExpectedInstallationRevision?: InputMaybe<Scalars['BigInt']['input']>;
  pHostConfig?: InputMaybe<IntegrationHostConfigIntentInput>;
  pInstallationId?: InputMaybe<Scalars['UUID']['input']>;
  pName?: InputMaybe<Scalars['String']['input']>;
  pWorkspaceId?: InputMaybe<Scalars['UUID']['input']>;
};

/** All input for the `createWorkspaceSessionWithInputs` mutation. */
export type CreateWorkspaceSessionWithInputsInput = {
  /**
   * An arbitrary string value with no semantic meaning. Will be included in the
   * payload verbatim. May be used to track mutations by the client.
   */
  clientMutationId?: InputMaybe<Scalars['String']['input']>;
  pExpectedRevision?: InputMaybe<Scalars['String']['input']>;
  pInputOverrides?: InputMaybe<Scalars['JSON']['input']>;
  pSubjectIds?: InputMaybe<Array<InputMaybe<Scalars['UUID']['input']>>>;
  pValues?: InputMaybe<Scalars['JSON']['input']>;
  pWorkspaceId?: InputMaybe<Scalars['UUID']['input']>;
};

/** All input for the `createWorkspaceWebhook` mutation. */
export type CreateWorkspaceWebhookInput = {
  /**
   * An arbitrary string value with no semantic meaning. Will be included in the
   * payload verbatim. May be used to track mutations by the client.
   */
  clientMutationId?: InputMaybe<Scalars['String']['input']>;
  pEnabled?: InputMaybe<Scalars['Boolean']['input']>;
  pName?: InputMaybe<Scalars['String']['input']>;
  pType?: InputMaybe<WebhookType>;
  pUrl?: InputMaybe<Scalars['String']['input']>;
  pWorkspaceId?: InputMaybe<Scalars['UUID']['input']>;
};

/** All input for the `decideSessionFollowUp` mutation. */
export type DecideSessionFollowUpInput = {
  /**
   * An arbitrary string value with no semantic meaning. Will be included in the
   * payload verbatim. May be used to track mutations by the client.
   */
  clientMutationId?: InputMaybe<Scalars['String']['input']>;
  pDisposition?: InputMaybe<SessionFollowUpDisposition>;
  pFollowUpId?: InputMaybe<Scalars['UUID']['input']>;
};

/** All input for the `deleteDocument` mutation. */
export type DeleteDocumentInput = {
  /**
   * An arbitrary string value with no semantic meaning. Will be included in the
   * payload verbatim. May be used to track mutations by the client.
   */
  clientMutationId?: InputMaybe<Scalars['String']['input']>;
  documentId?: InputMaybe<Scalars['UUID']['input']>;
};

/** All input for the `deleteSubject` mutation. */
export type DeleteSubjectInput = {
  /**
   * An arbitrary string value with no semantic meaning. Will be included in the
   * payload verbatim. May be used to track mutations by the client.
   */
  clientMutationId?: InputMaybe<Scalars['String']['input']>;
  subjectId?: InputMaybe<Scalars['UUID']['input']>;
};

/** All input for the `deleteTeam` mutation. */
export type DeleteTeamInput = {
  /**
   * An arbitrary string value with no semantic meaning. Will be included in the
   * payload verbatim. May be used to track mutations by the client.
   */
  clientMutationId?: InputMaybe<Scalars['String']['input']>;
  pId: Scalars['UUID']['input'];
};

/** All input for the `deleteUserProfile` mutation. */
export type DeleteUserProfileInput = {
  /**
   * An arbitrary string value with no semantic meaning. Will be included in the
   * payload verbatim. May be used to track mutations by the client.
   */
  clientMutationId?: InputMaybe<Scalars['String']['input']>;
  pId: Scalars['UUID']['input'];
};

/** All input for the `deleteUserSnippet` mutation. */
export type DeleteUserSnippetInput = {
  /**
   * An arbitrary string value with no semantic meaning. Will be included in the
   * payload verbatim. May be used to track mutations by the client.
   */
  clientMutationId?: InputMaybe<Scalars['String']['input']>;
  pId?: InputMaybe<Scalars['UUID']['input']>;
};

/** All input for the `deleteWorkspace` mutation. */
export type DeleteWorkspaceInput = {
  /**
   * An arbitrary string value with no semantic meaning. Will be included in the
   * payload verbatim. May be used to track mutations by the client.
   */
  clientMutationId?: InputMaybe<Scalars['String']['input']>;
  pId: Scalars['UUID']['input'];
};

/** All input for the `deleteWorkspaceSession` mutation. */
export type DeleteWorkspaceSessionInput = {
  /**
   * An arbitrary string value with no semantic meaning. Will be included in the
   * payload verbatim. May be used to track mutations by the client.
   */
  clientMutationId?: InputMaybe<Scalars['String']['input']>;
  pSessionId?: InputMaybe<Scalars['UUID']['input']>;
};

/** All input for the `deleteWorkspaceSuggestionRule` mutation. */
export type DeleteWorkspaceSuggestionRuleInput = {
  /**
   * An arbitrary string value with no semantic meaning. Will be included in the
   * payload verbatim. May be used to track mutations by the client.
   */
  clientMutationId?: InputMaybe<Scalars['String']['input']>;
  expectedRevision?: InputMaybe<Scalars['BigInt']['input']>;
  ruleId?: InputMaybe<Scalars['UUID']['input']>;
};

/** All input for the `deleteWorkspaceWebhook` mutation. */
export type DeleteWorkspaceWebhookInput = {
  /**
   * An arbitrary string value with no semantic meaning. Will be included in the
   * payload verbatim. May be used to track mutations by the client.
   */
  clientMutationId?: InputMaybe<Scalars['String']['input']>;
  pId: Scalars['UUID']['input'];
};

/** All input for the `disconnectExternalConnection` mutation. */
export type DisconnectExternalConnectionInput = {
  /**
   * An arbitrary string value with no semantic meaning. Will be included in the
   * payload verbatim. May be used to track mutations by the client.
   */
  clientMutationId?: InputMaybe<Scalars['String']['input']>;
  pConnectionId?: InputMaybe<Scalars['UUID']['input']>;
  pExpectedGeneration?: InputMaybe<Scalars['BigInt']['input']>;
};

/** All input for the `dismissNotificationDelivery` mutation. */
export type DismissNotificationDeliveryInput = {
  /**
   * An arbitrary string value with no semantic meaning. Will be included in the
   * payload verbatim. May be used to track mutations by the client.
   */
  clientMutationId?: InputMaybe<Scalars['String']['input']>;
  pDeliveryId?: InputMaybe<Scalars['UUID']['input']>;
};

/**
 * A condition to be used against `DocumentAssetUpload` object types. All fields
 * are tested for equality and combined with a logical ‘and.’
 */
export type DocumentAssetUploadCondition = {
  /** Checks for equality with the object’s `documentId` field. */
  documentId?: InputMaybe<Scalars['UUID']['input']>;
  /** Checks for equality with the object’s `id` field. */
  id?: InputMaybe<Scalars['UUID']['input']>;
  /** Checks for equality with the object’s `objectKey` field. */
  objectKey?: InputMaybe<Scalars['String']['input']>;
  /** Checks for equality with the object’s `workspaceId` field. */
  workspaceId?: InputMaybe<Scalars['UUID']['input']>;
};

/** Methods to use when ordering `DocumentAssetUpload`. */
export enum DocumentAssetUploadOrderBy {
  DocumentIdAsc = 'DOCUMENT_ID_ASC',
  DocumentIdDesc = 'DOCUMENT_ID_DESC',
  IdAsc = 'ID_ASC',
  IdDesc = 'ID_DESC',
  Natural = 'NATURAL',
  ObjectKeyAsc = 'OBJECT_KEY_ASC',
  ObjectKeyDesc = 'OBJECT_KEY_DESC',
  PrimaryKeyAsc = 'PRIMARY_KEY_ASC',
  PrimaryKeyDesc = 'PRIMARY_KEY_DESC',
  WorkspaceIdAsc = 'WORKSPACE_ID_ASC',
  WorkspaceIdDesc = 'WORKSPACE_ID_DESC'
}

export enum DocumentAssetUploadStatus {
  Expired = 'expired',
  Failed = 'failed',
  Pending = 'pending',
  Processing = 'processing',
  Succeeded = 'succeeded'
}

/**
 * A condition to be used against `Document` object types. All fields are tested
 * for equality and combined with a logical ‘and.’
 */
export type DocumentCondition = {
  /** Checks for equality with the object’s `id` field. */
  id?: InputMaybe<Scalars['UUID']['input']>;
  /** Checks for equality with the object’s `workspaceId` field. */
  workspaceId?: InputMaybe<Scalars['UUID']['input']>;
};

/** Methods to use when ordering `Document`. */
export enum DocumentOrderBy {
  IdAsc = 'ID_ASC',
  IdDesc = 'ID_DESC',
  Natural = 'NATURAL',
  PrimaryKeyAsc = 'PRIMARY_KEY_ASC',
  PrimaryKeyDesc = 'PRIMARY_KEY_DESC',
  WorkspaceIdAsc = 'WORKSPACE_ID_ASC',
  WorkspaceIdDesc = 'WORKSPACE_ID_DESC'
}

/**
 * A condition to be used against `DocumentReference` object types. All fields are
 * tested for equality and combined with a logical ‘and.’
 */
export type DocumentReferenceCondition = {
  /** Checks for equality with the object’s `workspaceId` field. */
  workspaceId?: InputMaybe<Scalars['UUID']['input']>;
};

/** Methods to use when ordering `DocumentReference`. */
export enum DocumentReferenceOrderBy {
  Natural = 'NATURAL',
  PrimaryKeyAsc = 'PRIMARY_KEY_ASC',
  PrimaryKeyDesc = 'PRIMARY_KEY_DESC',
  WorkspaceIdAsc = 'WORKSPACE_ID_ASC',
  WorkspaceIdDesc = 'WORKSPACE_ID_DESC'
}

/**
 * A condition to be used against `DocumentRevision` object types. All fields are
 * tested for equality and combined with a logical ‘and.’
 */
export type DocumentRevisionCondition = {
  /** Checks for equality with the object’s `documentId` field. */
  documentId?: InputMaybe<Scalars['UUID']['input']>;
  /** Checks for equality with the object’s `id` field. */
  id?: InputMaybe<Scalars['UUID']['input']>;
  /** Checks for equality with the object’s `workspaceId` field. */
  workspaceId?: InputMaybe<Scalars['UUID']['input']>;
};

/** Methods to use when ordering `DocumentRevision`. */
export enum DocumentRevisionOrderBy {
  DocumentIdAsc = 'DOCUMENT_ID_ASC',
  DocumentIdDesc = 'DOCUMENT_ID_DESC',
  IdAsc = 'ID_ASC',
  IdDesc = 'ID_DESC',
  Natural = 'NATURAL',
  PrimaryKeyAsc = 'PRIMARY_KEY_ASC',
  PrimaryKeyDesc = 'PRIMARY_KEY_DESC',
  WorkspaceIdAsc = 'WORKSPACE_ID_ASC',
  WorkspaceIdDesc = 'WORKSPACE_ID_DESC'
}

/**
 * A condition to be used against `DocumentWriteback` object types. All fields are
 * tested for equality and combined with a logical ‘and.’
 */
export type DocumentWritebackCondition = {
  /** Checks for equality with the object’s `artifactId` field. */
  artifactId?: InputMaybe<Scalars['UUID']['input']>;
  /** Checks for equality with the object’s `id` field. */
  id?: InputMaybe<Scalars['UUID']['input']>;
  /** Checks for equality with the object’s `workspaceId` field. */
  workspaceId?: InputMaybe<Scalars['UUID']['input']>;
  /** Checks for equality with the object’s `workspaceIntegrationId` field. */
  workspaceIntegrationId?: InputMaybe<Scalars['UUID']['input']>;
};

/** Methods to use when ordering `DocumentWriteback`. */
export enum DocumentWritebackOrderBy {
  ArtifactIdAsc = 'ARTIFACT_ID_ASC',
  ArtifactIdDesc = 'ARTIFACT_ID_DESC',
  CreatedAtAsc = 'CREATED_AT_ASC',
  CreatedAtDesc = 'CREATED_AT_DESC',
  IdAsc = 'ID_ASC',
  IdDesc = 'ID_DESC',
  Natural = 'NATURAL',
  PrimaryKeyAsc = 'PRIMARY_KEY_ASC',
  PrimaryKeyDesc = 'PRIMARY_KEY_DESC',
  WorkspaceIdAsc = 'WORKSPACE_ID_ASC',
  WorkspaceIdDesc = 'WORKSPACE_ID_DESC',
  WorkspaceIntegrationIdAsc = 'WORKSPACE_INTEGRATION_ID_ASC',
  WorkspaceIntegrationIdDesc = 'WORKSPACE_INTEGRATION_ID_DESC'
}

export { DocumentWritebackStatus };

/** All input for the `enqueueWorkspaceSessionCollectionInvocation` mutation. */
export type EnqueueWorkspaceSessionCollectionInvocationInput = {
  /**
   * An arbitrary string value with no semantic meaning. Will be included in the
   * payload verbatim. May be used to track mutations by the client.
   */
  clientMutationId?: InputMaybe<Scalars['String']['input']>;
  collectionId?: InputMaybe<Scalars['UUID']['input']>;
  workspaceSessionId?: InputMaybe<Scalars['UUID']['input']>;
};

export enum ExternalConnectionStatus {
  Activating = 'activating',
  Connected = 'connected',
  Disconnected = 'disconnected',
  Pending = 'pending',
  ReconnectRequired = 'reconnect_required'
}

/** All input for the `failDocumentUpload` mutation. */
export type FailDocumentUploadInput = {
  /**
   * An arbitrary string value with no semantic meaning. Will be included in the
   * payload verbatim. May be used to track mutations by the client.
   */
  clientMutationId?: InputMaybe<Scalars['String']['input']>;
  pFailureCode?: InputMaybe<Scalars['String']['input']>;
  pUploadId?: InputMaybe<Scalars['UUID']['input']>;
};

export enum FavoriteTargetKind {
  Template = 'template',
  WorkspacePlugin = 'workspace_plugin'
}

/** All input for the `finishWorkflowRun` mutation. */
export type FinishWorkflowRunInput = {
  /**
   * An arbitrary string value with no semantic meaning. Will be included in the
   * payload verbatim. May be used to track mutations by the client.
   */
  clientMutationId?: InputMaybe<Scalars['String']['input']>;
  pCommitment?: InputMaybe<Scalars['String']['input']>;
  pEnvironmentId?: InputMaybe<Scalars['UUID']['input']>;
  pId?: InputMaybe<Scalars['UUID']['input']>;
  pStatus?: InputMaybe<WorkflowRunStatus>;
  pVerifiedSteps?: InputMaybe<Scalars['Int']['input']>;
};

export enum FollowUpAcceptanceOutcome {
  Accepted = 'ACCEPTED',
  AcceptedTaskRemoved = 'ACCEPTED_TASK_REMOVED',
  AlreadyAccepted = 'ALREADY_ACCEPTED',
  Dismissed = 'DISMISSED',
  FeatureDisabled = 'FEATURE_DISABLED',
  SourceChanged = 'SOURCE_CHANGED',
  SubjectNotLinked = 'SUBJECT_NOT_LINKED'
}

/**
 * A condition to be used against `GeneratedDocument` object types. All fields are
 * tested for equality and combined with a logical ‘and.’
 */
export type GeneratedDocumentCondition = {
  /** Checks for equality with the object’s `id` field. */
  id?: InputMaybe<Scalars['UUID']['input']>;
  /** Checks for equality with the object’s `outputDefinitionId` field. */
  outputDefinitionId?: InputMaybe<Scalars['UUID']['input']>;
  /** Checks for equality with the object’s `outputInstanceId` field. */
  outputInstanceId?: InputMaybe<Scalars['UUID']['input']>;
  /** Checks for equality with the object’s `workspaceId` field. */
  workspaceId?: InputMaybe<Scalars['UUID']['input']>;
};

/** Methods to use when ordering `GeneratedDocument`. */
export enum GeneratedDocumentOrderBy {
  IdAsc = 'ID_ASC',
  IdDesc = 'ID_DESC',
  Natural = 'NATURAL',
  OutputDefinitionIdAsc = 'OUTPUT_DEFINITION_ID_ASC',
  OutputDefinitionIdDesc = 'OUTPUT_DEFINITION_ID_DESC',
  OutputInstanceIdAsc = 'OUTPUT_INSTANCE_ID_ASC',
  OutputInstanceIdDesc = 'OUTPUT_INSTANCE_ID_DESC',
  PrimaryKeyAsc = 'PRIMARY_KEY_ASC',
  PrimaryKeyDesc = 'PRIMARY_KEY_DESC',
  WorkspaceIdAsc = 'WORKSPACE_ID_ASC',
  WorkspaceIdDesc = 'WORKSPACE_ID_DESC'
}

/** All input for the `grantWorkspaceIntegrationConsumer` mutation. */
export type GrantWorkspaceIntegrationConsumerInput = {
  /**
   * An arbitrary string value with no semantic meaning. Will be included in the
   * payload verbatim. May be used to track mutations by the client.
   */
  clientMutationId?: InputMaybe<Scalars['String']['input']>;
  pUserId?: InputMaybe<Scalars['UUID']['input']>;
  pWorkspaceIntegrationId?: InputMaybe<Scalars['UUID']['input']>;
};

/** All input for the `heartbeatIntegrationBinding` mutation. */
export type HeartbeatIntegrationBindingInput = {
  /**
   * An arbitrary string value with no semantic meaning. Will be included in the
   * payload verbatim. May be used to track mutations by the client.
   */
  clientMutationId?: InputMaybe<Scalars['String']['input']>;
  pIntegrationId?: InputMaybe<Scalars['UUID']['input']>;
};

/** All input for the `insertTemplateVersionFields` mutation. */
export type InsertTemplateVersionFieldsInput = {
  /**
   * An arbitrary string value with no semantic meaning. Will be included in the
   * payload verbatim. May be used to track mutations by the client.
   */
  clientMutationId?: InputMaybe<Scalars['String']['input']>;
  pFields?: InputMaybe<Scalars['JSON']['input']>;
  pTeamId?: InputMaybe<Scalars['UUID']['input']>;
  pTemplateVersionId?: InputMaybe<Scalars['UUID']['input']>;
};

/** All input for the `installWorkspacePlugin` mutation. */
export type InstallWorkspacePluginInput = {
  /**
   * An arbitrary string value with no semantic meaning. Will be included in the
   * payload verbatim. May be used to track mutations by the client.
   */
  clientMutationId?: InputMaybe<Scalars['String']['input']>;
  pPluginId: Scalars['UUID']['input'];
  pWorkspaceId: Scalars['UUID']['input'];
};

/** An input for mutations affecting `IntegrationHostConfigIntent` */
export type IntegrationHostConfigIntentInput = {
  adapterConfig?: InputMaybe<Scalars['JSON']['input']>;
  subjectImport?: InputMaybe<IntegrationSubjectImportConfigInput>;
  writeback?: InputMaybe<IntegrationWritebackConfigInput>;
};

/**
 * A condition to be used against `IntegrationInstallation` object types. All
 * fields are tested for equality and combined with a logical ‘and.’
 */
export type IntegrationInstallationCondition = {
  /** Checks for equality with the object’s `id` field. */
  id?: InputMaybe<Scalars['UUID']['input']>;
  /** Checks for equality with the object’s `teamId` field. */
  teamId?: InputMaybe<Scalars['UUID']['input']>;
};

/** Methods to use when ordering `IntegrationInstallation`. */
export enum IntegrationInstallationOrderBy {
  IdAsc = 'ID_ASC',
  IdDesc = 'ID_DESC',
  Natural = 'NATURAL',
  PrimaryKeyAsc = 'PRIMARY_KEY_ASC',
  PrimaryKeyDesc = 'PRIMARY_KEY_DESC',
  TeamIdAsc = 'TEAM_ID_ASC',
  TeamIdDesc = 'TEAM_ID_DESC'
}

/**
 * A condition to be used against `IntegrationLookupSource` object types. All
 * fields are tested for equality and combined with a logical ‘and.’
 */
export type IntegrationLookupSourceCondition = {
  /** Checks for equality with the object’s `id` field. */
  id?: InputMaybe<Scalars['UUID']['input']>;
  /** Checks for equality with the object’s `workspaceId` field. */
  workspaceId?: InputMaybe<Scalars['UUID']['input']>;
  /** Checks for equality with the object’s `workspaceIntegrationId` field. */
  workspaceIntegrationId?: InputMaybe<Scalars['UUID']['input']>;
};

/** Methods to use when ordering `IntegrationLookupSource`. */
export enum IntegrationLookupSourceOrderBy {
  IdAsc = 'ID_ASC',
  IdDesc = 'ID_DESC',
  Natural = 'NATURAL',
  PrimaryKeyAsc = 'PRIMARY_KEY_ASC',
  PrimaryKeyDesc = 'PRIMARY_KEY_DESC',
  WorkspaceIdAsc = 'WORKSPACE_ID_ASC',
  WorkspaceIdDesc = 'WORKSPACE_ID_DESC',
  WorkspaceIntegrationIdAsc = 'WORKSPACE_INTEGRATION_ID_ASC',
  WorkspaceIntegrationIdDesc = 'WORKSPACE_INTEGRATION_ID_DESC'
}

/**
 * A condition to be used against `IntegrationManifestRevision` object types. All
 * fields are tested for equality and combined with a logical ‘and.’
 */
export type IntegrationManifestRevisionCondition = {
  /** Checks for equality with the object’s `id` field. */
  id?: InputMaybe<Scalars['UUID']['input']>;
  /** Checks for equality with the object’s `teamId` field. */
  teamId?: InputMaybe<Scalars['UUID']['input']>;
};

/** Methods to use when ordering `IntegrationManifestRevision`. */
export enum IntegrationManifestRevisionOrderBy {
  IdAsc = 'ID_ASC',
  IdDesc = 'ID_DESC',
  Natural = 'NATURAL',
  PrimaryKeyAsc = 'PRIMARY_KEY_ASC',
  PrimaryKeyDesc = 'PRIMARY_KEY_DESC',
  TeamIdAsc = 'TEAM_ID_ASC',
  TeamIdDesc = 'TEAM_ID_DESC'
}

export enum IntegrationSettingsStatus {
  Available = 'available',
  Disabled = 'disabled',
  Invalid = 'invalid',
  Unavailable = 'unavailable',
  Unregistered = 'unregistered'
}

/** An input for mutations affecting `IntegrationSubjectImportConfig` */
export type IntegrationSubjectImportConfigInput = {
  enabled: Scalars['Boolean']['input'];
  lookaheadHours: Scalars['Int']['input'];
  pollIntervalMinutes: Scalars['Int']['input'];
};

/** An input for mutations affecting `IntegrationWritebackConfig` */
export type IntegrationWritebackConfigInput = {
  ownerKinds: Array<InputMaybe<ResourceKind>>;
};

/** All input for the `inviteTeamMember` mutation. */
export type InviteTeamMemberInput = {
  /**
   * An arbitrary string value with no semantic meaning. Will be included in the
   * payload verbatim. May be used to track mutations by the client.
   */
  clientMutationId?: InputMaybe<Scalars['String']['input']>;
  email?: InputMaybe<Scalars['String']['input']>;
  role?: InputMaybe<TeamMemberRole>;
  teamId?: InputMaybe<Scalars['UUID']['input']>;
};

/** All input for the `joinOnboardingWaitlist` mutation. */
export type JoinOnboardingWaitlistInput = {
  /**
   * An arbitrary string value with no semantic meaning. Will be included in the
   * payload verbatim. May be used to track mutations by the client.
   */
  clientMutationId?: InputMaybe<Scalars['String']['input']>;
  pConsentAccepted?: InputMaybe<Scalars['Boolean']['input']>;
  pConsentVersion?: InputMaybe<Scalars['String']['input']>;
  pExpectedUserId?: InputMaybe<Scalars['UUID']['input']>;
  pFieldId?: InputMaybe<Scalars['UUID']['input']>;
  pPracticeName?: InputMaybe<Scalars['String']['input']>;
  pRevision?: InputMaybe<Scalars['Int']['input']>;
  pSoftware?: InputMaybe<Scalars['String']['input']>;
};

/** All input for the `linkSessionSubject` mutation. */
export type LinkSessionSubjectInput = {
  /**
   * An arbitrary string value with no semantic meaning. Will be included in the
   * payload verbatim. May be used to track mutations by the client.
   */
  clientMutationId?: InputMaybe<Scalars['String']['input']>;
  sessionId?: InputMaybe<Scalars['UUID']['input']>;
  subjectId?: InputMaybe<Scalars['UUID']['input']>;
};

/** All input for the `linkSubjectSessions` mutation. */
export type LinkSubjectSessionsInput = {
  /**
   * An arbitrary string value with no semantic meaning. Will be included in the
   * payload verbatim. May be used to track mutations by the client.
   */
  clientMutationId?: InputMaybe<Scalars['String']['input']>;
  pSessionIds?: InputMaybe<Array<InputMaybe<Scalars['UUID']['input']>>>;
  pSubjectId?: InputMaybe<Scalars['UUID']['input']>;
};

/** All input for the `lockGeneratedDocumentOutput` mutation. */
export type LockGeneratedDocumentOutputInput = {
  /**
   * An arbitrary string value with no semantic meaning. Will be included in the
   * payload verbatim. May be used to track mutations by the client.
   */
  clientMutationId?: InputMaybe<Scalars['String']['input']>;
  pOutputInstanceId?: InputMaybe<Scalars['UUID']['input']>;
  pOwnerResourceId?: InputMaybe<Scalars['UUID']['input']>;
};

/** All input for the `markAllNotificationDeliveriesRead` mutation. */
export type MarkAllNotificationDeliveriesReadInput = {
  /**
   * An arbitrary string value with no semantic meaning. Will be included in the
   * payload verbatim. May be used to track mutations by the client.
   */
  clientMutationId?: InputMaybe<Scalars['String']['input']>;
  pTeamId?: InputMaybe<Scalars['UUID']['input']>;
};

/** All input for the `markNotificationDeliveriesRead` mutation. */
export type MarkNotificationDeliveriesReadInput = {
  /**
   * An arbitrary string value with no semantic meaning. Will be included in the
   * payload verbatim. May be used to track mutations by the client.
   */
  clientMutationId?: InputMaybe<Scalars['String']['input']>;
  pDeliveryIds?: InputMaybe<Array<InputMaybe<Scalars['UUID']['input']>>>;
};

/** All input for the `mergeSubjects` mutation. */
export type MergeSubjectsInput = {
  /**
   * An arbitrary string value with no semantic meaning. Will be included in the
   * payload verbatim. May be used to track mutations by the client.
   */
  clientMutationId?: InputMaybe<Scalars['String']['input']>;
  pExpectedPreviewToken?: InputMaybe<Scalars['String']['input']>;
  pSourceIds?: InputMaybe<Array<InputMaybe<Scalars['UUID']['input']>>>;
  pSurvivorId?: InputMaybe<Scalars['UUID']['input']>;
};

/**
 * A condition to be used against `NotificationCategory` object types. All fields
 * are tested for equality and combined with a logical ‘and.’
 */
export type NotificationCategoryCondition = {
  /** Checks for equality with the object’s `id` field. */
  id?: InputMaybe<Scalars['UUID']['input']>;
  /** Checks for equality with the object’s `key` field. */
  key?: InputMaybe<Scalars['String']['input']>;
};

/** Methods to use when ordering `NotificationCategory`. */
export enum NotificationCategoryOrderBy {
  IdAsc = 'ID_ASC',
  IdDesc = 'ID_DESC',
  KeyAsc = 'KEY_ASC',
  KeyDesc = 'KEY_DESC',
  Natural = 'NATURAL',
  PrimaryKeyAsc = 'PRIMARY_KEY_ASC',
  PrimaryKeyDesc = 'PRIMARY_KEY_DESC'
}

/**
 * A condition to be used against `NotificationDelivery` object types. All fields
 * are tested for equality and combined with a logical ‘and.’
 */
export type NotificationDeliveryCondition = {
  /** Checks for equality with the object’s `id` field. */
  id?: InputMaybe<Scalars['UUID']['input']>;
  /** Checks for equality with the object’s `notificationEventId` field. */
  notificationEventId?: InputMaybe<Scalars['UUID']['input']>;
};

/** Methods to use when ordering `NotificationDelivery`. */
export enum NotificationDeliveryOrderBy {
  IdAsc = 'ID_ASC',
  IdDesc = 'ID_DESC',
  Natural = 'NATURAL',
  NotificationEventIdAsc = 'NOTIFICATION_EVENT_ID_ASC',
  NotificationEventIdDesc = 'NOTIFICATION_EVENT_ID_DESC',
  PrimaryKeyAsc = 'PRIMARY_KEY_ASC',
  PrimaryKeyDesc = 'PRIMARY_KEY_DESC'
}

/**
 * A condition to be used against `NotificationEvent` object types. All fields are
 * tested for equality and combined with a logical ‘and.’
 */
export type NotificationEventCondition = {
  /** Checks for equality with the object’s `id` field. */
  id?: InputMaybe<Scalars['UUID']['input']>;
  /** Checks for equality with the object’s `kind` field. */
  kind?: InputMaybe<Scalars['String']['input']>;
  /** Checks for equality with the object’s `teamId` field. */
  teamId?: InputMaybe<Scalars['UUID']['input']>;
};

/** Methods to use when ordering `NotificationEvent`. */
export enum NotificationEventOrderBy {
  IdAsc = 'ID_ASC',
  IdDesc = 'ID_DESC',
  KindAsc = 'KIND_ASC',
  KindDesc = 'KIND_DESC',
  Natural = 'NATURAL',
  PrimaryKeyAsc = 'PRIMARY_KEY_ASC',
  PrimaryKeyDesc = 'PRIMARY_KEY_DESC',
  TeamIdAsc = 'TEAM_ID_ASC',
  TeamIdDesc = 'TEAM_ID_DESC'
}

/**
 * A condition to be used against `NotificationKind` object types. All fields are
 * tested for equality and combined with a logical ‘and.’
 */
export type NotificationKindCondition = {
  /** Checks for equality with the object’s `categoryKey` field. */
  categoryKey?: InputMaybe<Scalars['String']['input']>;
  /** Checks for equality with the object’s `id` field. */
  id?: InputMaybe<Scalars['UUID']['input']>;
  /** Checks for equality with the object’s `key` field. */
  key?: InputMaybe<Scalars['String']['input']>;
};

/** Methods to use when ordering `NotificationKind`. */
export enum NotificationKindOrderBy {
  CategoryKeyAsc = 'CATEGORY_KEY_ASC',
  CategoryKeyDesc = 'CATEGORY_KEY_DESC',
  IdAsc = 'ID_ASC',
  IdDesc = 'ID_DESC',
  KeyAsc = 'KEY_ASC',
  KeyDesc = 'KEY_DESC',
  Natural = 'NATURAL',
  PrimaryKeyAsc = 'PRIMARY_KEY_ASC',
  PrimaryKeyDesc = 'PRIMARY_KEY_DESC'
}

export enum OnboardingBilling {
  Monthly = 'monthly',
  Yearly = 'yearly'
}

/**
 * A condition to be used against `OnboardingExample` object types. All fields are
 * tested for equality and combined with a logical ‘and.’
 */
export type OnboardingExampleCondition = {
  /** Checks for equality with the object’s `id` field. */
  id?: InputMaybe<Scalars['UUID']['input']>;
  /** Checks for equality with the object’s `teamId` field. */
  teamId?: InputMaybe<Scalars['UUID']['input']>;
};

/** Methods to use when ordering `OnboardingExample`. */
export enum OnboardingExampleOrderBy {
  IdAsc = 'ID_ASC',
  IdDesc = 'ID_DESC',
  Natural = 'NATURAL',
  PrimaryKeyAsc = 'PRIMARY_KEY_ASC',
  PrimaryKeyDesc = 'PRIMARY_KEY_DESC',
  TeamIdAsc = 'TEAM_ID_ASC',
  TeamIdDesc = 'TEAM_ID_DESC'
}

export enum OnboardingFieldAccess {
  Signup = 'signup',
  Waitlist = 'waitlist'
}

/**
 * A condition to be used against `OnboardingField` object types. All fields are
 * tested for equality and combined with a logical ‘and.’
 */
export type OnboardingFieldCondition = {
  /** Checks for equality with the object’s `id` field. */
  id?: InputMaybe<Scalars['UUID']['input']>;
  /** Checks for equality with the object’s `key` field. */
  key?: InputMaybe<Scalars['String']['input']>;
};

/** Methods to use when ordering `OnboardingField`. */
export enum OnboardingFieldOrderBy {
  IdAsc = 'ID_ASC',
  IdDesc = 'ID_DESC',
  KeyAsc = 'KEY_ASC',
  KeyDesc = 'KEY_DESC',
  Natural = 'NATURAL',
  PrimaryKeyAsc = 'PRIMARY_KEY_ASC',
  PrimaryKeyDesc = 'PRIMARY_KEY_DESC'
}

/**
 * A condition to be used against `OnboardingPlan` object types. All fields are
 * tested for equality and combined with a logical ‘and.’
 */
export type OnboardingPlanCondition = {
  /** Checks for equality with the object’s `id` field. */
  id?: InputMaybe<Scalars['UUID']['input']>;
  /** Checks for equality with the object’s `key` field. */
  key?: InputMaybe<Scalars['String']['input']>;
};

/** Methods to use when ordering `OnboardingPlan`. */
export enum OnboardingPlanOrderBy {
  IdAsc = 'ID_ASC',
  IdDesc = 'ID_DESC',
  KeyAsc = 'KEY_ASC',
  KeyDesc = 'KEY_DESC',
  Natural = 'NATURAL',
  PrimaryKeyAsc = 'PRIMARY_KEY_ASC',
  PrimaryKeyDesc = 'PRIMARY_KEY_DESC'
}

export enum OnboardingStatus {
  Completed = 'completed',
  InProgress = 'in_progress',
  Waitlisted = 'waitlisted'
}

export enum OnboardingStep {
  Field = 'field',
  FirstRun = 'first_run',
  LettersSetup = 'letters_setup',
  NotesSetup = 'notes_setup',
  Plan = 'plan',
  Profession = 'profession',
  Profile = 'profile',
  Uses = 'uses',
  Waitlist = 'waitlist'
}

export enum OnboardingUse {
  Letters = 'letters',
  Notes = 'notes',
  Plugins = 'plugins',
  Records = 'records',
  Software = 'software',
  Workflows = 'workflows'
}

/**
 * A condition to be used against `OnboardingWaitlistEntry` object types. All
 * fields are tested for equality and combined with a logical ‘and.’
 */
export type OnboardingWaitlistEntryCondition = {
  /** Checks for equality with the object’s `fieldId` field. */
  fieldId?: InputMaybe<Scalars['UUID']['input']>;
  /** Checks for equality with the object’s `id` field. */
  id?: InputMaybe<Scalars['UUID']['input']>;
  /** Checks for equality with the object’s `onboardingId` field. */
  onboardingId?: InputMaybe<Scalars['UUID']['input']>;
  /** Checks for equality with the object’s `teamId` field. */
  teamId?: InputMaybe<Scalars['UUID']['input']>;
};

/** Methods to use when ordering `OnboardingWaitlistEntry`. */
export enum OnboardingWaitlistEntryOrderBy {
  FieldIdAsc = 'FIELD_ID_ASC',
  FieldIdDesc = 'FIELD_ID_DESC',
  IdAsc = 'ID_ASC',
  IdDesc = 'ID_DESC',
  Natural = 'NATURAL',
  OnboardingIdAsc = 'ONBOARDING_ID_ASC',
  OnboardingIdDesc = 'ONBOARDING_ID_DESC',
  PrimaryKeyAsc = 'PRIMARY_KEY_ASC',
  PrimaryKeyDesc = 'PRIMARY_KEY_DESC',
  TeamIdAsc = 'TEAM_ID_ASC',
  TeamIdDesc = 'TEAM_ID_DESC'
}

/**
 * A condition to be used against `OutputDefinition` object types. All fields are
 * tested for equality and combined with a logical ‘and.’
 */
export type OutputDefinitionCondition = {
  /** Checks for equality with the object’s `id` field. */
  id?: InputMaybe<Scalars['UUID']['input']>;
  /** Checks for equality with the object’s `teamId` field. */
  teamId?: InputMaybe<Scalars['UUID']['input']>;
};

export enum OutputDefinitionKind {
  PluginBuild = 'plugin_build',
  TemplateVersion = 'template_version'
}

/** Methods to use when ordering `OutputDefinition`. */
export enum OutputDefinitionOrderBy {
  IdAsc = 'ID_ASC',
  IdDesc = 'ID_DESC',
  Natural = 'NATURAL',
  PrimaryKeyAsc = 'PRIMARY_KEY_ASC',
  PrimaryKeyDesc = 'PRIMARY_KEY_DESC',
  TeamIdAsc = 'TEAM_ID_ASC',
  TeamIdDesc = 'TEAM_ID_DESC'
}

/**
 * A condition to be used against `OutputFeedback` object types. All fields are
 * tested for equality and combined with a logical ‘and.’
 */
export type OutputFeedbackCondition = {
  /** Checks for equality with the object’s `id` field. */
  id?: InputMaybe<Scalars['UUID']['input']>;
  /** Checks for equality with the object’s `outputDefinitionId` field. */
  outputDefinitionId?: InputMaybe<Scalars['UUID']['input']>;
  /** Checks for equality with the object’s `workspaceId` field. */
  workspaceId?: InputMaybe<Scalars['UUID']['input']>;
};

/** Methods to use when ordering `OutputFeedback`. */
export enum OutputFeedbackOrderBy {
  IdAsc = 'ID_ASC',
  IdDesc = 'ID_DESC',
  Natural = 'NATURAL',
  OutputDefinitionIdAsc = 'OUTPUT_DEFINITION_ID_ASC',
  OutputDefinitionIdDesc = 'OUTPUT_DEFINITION_ID_DESC',
  PrimaryKeyAsc = 'PRIMARY_KEY_ASC',
  PrimaryKeyDesc = 'PRIMARY_KEY_DESC',
  WorkspaceIdAsc = 'WORKSPACE_ID_ASC',
  WorkspaceIdDesc = 'WORKSPACE_ID_DESC'
}

export enum OutputFeedbackRating {
  Down = 'down',
  Up = 'up'
}

export enum OutputFeedbackReason {
  Accurate = 'accurate',
  Complete = 'complete',
  Inaccurate = 'inaccurate',
  Irrelevant = 'irrelevant',
  MissingInformation = 'missing_information',
  PoorFormatting = 'poor_formatting',
  SavedTime = 'saved_time',
  WellStructured = 'well_structured'
}

/**
 * A condition to be used against `PluginBuild` object types. All fields are tested
 * for equality and combined with a logical ‘and.’
 */
export type PluginBuildCondition = {
  /** Checks for equality with the object’s `createdAt` field. */
  createdAt?: InputMaybe<Scalars['Datetime']['input']>;
  /** Checks for equality with the object’s `id` field. */
  id?: InputMaybe<Scalars['UUID']['input']>;
  /** Checks for equality with the object’s `pluginId` field. */
  pluginId?: InputMaybe<Scalars['UUID']['input']>;
  /** Checks for equality with the object’s `teamId` field. */
  teamId?: InputMaybe<Scalars['UUID']['input']>;
  /** Checks for equality with the object’s `updatedAt` field. */
  updatedAt?: InputMaybe<Scalars['Datetime']['input']>;
  /** Checks for equality with the object’s `version` field. */
  version?: InputMaybe<Scalars['String']['input']>;
};

/** Methods to use when ordering `PluginBuild`. */
export enum PluginBuildOrderBy {
  CreatedAtAsc = 'CREATED_AT_ASC',
  CreatedAtDesc = 'CREATED_AT_DESC',
  IdAsc = 'ID_ASC',
  IdDesc = 'ID_DESC',
  Natural = 'NATURAL',
  PluginIdAsc = 'PLUGIN_ID_ASC',
  PluginIdDesc = 'PLUGIN_ID_DESC',
  PrimaryKeyAsc = 'PRIMARY_KEY_ASC',
  PrimaryKeyDesc = 'PRIMARY_KEY_DESC',
  TeamIdAsc = 'TEAM_ID_ASC',
  TeamIdDesc = 'TEAM_ID_DESC',
  UpdatedAtAsc = 'UPDATED_AT_ASC',
  UpdatedAtDesc = 'UPDATED_AT_DESC',
  VersionAsc = 'VERSION_ASC',
  VersionDesc = 'VERSION_DESC'
}

export enum PluginBuildStatus {
  Failed = 'failed',
  Processing = 'processing',
  Succeeded = 'succeeded'
}

/** A condition to be used against `Plugin` object types. All fields are tested for equality and combined with a logical ‘and.’ */
export type PluginCondition = {
  /** Checks for equality with the object’s `archivedAt` field. */
  archivedAt?: InputMaybe<Scalars['Datetime']['input']>;
  /** Checks for equality with the object’s `createdAt` field. */
  createdAt?: InputMaybe<Scalars['Datetime']['input']>;
  /** Checks for equality with the object’s `id` field. */
  id?: InputMaybe<Scalars['UUID']['input']>;
  /** Checks for equality with the object’s `name` field. */
  name?: InputMaybe<Scalars['String']['input']>;
  /** Checks for equality with the object’s `teamId` field. */
  teamId?: InputMaybe<Scalars['UUID']['input']>;
  /** Checks for equality with the object’s `updatedAt` field. */
  updatedAt?: InputMaybe<Scalars['Datetime']['input']>;
};

/** Methods to use when ordering `Plugin`. */
export enum PluginOrderBy {
  ArchivedAtAsc = 'ARCHIVED_AT_ASC',
  ArchivedAtDesc = 'ARCHIVED_AT_DESC',
  CreatedAtAsc = 'CREATED_AT_ASC',
  CreatedAtDesc = 'CREATED_AT_DESC',
  IdAsc = 'ID_ASC',
  IdDesc = 'ID_DESC',
  NameAsc = 'NAME_ASC',
  NameDesc = 'NAME_DESC',
  Natural = 'NATURAL',
  PrimaryKeyAsc = 'PRIMARY_KEY_ASC',
  PrimaryKeyDesc = 'PRIMARY_KEY_DESC',
  TeamIdAsc = 'TEAM_ID_ASC',
  TeamIdDesc = 'TEAM_ID_DESC',
  UpdatedAtAsc = 'UPDATED_AT_ASC',
  UpdatedAtDesc = 'UPDATED_AT_DESC'
}

/** All input for the `prepareWorkflowRun` mutation. */
export type PrepareWorkflowRunInput = {
  /**
   * An arbitrary string value with no semantic meaning. Will be included in the
   * payload verbatim. May be used to track mutations by the client.
   */
  clientMutationId?: InputMaybe<Scalars['String']['input']>;
  pCommitment?: InputMaybe<Scalars['String']['input']>;
  pEnvironmentId?: InputMaybe<Scalars['UUID']['input']>;
  pId?: InputMaybe<Scalars['UUID']['input']>;
  pSessionId?: InputMaybe<Scalars['UUID']['input']>;
  pVersionId?: InputMaybe<Scalars['UUID']['input']>;
};

/**
 * A condition to be used against `ProfileSignature` object types. All fields are
 * tested for equality and combined with a logical ‘and.’
 */
export type ProfileSignatureCondition = {
  /** Checks for equality with the object’s `id` field. */
  id?: InputMaybe<Scalars['UUID']['input']>;
  /** Checks for equality with the object’s `userProfileId` field. */
  userProfileId?: InputMaybe<Scalars['UUID']['input']>;
};

/** Methods to use when ordering `ProfileSignature`. */
export enum ProfileSignatureOrderBy {
  IdAsc = 'ID_ASC',
  IdDesc = 'ID_DESC',
  Natural = 'NATURAL',
  PrimaryKeyAsc = 'PRIMARY_KEY_ASC',
  PrimaryKeyDesc = 'PRIMARY_KEY_DESC',
  UserProfileIdAsc = 'USER_PROFILE_ID_ASC',
  UserProfileIdDesc = 'USER_PROFILE_ID_DESC'
}

/** All input for the `publishIntegrationManifest` mutation. */
export type PublishIntegrationManifestInput = {
  /**
   * An arbitrary string value with no semantic meaning. Will be included in the
   * payload verbatim. May be used to track mutations by the client.
   */
  clientMutationId?: InputMaybe<Scalars['String']['input']>;
  pExpectedInstallationRevision?: InputMaybe<Scalars['BigInt']['input']>;
  pInstallationId?: InputMaybe<Scalars['UUID']['input']>;
  pManifest?: InputMaybe<Scalars['JSON']['input']>;
};

/** All input for the `registerIntegrationBinding` mutation. */
export type RegisterIntegrationBindingInput = {
  /**
   * An arbitrary string value with no semantic meaning. Will be included in the
   * payload verbatim. May be used to track mutations by the client.
   */
  clientMutationId?: InputMaybe<Scalars['String']['input']>;
  pExpectedRevision?: InputMaybe<Scalars['BigInt']['input']>;
  pIntegrationId?: InputMaybe<Scalars['UUID']['input']>;
  pRegistration?: InputMaybe<Scalars['JSON']['input']>;
};

/** All input for the `registerWorkflowEnvironment` mutation. */
export type RegisterWorkflowEnvironmentInput = {
  /**
   * An arbitrary string value with no semantic meaning. Will be included in the
   * payload verbatim. May be used to track mutations by the client.
   */
  clientMutationId?: InputMaybe<Scalars['String']['input']>;
  pInstallationId?: InputMaybe<Scalars['UUID']['input']>;
  pWorkspaceId?: InputMaybe<Scalars['UUID']['input']>;
};

/** All input for the `removeDocumentReference` mutation. */
export type RemoveDocumentReferenceInput = {
  /**
   * An arbitrary string value with no semantic meaning. Will be included in the
   * payload verbatim. May be used to track mutations by the client.
   */
  clientMutationId?: InputMaybe<Scalars['String']['input']>;
  documentId?: InputMaybe<Scalars['UUID']['input']>;
  resourceId?: InputMaybe<Scalars['UUID']['input']>;
};

/** All input for the `removeExternalConnection` mutation. */
export type RemoveExternalConnectionInput = {
  /**
   * An arbitrary string value with no semantic meaning. Will be included in the
   * payload verbatim. May be used to track mutations by the client.
   */
  clientMutationId?: InputMaybe<Scalars['String']['input']>;
  pConnectionId?: InputMaybe<Scalars['UUID']['input']>;
  pExpectedGeneration?: InputMaybe<Scalars['BigInt']['input']>;
};

/** All input for the `removeResourceAccess` mutation. */
export type RemoveResourceAccessInput = {
  /**
   * An arbitrary string value with no semantic meaning. Will be included in the
   * payload verbatim. May be used to track mutations by the client.
   */
  clientMutationId?: InputMaybe<Scalars['String']['input']>;
  principalId?: InputMaybe<Scalars['UUID']['input']>;
  principalType?: InputMaybe<ResourceMemberPrincipalType>;
  resourceId?: InputMaybe<Scalars['UUID']['input']>;
  resourceType?: InputMaybe<AuthResourceType>;
};

/** All input for the `removeTeamMember` mutation. */
export type RemoveTeamMemberInput = {
  /**
   * An arbitrary string value with no semantic meaning. Will be included in the
   * payload verbatim. May be used to track mutations by the client.
   */
  clientMutationId?: InputMaybe<Scalars['String']['input']>;
  pTeamId: Scalars['UUID']['input'];
  pUserId: Scalars['UUID']['input'];
};

/** All input for the `removeWorkspaceCollectionTarget` mutation. */
export type RemoveWorkspaceCollectionTargetInput = {
  /**
   * An arbitrary string value with no semantic meaning. Will be included in the
   * payload verbatim. May be used to track mutations by the client.
   */
  clientMutationId?: InputMaybe<Scalars['String']['input']>;
  pId: Scalars['UUID']['input'];
};

/** All input for the `removeWorkspaceProfile` mutation. */
export type RemoveWorkspaceProfileInput = {
  /**
   * An arbitrary string value with no semantic meaning. Will be included in the
   * payload verbatim. May be used to track mutations by the client.
   */
  clientMutationId?: InputMaybe<Scalars['String']['input']>;
  pId: Scalars['UUID']['input'];
};

/** All input for the `renamePlugin` mutation. */
export type RenamePluginInput = {
  /**
   * An arbitrary string value with no semantic meaning. Will be included in the
   * payload verbatim. May be used to track mutations by the client.
   */
  clientMutationId?: InputMaybe<Scalars['String']['input']>;
  pName?: InputMaybe<Scalars['String']['input']>;
  pPluginId?: InputMaybe<Scalars['UUID']['input']>;
  pTeamId?: InputMaybe<Scalars['UUID']['input']>;
};

/** All input for the `renameTeam` mutation. */
export type RenameTeamInput = {
  /**
   * An arbitrary string value with no semantic meaning. Will be included in the
   * payload verbatim. May be used to track mutations by the client.
   */
  clientMutationId?: InputMaybe<Scalars['String']['input']>;
  pId?: InputMaybe<Scalars['UUID']['input']>;
  pName?: InputMaybe<Scalars['String']['input']>;
};

/** All input for the `renameWorkspace` mutation. */
export type RenameWorkspaceInput = {
  /**
   * An arbitrary string value with no semantic meaning. Will be included in the
   * payload verbatim. May be used to track mutations by the client.
   */
  clientMutationId?: InputMaybe<Scalars['String']['input']>;
  pId?: InputMaybe<Scalars['UUID']['input']>;
  pName?: InputMaybe<Scalars['String']['input']>;
};

/** All input for the `replacePersonalTemplateTags` mutation. */
export type ReplacePersonalTemplateTagsInput = {
  /**
   * An arbitrary string value with no semantic meaning. Will be included in the
   * payload verbatim. May be used to track mutations by the client.
   */
  clientMutationId?: InputMaybe<Scalars['String']['input']>;
  pTagNames?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  pTemplateId?: InputMaybe<Scalars['UUID']['input']>;
};

/** All input for the `replaceTemplateDestinationBindings` mutation. */
export type ReplaceTemplateDestinationBindingsInput = {
  bindings?: InputMaybe<Scalars['JSON']['input']>;
  /**
   * An arbitrary string value with no semantic meaning. Will be included in the
   * payload verbatim. May be used to track mutations by the client.
   */
  clientMutationId?: InputMaybe<Scalars['String']['input']>;
  expectedBindingIds?: InputMaybe<Scalars['JSON']['input']>;
  outputDefinitionId?: InputMaybe<Scalars['UUID']['input']>;
  workspaceId?: InputMaybe<Scalars['UUID']['input']>;
};

/** All input for the `requestWorkspaceSessionRefresh` mutation. */
export type RequestWorkspaceSessionRefreshInput = {
  /**
   * An arbitrary string value with no semantic meaning. Will be included in the
   * payload verbatim. May be used to track mutations by the client.
   */
  clientMutationId?: InputMaybe<Scalars['String']['input']>;
  pId: Scalars['UUID']['input'];
};

/**
 * A condition to be used against `Resource` object types. All fields are tested
 * for equality and combined with a logical ‘and.’
 */
export type ResourceCondition = {
  /** Checks for equality with the object’s `id` field. */
  id?: InputMaybe<Scalars['UUID']['input']>;
  /** Checks for equality with the object’s `workspaceId` field. */
  workspaceId?: InputMaybe<Scalars['UUID']['input']>;
};

export { ResourceKind };

export enum ResourceMemberPrincipalType {
  User = 'user',
  Workspace = 'workspace'
}

export enum ResourceMemberRelation {
  Admin = 'admin',
  Editor = 'editor',
  Owner = 'owner',
  Viewer = 'viewer'
}

/** Methods to use when ordering `Resource`. */
export enum ResourceOrderBy {
  IdAsc = 'ID_ASC',
  IdDesc = 'ID_DESC',
  Natural = 'NATURAL',
  PrimaryKeyAsc = 'PRIMARY_KEY_ASC',
  PrimaryKeyDesc = 'PRIMARY_KEY_DESC',
  WorkspaceIdAsc = 'WORKSPACE_ID_ASC',
  WorkspaceIdDesc = 'WORKSPACE_ID_DESC'
}

/**
 * A condition to be used against `ResourceTask` object types. All fields are
 * tested for equality and combined with a logical ‘and.’
 */
export type ResourceTaskCondition = {
  /** Checks for equality with the object’s `id` field. */
  id?: InputMaybe<Scalars['UUID']['input']>;
  /** Checks for equality with the object’s `workspaceId` field. */
  workspaceId?: InputMaybe<Scalars['UUID']['input']>;
};

/** Methods to use when ordering `ResourceTask`. */
export enum ResourceTaskOrderBy {
  IdAsc = 'ID_ASC',
  IdDesc = 'ID_DESC',
  Natural = 'NATURAL',
  PrimaryKeyAsc = 'PRIMARY_KEY_ASC',
  PrimaryKeyDesc = 'PRIMARY_KEY_DESC',
  WorkspaceIdAsc = 'WORKSPACE_ID_ASC',
  WorkspaceIdDesc = 'WORKSPACE_ID_DESC'
}

export enum ResourceTaskOrigin {
  Manual = 'manual',
  SessionFollowUp = 'session_follow_up'
}

/** All input for the `resumeWorkspaceSession` mutation. */
export type ResumeWorkspaceSessionInput = {
  /**
   * An arbitrary string value with no semantic meaning. Will be included in the
   * payload verbatim. May be used to track mutations by the client.
   */
  clientMutationId?: InputMaybe<Scalars['String']['input']>;
  sessionId?: InputMaybe<Scalars['UUID']['input']>;
};

/** All input for the `retryDocumentUpload` mutation. */
export type RetryDocumentUploadInput = {
  /**
   * An arbitrary string value with no semantic meaning. Will be included in the
   * payload verbatim. May be used to track mutations by the client.
   */
  clientMutationId?: InputMaybe<Scalars['String']['input']>;
  pUploadId?: InputMaybe<Scalars['UUID']['input']>;
};

/** All input for the `revokeWorkflowEnvironment` mutation. */
export type RevokeWorkflowEnvironmentInput = {
  /**
   * An arbitrary string value with no semantic meaning. Will be included in the
   * payload verbatim. May be used to track mutations by the client.
   */
  clientMutationId?: InputMaybe<Scalars['String']['input']>;
  pId?: InputMaybe<Scalars['UUID']['input']>;
};

/** All input for the `revokeWorkspaceIntegrationConsumer` mutation. */
export type RevokeWorkspaceIntegrationConsumerInput = {
  /**
   * An arbitrary string value with no semantic meaning. Will be included in the
   * payload verbatim. May be used to track mutations by the client.
   */
  clientMutationId?: InputMaybe<Scalars['String']['input']>;
  pUserId?: InputMaybe<Scalars['UUID']['input']>;
  pWorkspaceIntegrationId?: InputMaybe<Scalars['UUID']['input']>;
};

/** All input for the `saveAccountOnboarding` mutation. */
export type SaveAccountOnboardingInput = {
  /**
   * An arbitrary string value with no semantic meaning. Will be included in the
   * payload verbatim. May be used to track mutations by the client.
   */
  clientMutationId?: InputMaybe<Scalars['String']['input']>;
  pBilling?: InputMaybe<OnboardingBilling>;
  pFieldId?: InputMaybe<Scalars['UUID']['input']>;
  pHeardFrom?: InputMaybe<Scalars['String']['input']>;
  pName?: InputMaybe<Scalars['String']['input']>;
  pPlanId?: InputMaybe<Scalars['UUID']['input']>;
  pPracticeName?: InputMaybe<Scalars['String']['input']>;
  pPracticeState?: InputMaybe<Scalars['String']['input']>;
  pProfession?: InputMaybe<Scalars['String']['input']>;
  pRevision?: InputMaybe<Scalars['Int']['input']>;
  pSoftware?: InputMaybe<Scalars['String']['input']>;
  pStep?: InputMaybe<OnboardingStep>;
  pUpdatesOptIn?: InputMaybe<Scalars['Boolean']['input']>;
  pUses?: InputMaybe<Array<InputMaybe<OnboardingUse>>>;
};

/** All input for the `saveTeamRetentionSettings` mutation. */
export type SaveTeamRetentionSettingsInput = {
  /**
   * An arbitrary string value with no semantic meaning. Will be included in the
   * payload verbatim. May be used to track mutations by the client.
   */
  clientMutationId?: InputMaybe<Scalars['String']['input']>;
  expectedRevision?: InputMaybe<Scalars['BigInt']['input']>;
  sessionDays?: InputMaybe<Scalars['Int']['input']>;
  sessionFloorDays?: InputMaybe<Scalars['Int']['input']>;
  subjectDays?: InputMaybe<Scalars['Int']['input']>;
  subjectFloorDays?: InputMaybe<Scalars['Int']['input']>;
  teamId?: InputMaybe<Scalars['UUID']['input']>;
};

/** All input for the `saveTemplateVersion` mutation. */
export type SaveTemplateVersionInput = {
  /**
   * An arbitrary string value with no semantic meaning. Will be included in the
   * payload verbatim. May be used to track mutations by the client.
   */
  clientMutationId?: InputMaybe<Scalars['String']['input']>;
  pAssetId?: InputMaybe<Scalars['UUID']['input']>;
  pBasedOnVersionId?: InputMaybe<Scalars['UUID']['input']>;
  pContext?: InputMaybe<Scalars['String']['input']>;
  pDestinationBindings?: InputMaybe<Scalars['JSON']['input']>;
  pDestinationWorkspaceId?: InputMaybe<Scalars['UUID']['input']>;
  pExpectedCurrentVersionId?: InputMaybe<Scalars['UUID']['input']>;
  pExpectedDestinationBindingIds?: InputMaybe<Scalars['JSON']['input']>;
  pFields?: InputMaybe<Scalars['JSON']['input']>;
  pName?: InputMaybe<Scalars['String']['input']>;
  pNameOrigin?: InputMaybe<Scalars['String']['input']>;
  pOrigin?: InputMaybe<Scalars['String']['input']>;
  pRuntimeConfig?: InputMaybe<Scalars['JSON']['input']>;
  pSource?: InputMaybe<Scalars['String']['input']>;
  pTemplateId?: InputMaybe<Scalars['UUID']['input']>;
};

/** All input for the `saveUserProfile` mutation. */
export type SaveUserProfileInput = {
  /**
   * An arbitrary string value with no semantic meaning. Will be included in the
   * payload verbatim. May be used to track mutations by the client.
   */
  clientMutationId?: InputMaybe<Scalars['String']['input']>;
  pConfigurationId?: InputMaybe<Scalars['UUID']['input']>;
  pFieldValues?: InputMaybe<Scalars['JSON']['input']>;
  pId?: InputMaybe<Scalars['UUID']['input']>;
  pIncludeInGenerationContext?: InputMaybe<Scalars['Boolean']['input']>;
  pName?: InputMaybe<Scalars['String']['input']>;
  pSignatureImage?: InputMaybe<Scalars['String']['input']>;
};

/** All input for the `saveUserShortcutSettings` mutation. */
export type SaveUserShortcutSettingsInput = {
  /**
   * An arbitrary string value with no semantic meaning. Will be included in the
   * payload verbatim. May be used to track mutations by the client.
   */
  clientMutationId?: InputMaybe<Scalars['String']['input']>;
  pAddOutput?: InputMaybe<Scalars['String']['input']>;
  pExpectedRevision?: InputMaybe<Scalars['BigInt']['input']>;
  pExpectedUserId?: InputMaybe<Scalars['UUID']['input']>;
  pFavorites?: InputMaybe<Array<InputMaybe<UserFavoriteInputRecordInput>>>;
  pToggleRecording?: InputMaybe<Scalars['String']['input']>;
};

/** All input for the `saveWorkspaceSuggestionRule` mutation. */
export type SaveWorkspaceSuggestionRuleInput = {
  /**
   * An arbitrary string value with no semantic meaning. Will be included in the
   * payload verbatim. May be used to track mutations by the client.
   */
  clientMutationId?: InputMaybe<Scalars['String']['input']>;
  enabled?: InputMaybe<Scalars['Boolean']['input']>;
  expectedRevision?: InputMaybe<Scalars['BigInt']['input']>;
  ruleId?: InputMaybe<Scalars['UUID']['input']>;
  signals?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  targetId?: InputMaybe<Scalars['UUID']['input']>;
  targetKind?: InputMaybe<SuggestionTargetKind>;
  workspaceId?: InputMaybe<Scalars['UUID']['input']>;
};

/**
 * A condition to be used against `SessionFollowUpCheck` object types. All fields
 * are tested for equality and combined with a logical ‘and.’
 */
export type SessionFollowUpCheckCondition = {
  /** Checks for equality with the object’s `id` field. */
  id?: InputMaybe<Scalars['UUID']['input']>;
  /** Checks for equality with the object’s `sessionId` field. */
  sessionId?: InputMaybe<Scalars['UUID']['input']>;
  /** Checks for equality with the object’s `workspaceId` field. */
  workspaceId?: InputMaybe<Scalars['UUID']['input']>;
};

/** Methods to use when ordering `SessionFollowUpCheck`. */
export enum SessionFollowUpCheckOrderBy {
  IdAsc = 'ID_ASC',
  IdDesc = 'ID_DESC',
  Natural = 'NATURAL',
  PrimaryKeyAsc = 'PRIMARY_KEY_ASC',
  PrimaryKeyDesc = 'PRIMARY_KEY_DESC',
  SessionIdAsc = 'SESSION_ID_ASC',
  SessionIdDesc = 'SESSION_ID_DESC',
  WorkspaceIdAsc = 'WORKSPACE_ID_ASC',
  WorkspaceIdDesc = 'WORKSPACE_ID_DESC'
}

export enum SessionFollowUpCheckStatus {
  Completed = 'completed',
  Failed = 'failed',
  Pending = 'pending'
}

/**
 * A condition to be used against `SessionFollowUp` object types. All fields are
 * tested for equality and combined with a logical ‘and.’
 */
export type SessionFollowUpCondition = {
  /** Checks for equality with the object’s `checkId` field. */
  checkId?: InputMaybe<Scalars['UUID']['input']>;
  /** Checks for equality with the object’s `id` field. */
  id?: InputMaybe<Scalars['UUID']['input']>;
  /** Checks for equality with the object’s `workspaceId` field. */
  workspaceId?: InputMaybe<Scalars['UUID']['input']>;
};

export enum SessionFollowUpDisposition {
  Accepted = 'accepted',
  Dismissed = 'dismissed',
  Pending = 'pending'
}

export enum SessionFollowUpFailure {
  ExtractionFailed = 'extraction_failed',
  FeatureDisabled = 'feature_disabled',
  InvalidOutput = 'invalid_output',
  SourceChanged = 'source_changed',
  TranscriptUnavailable = 'transcript_unavailable'
}

/** Methods to use when ordering `SessionFollowUp`. */
export enum SessionFollowUpOrderBy {
  CheckIdAsc = 'CHECK_ID_ASC',
  CheckIdDesc = 'CHECK_ID_DESC',
  IdAsc = 'ID_ASC',
  IdDesc = 'ID_DESC',
  Natural = 'NATURAL',
  PrimaryKeyAsc = 'PRIMARY_KEY_ASC',
  PrimaryKeyDesc = 'PRIMARY_KEY_DESC',
  WorkspaceIdAsc = 'WORKSPACE_ID_ASC',
  WorkspaceIdDesc = 'WORKSPACE_ID_DESC'
}

/**
 * A condition to be used against `SessionSubject` object types. All fields are
 * tested for equality and combined with a logical ‘and.’
 */
export type SessionSubjectCondition = {
  /** Checks for equality with the object’s `workspaceId` field. */
  workspaceId?: InputMaybe<Scalars['UUID']['input']>;
};

/** Methods to use when ordering `SessionSubject`. */
export enum SessionSubjectOrderBy {
  Natural = 'NATURAL',
  PrimaryKeyAsc = 'PRIMARY_KEY_ASC',
  PrimaryKeyDesc = 'PRIMARY_KEY_DESC',
  WorkspaceIdAsc = 'WORKSPACE_ID_ASC',
  WorkspaceIdDesc = 'WORKSPACE_ID_DESC'
}

export enum SessionTitleOrigin {
  Derived = 'derived',
  User = 'user'
}

/** All input for the `setDefaultWorkspace` mutation. */
export type SetDefaultWorkspaceInput = {
  /**
   * An arbitrary string value with no semantic meaning. Will be included in the
   * payload verbatim. May be used to track mutations by the client.
   */
  clientMutationId?: InputMaybe<Scalars['String']['input']>;
  pWorkspaceId?: InputMaybe<Scalars['UUID']['input']>;
};

/** All input for the `setIntegrationEnabled` mutation. */
export type SetIntegrationEnabledInput = {
  /**
   * An arbitrary string value with no semantic meaning. Will be included in the
   * payload verbatim. May be used to track mutations by the client.
   */
  clientMutationId?: InputMaybe<Scalars['String']['input']>;
  pEnabled?: InputMaybe<Scalars['Boolean']['input']>;
  pExpectedRevision?: InputMaybe<Scalars['BigInt']['input']>;
  pIntegrationId?: InputMaybe<Scalars['UUID']['input']>;
};

/** All input for the `setNotificationPreference` mutation. */
export type SetNotificationPreferenceInput = {
  /**
   * An arbitrary string value with no semantic meaning. Will be included in the
   * payload verbatim. May be used to track mutations by the client.
   */
  clientMutationId?: InputMaybe<Scalars['String']['input']>;
  pCategory?: InputMaybe<Scalars['String']['input']>;
  pEnabled?: InputMaybe<Scalars['Boolean']['input']>;
  pTeamId?: InputMaybe<Scalars['UUID']['input']>;
};

/** All input for the `setRecordingConsentReminder` mutation. */
export type SetRecordingConsentReminderInput = {
  /**
   * An arbitrary string value with no semantic meaning. Will be included in the
   * payload verbatim. May be used to track mutations by the client.
   */
  clientMutationId?: InputMaybe<Scalars['String']['input']>;
  pEnabled?: InputMaybe<Scalars['Boolean']['input']>;
  pExpectedUserId?: InputMaybe<Scalars['UUID']['input']>;
};

/** All input for the `setResourceAccess` mutation. */
export type SetResourceAccessInput = {
  /**
   * An arbitrary string value with no semantic meaning. Will be included in the
   * payload verbatim. May be used to track mutations by the client.
   */
  clientMutationId?: InputMaybe<Scalars['String']['input']>;
  email?: InputMaybe<Scalars['String']['input']>;
  principalId?: InputMaybe<Scalars['UUID']['input']>;
  principalType?: InputMaybe<ResourceMemberPrincipalType>;
  relation?: InputMaybe<ResourceMemberRelation>;
  resourceId?: InputMaybe<Scalars['UUID']['input']>;
  resourceType?: InputMaybe<AuthResourceType>;
};

/** All input for the `setTeamMemberRole` mutation. */
export type SetTeamMemberRoleInput = {
  /**
   * An arbitrary string value with no semantic meaning. Will be included in the
   * payload verbatim. May be used to track mutations by the client.
   */
  clientMutationId?: InputMaybe<Scalars['String']['input']>;
  pRole?: InputMaybe<Scalars['String']['input']>;
  pTeamId?: InputMaybe<Scalars['UUID']['input']>;
  pUserId?: InputMaybe<Scalars['UUID']['input']>;
};

/** All input for the `setTemplateDestinationBinding` mutation. */
export type SetTemplateDestinationBindingInput = {
  /**
   * An arbitrary string value with no semantic meaning. Will be included in the
   * payload verbatim. May be used to track mutations by the client.
   */
  clientMutationId?: InputMaybe<Scalars['String']['input']>;
  deliveryTupleId?: InputMaybe<Scalars['UUID']['input']>;
  destinationId?: InputMaybe<Scalars['UUID']['input']>;
  outputDefinitionId?: InputMaybe<Scalars['UUID']['input']>;
  workspaceId?: InputMaybe<Scalars['UUID']['input']>;
};

/** All input for the `setWorkspaceCollectionDetails` mutation. */
export type SetWorkspaceCollectionDetailsInput = {
  /**
   * An arbitrary string value with no semantic meaning. Will be included in the
   * payload verbatim. May be used to track mutations by the client.
   */
  clientMutationId?: InputMaybe<Scalars['String']['input']>;
  pContextHints?: InputMaybe<Array<InputMaybe<Scalars['String']['input']>>>;
  pDescription?: InputMaybe<Scalars['String']['input']>;
  pId?: InputMaybe<Scalars['UUID']['input']>;
  pName?: InputMaybe<Scalars['String']['input']>;
};

/** All input for the `setWorkspaceConfiguration` mutation. */
export type SetWorkspaceConfigurationInput = {
  /**
   * An arbitrary string value with no semantic meaning. Will be included in the
   * payload verbatim. May be used to track mutations by the client.
   */
  clientMutationId?: InputMaybe<Scalars['String']['input']>;
  pConfigurationId?: InputMaybe<Scalars['UUID']['input']>;
  pExpectedConfigurationId?: InputMaybe<Scalars['UUID']['input']>;
  pWorkspaceId?: InputMaybe<Scalars['UUID']['input']>;
};

/** All input for the `setWorkspaceContext` mutation. */
export type SetWorkspaceContextInput = {
  /**
   * An arbitrary string value with no semantic meaning. Will be included in the
   * payload verbatim. May be used to track mutations by the client.
   */
  clientMutationId?: InputMaybe<Scalars['String']['input']>;
  pContext?: InputMaybe<Scalars['String']['input']>;
  pId?: InputMaybe<Scalars['UUID']['input']>;
};

/** All input for the `setWorkspaceSessionContext` mutation. */
export type SetWorkspaceSessionContextInput = {
  /**
   * An arbitrary string value with no semantic meaning. Will be included in the
   * payload verbatim. May be used to track mutations by the client.
   */
  clientMutationId?: InputMaybe<Scalars['String']['input']>;
  context?: InputMaybe<Scalars['String']['input']>;
  workspaceSessionId?: InputMaybe<Scalars['UUID']['input']>;
};

/** All input for the `setWorkspaceSessionFollowUps` mutation. */
export type SetWorkspaceSessionFollowUpsInput = {
  /**
   * An arbitrary string value with no semantic meaning. Will be included in the
   * payload verbatim. May be used to track mutations by the client.
   */
  clientMutationId?: InputMaybe<Scalars['String']['input']>;
  pEnabled?: InputMaybe<Scalars['Boolean']['input']>;
  pExpectedRevision?: InputMaybe<Scalars['BigInt']['input']>;
  pWorkspaceId?: InputMaybe<Scalars['UUID']['input']>;
};

/** All input for the `setWorkspaceSessionInputOverrides` mutation. */
export type SetWorkspaceSessionInputOverridesInput = {
  /**
   * An arbitrary string value with no semantic meaning. Will be included in the
   * payload verbatim. May be used to track mutations by the client.
   */
  clientMutationId?: InputMaybe<Scalars['String']['input']>;
  expectedRevision?: InputMaybe<Scalars['String']['input']>;
  inputOverrides?: InputMaybe<Scalars['JSON']['input']>;
  workspaceSessionId?: InputMaybe<Scalars['UUID']['input']>;
};

/** All input for the `setWorkspaceSessionRetentionPolicy` mutation. */
export type SetWorkspaceSessionRetentionPolicyInput = {
  /**
   * An arbitrary string value with no semantic meaning. Will be included in the
   * payload verbatim. May be used to track mutations by the client.
   */
  clientMutationId?: InputMaybe<Scalars['String']['input']>;
  expectedParentRevision?: InputMaybe<Scalars['BigInt']['input']>;
  expectedRevision?: InputMaybe<Scalars['BigInt']['input']>;
  overridePresent?: InputMaybe<Scalars['Boolean']['input']>;
  retentionDays?: InputMaybe<Scalars['Int']['input']>;
  workspaceId?: InputMaybe<Scalars['UUID']['input']>;
};

/** All input for the `setWorkspaceSessionTitle` mutation. */
export type SetWorkspaceSessionTitleInput = {
  /**
   * An arbitrary string value with no semantic meaning. Will be included in the
   * payload verbatim. May be used to track mutations by the client.
   */
  clientMutationId?: InputMaybe<Scalars['String']['input']>;
  title?: InputMaybe<Scalars['String']['input']>;
  workspaceSessionId?: InputMaybe<Scalars['UUID']['input']>;
};

/** All input for the `setWorkspaceSessionValues` mutation. */
export type SetWorkspaceSessionValuesInput = {
  /**
   * An arbitrary string value with no semantic meaning. Will be included in the
   * payload verbatim. May be used to track mutations by the client.
   */
  clientMutationId?: InputMaybe<Scalars['String']['input']>;
  values?: InputMaybe<Scalars['JSON']['input']>;
  workspaceSessionId?: InputMaybe<Scalars['UUID']['input']>;
};

/** All input for the `setWorkspaceSubjectRetentionPolicy` mutation. */
export type SetWorkspaceSubjectRetentionPolicyInput = {
  /**
   * An arbitrary string value with no semantic meaning. Will be included in the
   * payload verbatim. May be used to track mutations by the client.
   */
  clientMutationId?: InputMaybe<Scalars['String']['input']>;
  expectedParentRevision?: InputMaybe<Scalars['BigInt']['input']>;
  expectedRevision?: InputMaybe<Scalars['BigInt']['input']>;
  overridePresent?: InputMaybe<Scalars['Boolean']['input']>;
  retentionDays?: InputMaybe<Scalars['Int']['input']>;
  workspaceId?: InputMaybe<Scalars['UUID']['input']>;
};

/** All input for the `setWorkspaceTemplateDestinationBinding` mutation. */
export type SetWorkspaceTemplateDestinationBindingInput = {
  /**
   * An arbitrary string value with no semantic meaning. Will be included in the
   * payload verbatim. May be used to track mutations by the client.
   */
  clientMutationId?: InputMaybe<Scalars['String']['input']>;
  pDeliveryTupleId?: InputMaybe<Scalars['UUID']['input']>;
  pDestinationId?: InputMaybe<Scalars['UUID']['input']>;
  pOutputDefinitionId?: InputMaybe<Scalars['UUID']['input']>;
  pWorkspaceId?: InputMaybe<Scalars['UUID']['input']>;
};

/** All input for the `setWorkspaceWebhookEnabled` mutation. */
export type SetWorkspaceWebhookEnabledInput = {
  /**
   * An arbitrary string value with no semantic meaning. Will be included in the
   * payload verbatim. May be used to track mutations by the client.
   */
  clientMutationId?: InputMaybe<Scalars['String']['input']>;
  pEnabled: Scalars['Boolean']['input'];
  pId: Scalars['UUID']['input'];
};

/** All input for the `setWorkspaceWebhook` mutation. */
export type SetWorkspaceWebhookInput = {
  /**
   * An arbitrary string value with no semantic meaning. Will be included in the
   * payload verbatim. May be used to track mutations by the client.
   */
  clientMutationId?: InputMaybe<Scalars['String']['input']>;
  pEnabled?: InputMaybe<Scalars['Boolean']['input']>;
  pId?: InputMaybe<Scalars['UUID']['input']>;
  pName?: InputMaybe<Scalars['String']['input']>;
  pType?: InputMaybe<WebhookType>;
  pUrl?: InputMaybe<Scalars['String']['input']>;
};

export enum SettingsSaveOutcome {
  Conflict = 'conflict',
  Saved = 'saved',
  Unchanged = 'unchanged'
}

export enum StripeSubscriptionStatus {
  Active = 'active',
  Canceled = 'canceled',
  Inactive = 'inactive',
  Incomplete = 'incomplete',
  PastDue = 'past_due',
  Paused = 'paused',
  Trialing = 'trialing',
  Unpaid = 'unpaid'
}

export enum SubjectImportErrorCode {
  InvalidValues = 'INVALID_VALUES',
  SubjectUnavailable = 'SUBJECT_UNAVAILABLE'
}

export enum SubjectMergeBlocker {
  ActiveDelivery = 'ACTIVE_DELIVERY',
  ActiveUpload = 'ACTIVE_UPLOAD'
}

/** Methods to use when ordering `Subject`. */
export enum SubjectOrderBy {
  IdAsc = 'ID_ASC',
  IdDesc = 'ID_DESC',
  Natural = 'NATURAL',
  PrimaryKeyAsc = 'PRIMARY_KEY_ASC',
  PrimaryKeyDesc = 'PRIMARY_KEY_DESC',
  WorkspaceIdAsc = 'WORKSPACE_ID_ASC',
  WorkspaceIdDesc = 'WORKSPACE_ID_DESC'
}

export type SubjectSearchInput = {
  fieldKey?: InputMaybe<Scalars['String']['input']>;
  value: Scalars['String']['input'];
};

export enum SubjectSort {
  CreatedAtAsc = 'CREATED_AT_ASC',
  CreatedAtDesc = 'CREATED_AT_DESC',
  IdAsc = 'ID_ASC',
  IdDesc = 'ID_DESC',
  RecencyAsc = 'RECENCY_ASC',
  RecencyDesc = 'RECENCY_DESC',
  UpdatedAtAsc = 'UPDATED_AT_ASC',
  UpdatedAtDesc = 'UPDATED_AT_DESC'
}

export enum SuggestionApplicationErrorCode {
  ApplicationIdConflict = 'application_id_conflict',
  Forbidden = 'forbidden',
  InvalidInput = 'invalid_input',
  NotFound = 'not_found',
  RevisionConflict = 'revision_conflict',
  RuleDisabled = 'rule_disabled',
  TargetDrift = 'target_drift',
  TargetUnavailable = 'target_unavailable'
}

export enum SuggestionAvailability {
  Available = 'available',
  Unavailable = 'unavailable'
}

export type SuggestionOutputApplicationInput = {
  documentId: Scalars['UUID']['input'];
  outputDefinitionId: Scalars['UUID']['input'];
  outputInstanceId: Scalars['UUID']['input'];
  parameterValues: Scalars['JSON']['input'];
  position: Scalars['Int']['input'];
};

export enum SuggestionParameterDefinitionSource {
  PluginBuild = 'plugin_build',
  TemplateVersion = 'template_version'
}

export enum SuggestionRuleErrorCode {
  Forbidden = 'forbidden',
  InvalidInput = 'invalid_input',
  NotFound = 'not_found',
  RevisionConflict = 'revision_conflict',
  TargetUnavailable = 'target_unavailable'
}

export enum SuggestionTargetKind {
  PluginBuild = 'plugin_build',
  Template = 'template',
  TemplateSet = 'template_set'
}

export enum TaskDirectorySort {
  DueAsc = 'DUE_ASC',
  DueDesc = 'DUE_DESC',
  Newest = 'NEWEST',
  Oldest = 'OLDEST',
  TitleAsc = 'TITLE_ASC',
  TitleDesc = 'TITLE_DESC'
}

export enum TaskDirectoryStatus {
  All = 'ALL',
  Completed = 'COMPLETED',
  Open = 'OPEN',
  Overdue = 'OVERDUE'
}

/** A condition to be used against `Team` object types. All fields are tested for equality and combined with a logical ‘and.’ */
export type TeamCondition = {
  /** Checks for equality with the object’s `id` field. */
  id?: InputMaybe<Scalars['UUID']['input']>;
};

/**
 * A condition to be used against `TeamMember` object types. All fields are tested
 * for equality and combined with a logical ‘and.’
 */
export type TeamMemberCondition = {
  /** Checks for equality with the object’s `teamId` field. */
  teamId?: InputMaybe<Scalars['UUID']['input']>;
  /** Checks for equality with the object’s `userId` field. */
  userId?: InputMaybe<Scalars['UUID']['input']>;
};

/** Methods to use when ordering `TeamMember`. */
export enum TeamMemberOrderBy {
  Natural = 'NATURAL',
  PrimaryKeyAsc = 'PRIMARY_KEY_ASC',
  PrimaryKeyDesc = 'PRIMARY_KEY_DESC',
  TeamIdAsc = 'TEAM_ID_ASC',
  TeamIdDesc = 'TEAM_ID_DESC',
  UserIdAsc = 'USER_ID_ASC',
  UserIdDesc = 'USER_ID_DESC'
}

export enum TeamMemberRole {
  Admin = 'admin',
  Member = 'member'
}

/** Methods to use when ordering `Team`. */
export enum TeamOrderBy {
  IdAsc = 'ID_ASC',
  IdDesc = 'ID_DESC',
  Natural = 'NATURAL',
  PrimaryKeyAsc = 'PRIMARY_KEY_ASC',
  PrimaryKeyDesc = 'PRIMARY_KEY_DESC'
}

/**
 * A condition to be used against `TeamSetting` object types. All fields are tested
 * for equality and combined with a logical ‘and.’
 */
export type TeamSettingCondition = {
  /** Checks for equality with the object’s `id` field. */
  id?: InputMaybe<Scalars['UUID']['input']>;
  /** Checks for equality with the object’s `teamId` field. */
  teamId?: InputMaybe<Scalars['UUID']['input']>;
};

/** Methods to use when ordering `TeamSetting`. */
export enum TeamSettingOrderBy {
  IdAsc = 'ID_ASC',
  IdDesc = 'ID_DESC',
  Natural = 'NATURAL',
  PrimaryKeyAsc = 'PRIMARY_KEY_ASC',
  PrimaryKeyDesc = 'PRIMARY_KEY_DESC',
  TeamIdAsc = 'TEAM_ID_ASC',
  TeamIdDesc = 'TEAM_ID_DESC'
}

/**
 * A condition to be used against `TemplateAsset` object types. All fields are
 * tested for equality and combined with a logical ‘and.’
 */
export type TemplateAssetCondition = {
  /** Checks for equality with the object’s `id` field. */
  id?: InputMaybe<Scalars['UUID']['input']>;
  /** Checks for equality with the object’s `objectKey` field. */
  objectKey?: InputMaybe<Scalars['String']['input']>;
};

/** Methods to use when ordering `TemplateAsset`. */
export enum TemplateAssetOrderBy {
  IdAsc = 'ID_ASC',
  IdDesc = 'ID_DESC',
  Natural = 'NATURAL',
  ObjectKeyAsc = 'OBJECT_KEY_ASC',
  ObjectKeyDesc = 'OBJECT_KEY_DESC',
  PrimaryKeyAsc = 'PRIMARY_KEY_ASC',
  PrimaryKeyDesc = 'PRIMARY_KEY_DESC'
}

export enum TemplateAssetStatus {
  Failed = 'failed',
  Pending = 'pending',
  Ready = 'ready'
}

/**
 * A condition to be used against `TemplateAssetUpload` object types. All fields
 * are tested for equality and combined with a logical ‘and.’
 */
export type TemplateAssetUploadCondition = {
  /** Checks for equality with the object’s `id` field. */
  id?: InputMaybe<Scalars['UUID']['input']>;
  /** Checks for equality with the object’s `objectKey` field. */
  objectKey?: InputMaybe<Scalars['String']['input']>;
  /** Checks for equality with the object’s `purpose` field. */
  purpose?: InputMaybe<Scalars['String']['input']>;
  /** Checks for equality with the object’s `teamId` field. */
  teamId?: InputMaybe<Scalars['UUID']['input']>;
};

/** Methods to use when ordering `TemplateAssetUpload`. */
export enum TemplateAssetUploadOrderBy {
  CreatedAtAsc = 'CREATED_AT_ASC',
  CreatedAtDesc = 'CREATED_AT_DESC',
  IdAsc = 'ID_ASC',
  IdDesc = 'ID_DESC',
  Natural = 'NATURAL',
  ObjectKeyAsc = 'OBJECT_KEY_ASC',
  ObjectKeyDesc = 'OBJECT_KEY_DESC',
  PrimaryKeyAsc = 'PRIMARY_KEY_ASC',
  PrimaryKeyDesc = 'PRIMARY_KEY_DESC'
}

export enum TemplateAssetUploadStatus {
  Expired = 'expired',
  Failed = 'failed',
  Pending = 'pending',
  Processing = 'processing',
  Succeeded = 'succeeded'
}

/**
 * A condition to be used against `Template` object types. All fields are tested
 * for equality and combined with a logical ‘and.’
 */
export type TemplateCondition = {
  /** Checks for equality with the object’s `archivedAt` field. */
  archivedAt?: InputMaybe<Scalars['Datetime']['input']>;
  /** Checks for equality with the object’s `createdAt` field. */
  createdAt?: InputMaybe<Scalars['Datetime']['input']>;
  /** Checks for equality with the object’s `id` field. */
  id?: InputMaybe<Scalars['UUID']['input']>;
  /** Checks for equality with the object’s `teamId` field. */
  teamId?: InputMaybe<Scalars['UUID']['input']>;
  /** Checks for equality with the object’s `type` field. */
  type?: InputMaybe<Scalars['String']['input']>;
  /** Checks for equality with the object’s `updatedAt` field. */
  updatedAt?: InputMaybe<Scalars['Datetime']['input']>;
};

/** Methods to use when ordering `Template`. */
export enum TemplateOrderBy {
  ArchivedAtAsc = 'ARCHIVED_AT_ASC',
  ArchivedAtDesc = 'ARCHIVED_AT_DESC',
  CreatedAtAsc = 'CREATED_AT_ASC',
  CreatedAtDesc = 'CREATED_AT_DESC',
  IdAsc = 'ID_ASC',
  IdDesc = 'ID_DESC',
  Natural = 'NATURAL',
  PrimaryKeyAsc = 'PRIMARY_KEY_ASC',
  PrimaryKeyDesc = 'PRIMARY_KEY_DESC',
  TeamIdAsc = 'TEAM_ID_ASC',
  TeamIdDesc = 'TEAM_ID_DESC',
  TypeAsc = 'TYPE_ASC',
  TypeDesc = 'TYPE_DESC',
  UpdatedAtAsc = 'UPDATED_AT_ASC',
  UpdatedAtDesc = 'UPDATED_AT_DESC'
}

/** Explicit saved or stale-head conflict outcome. */
export enum TemplateSaveStatus {
  Conflict = 'conflict',
  Saved = 'saved'
}

/**
 * A condition to be used against `TemplateVersion` object types. All fields are
 * tested for equality and combined with a logical ‘and.’
 */
export type TemplateVersionCondition = {
  /** Checks for equality with the object’s `createdAt` field. */
  createdAt?: InputMaybe<Scalars['Datetime']['input']>;
  /** Checks for equality with the object’s `id` field. */
  id?: InputMaybe<Scalars['UUID']['input']>;
  /** Checks for equality with the object’s `origin` field. */
  origin?: InputMaybe<Scalars['String']['input']>;
  /** Checks for equality with the object’s `templateId` field. */
  templateId?: InputMaybe<Scalars['UUID']['input']>;
  /** Checks for equality with the object’s `versionNumber` field. */
  versionNumber?: InputMaybe<Scalars['Int']['input']>;
};

/**
 * A condition to be used against `TemplateVersionField` object types. All fields
 * are tested for equality and combined with a logical ‘and.’
 */
export type TemplateVersionFieldCondition = {
  /** Checks for equality with the object’s `fieldOrder` field. */
  fieldOrder?: InputMaybe<Scalars['Int']['input']>;
  /** Checks for equality with the object’s `id` field. */
  id?: InputMaybe<Scalars['UUID']['input']>;
  /** Checks for equality with the object’s `templateVersionId` field. */
  templateVersionId?: InputMaybe<Scalars['UUID']['input']>;
};

/** Methods to use when ordering `TemplateVersionField`. */
export enum TemplateVersionFieldOrderBy {
  FieldOrderAsc = 'FIELD_ORDER_ASC',
  FieldOrderDesc = 'FIELD_ORDER_DESC',
  IdAsc = 'ID_ASC',
  IdDesc = 'ID_DESC',
  Natural = 'NATURAL',
  PrimaryKeyAsc = 'PRIMARY_KEY_ASC',
  PrimaryKeyDesc = 'PRIMARY_KEY_DESC',
  TemplateVersionIdAsc = 'TEMPLATE_VERSION_ID_ASC',
  TemplateVersionIdDesc = 'TEMPLATE_VERSION_ID_DESC'
}

/** Methods to use when ordering `TemplateVersion`. */
export enum TemplateVersionOrderBy {
  CreatedAtAsc = 'CREATED_AT_ASC',
  CreatedAtDesc = 'CREATED_AT_DESC',
  IdAsc = 'ID_ASC',
  IdDesc = 'ID_DESC',
  Natural = 'NATURAL',
  PrimaryKeyAsc = 'PRIMARY_KEY_ASC',
  PrimaryKeyDesc = 'PRIMARY_KEY_DESC',
  TemplateIdAsc = 'TEMPLATE_ID_ASC',
  TemplateIdDesc = 'TEMPLATE_ID_DESC',
  VersionNumberAsc = 'VERSION_NUMBER_ASC',
  VersionNumberDesc = 'VERSION_NUMBER_DESC'
}

/** All input for the `unarchivePlugin` mutation. */
export type UnarchivePluginInput = {
  /**
   * An arbitrary string value with no semantic meaning. Will be included in the
   * payload verbatim. May be used to track mutations by the client.
   */
  clientMutationId?: InputMaybe<Scalars['String']['input']>;
  pPluginId?: InputMaybe<Scalars['UUID']['input']>;
  pTeamId?: InputMaybe<Scalars['UUID']['input']>;
};

/** All input for the `unarchiveTemplate` mutation. */
export type UnarchiveTemplateInput = {
  /**
   * An arbitrary string value with no semantic meaning. Will be included in the
   * payload verbatim. May be used to track mutations by the client.
   */
  clientMutationId?: InputMaybe<Scalars['String']['input']>;
  pTemplateId?: InputMaybe<Scalars['UUID']['input']>;
};

/** All input for the `unarchiveWorkspaceCollection` mutation. */
export type UnarchiveWorkspaceCollectionInput = {
  /**
   * An arbitrary string value with no semantic meaning. Will be included in the
   * payload verbatim. May be used to track mutations by the client.
   */
  clientMutationId?: InputMaybe<Scalars['String']['input']>;
  pId: Scalars['UUID']['input'];
};

/** All input for the `unblockExternalConnection` mutation. */
export type UnblockExternalConnectionInput = {
  /**
   * An arbitrary string value with no semantic meaning. Will be included in the
   * payload verbatim. May be used to track mutations by the client.
   */
  clientMutationId?: InputMaybe<Scalars['String']['input']>;
  pConnectionId?: InputMaybe<Scalars['UUID']['input']>;
  pExpectedGeneration?: InputMaybe<Scalars['BigInt']['input']>;
};

/** All input for the `uninstallWorkspacePlugin` mutation. */
export type UninstallWorkspacePluginInput = {
  /**
   * An arbitrary string value with no semantic meaning. Will be included in the
   * payload verbatim. May be used to track mutations by the client.
   */
  clientMutationId?: InputMaybe<Scalars['String']['input']>;
  pId: Scalars['UUID']['input'];
};

/** All input for the `unlinkSessionSubject` mutation. */
export type UnlinkSessionSubjectInput = {
  /**
   * An arbitrary string value with no semantic meaning. Will be included in the
   * payload verbatim. May be used to track mutations by the client.
   */
  clientMutationId?: InputMaybe<Scalars['String']['input']>;
  sessionId?: InputMaybe<Scalars['UUID']['input']>;
  subjectId?: InputMaybe<Scalars['UUID']['input']>;
};

/** All input for the `updateIntegrationSettings` mutation. */
export type UpdateIntegrationSettingsInput = {
  /**
   * An arbitrary string value with no semantic meaning. Will be included in the
   * payload verbatim. May be used to track mutations by the client.
   */
  clientMutationId?: InputMaybe<Scalars['String']['input']>;
  pExpectedRevision?: InputMaybe<Scalars['BigInt']['input']>;
  pHostConfig?: InputMaybe<IntegrationHostConfigIntentInput>;
  pIntegrationId?: InputMaybe<Scalars['UUID']['input']>;
};

/** All input for the `updateUserSnippet` mutation. */
export type UpdateUserSnippetInput = {
  /**
   * An arbitrary string value with no semantic meaning. Will be included in the
   * payload verbatim. May be used to track mutations by the client.
   */
  clientMutationId?: InputMaybe<Scalars['String']['input']>;
  pContent?: InputMaybe<Scalars['String']['input']>;
  pId?: InputMaybe<Scalars['UUID']['input']>;
  pTitle?: InputMaybe<Scalars['String']['input']>;
};

/**
 * A condition to be used against `UserApiKey` object types. All fields are tested
 * for equality and combined with a logical ‘and.’
 */
export type UserApiKeyCondition = {
  /** Checks for equality with the object’s `id` field. */
  id?: InputMaybe<Scalars['UUID']['input']>;
  /** Checks for equality with the object’s `keyHash` field. */
  keyHash?: InputMaybe<Scalars['String']['input']>;
  /** Checks for equality with the object’s `userId` field. */
  userId?: InputMaybe<Scalars['UUID']['input']>;
  /** Checks for equality with the object’s `workspaceId` field. */
  workspaceId?: InputMaybe<Scalars['UUID']['input']>;
};

/** Methods to use when ordering `UserApiKey`. */
export enum UserApiKeyOrderBy {
  IdAsc = 'ID_ASC',
  IdDesc = 'ID_DESC',
  KeyHashAsc = 'KEY_HASH_ASC',
  KeyHashDesc = 'KEY_HASH_DESC',
  Natural = 'NATURAL',
  PrimaryKeyAsc = 'PRIMARY_KEY_ASC',
  PrimaryKeyDesc = 'PRIMARY_KEY_DESC',
  UserIdAsc = 'USER_ID_ASC',
  UserIdDesc = 'USER_ID_DESC',
  WorkspaceIdAsc = 'WORKSPACE_ID_ASC',
  WorkspaceIdDesc = 'WORKSPACE_ID_DESC'
}

/** A condition to be used against `User` object types. All fields are tested for equality and combined with a logical ‘and.’ */
export type UserCondition = {
  /** Checks for equality with the object’s `email` field. */
  email?: InputMaybe<Scalars['String']['input']>;
  /** Checks for equality with the object’s `id` field. */
  id?: InputMaybe<Scalars['UUID']['input']>;
};

/**
 * A condition to be used against `UserFavorite` object types. All fields are
 * tested for equality and combined with a logical ‘and.’
 */
export type UserFavoriteCondition = {
  /** Checks for equality with the object’s `id` field. */
  id?: InputMaybe<Scalars['UUID']['input']>;
  /** Checks for equality with the object’s `teamId` field. */
  teamId?: InputMaybe<Scalars['UUID']['input']>;
  /** Checks for equality with the object’s `templateId` field. */
  templateId?: InputMaybe<Scalars['UUID']['input']>;
  /** Checks for equality with the object’s `userId` field. */
  userId?: InputMaybe<Scalars['UUID']['input']>;
  /** Checks for equality with the object’s `workspacePluginId` field. */
  workspacePluginId?: InputMaybe<Scalars['UUID']['input']>;
};

/** An input for mutations affecting `UserFavoriteInputRecord` */
export type UserFavoriteInputRecordInput = {
  hotkey?: InputMaybe<Scalars['String']['input']>;
  id?: InputMaybe<Scalars['UUID']['input']>;
  targetKind?: InputMaybe<FavoriteTargetKind>;
  templateId?: InputMaybe<Scalars['UUID']['input']>;
  workspacePluginId?: InputMaybe<Scalars['UUID']['input']>;
};

/** Methods to use when ordering `UserFavorite`. */
export enum UserFavoriteOrderBy {
  IdAsc = 'ID_ASC',
  IdDesc = 'ID_DESC',
  Natural = 'NATURAL',
  PrimaryKeyAsc = 'PRIMARY_KEY_ASC',
  PrimaryKeyDesc = 'PRIMARY_KEY_DESC',
  TeamIdAsc = 'TEAM_ID_ASC',
  TeamIdDesc = 'TEAM_ID_DESC',
  TemplateIdAsc = 'TEMPLATE_ID_ASC',
  TemplateIdDesc = 'TEMPLATE_ID_DESC',
  UserIdAsc = 'USER_ID_ASC',
  UserIdDesc = 'USER_ID_DESC',
  WorkspacePluginIdAsc = 'WORKSPACE_PLUGIN_ID_ASC',
  WorkspacePluginIdDesc = 'WORKSPACE_PLUGIN_ID_DESC'
}

/**
 * A condition to be used against `UserNotificationPreference` object types. All
 * fields are tested for equality and combined with a logical ‘and.’
 */
export type UserNotificationPreferenceCondition = {
  /** Checks for equality with the object’s `id` field. */
  id?: InputMaybe<Scalars['UUID']['input']>;
  /** Checks for equality with the object’s `teamId` field. */
  teamId?: InputMaybe<Scalars['UUID']['input']>;
  /** Checks for equality with the object’s `userId` field. */
  userId?: InputMaybe<Scalars['UUID']['input']>;
};

/** Methods to use when ordering `UserNotificationPreference`. */
export enum UserNotificationPreferenceOrderBy {
  IdAsc = 'ID_ASC',
  IdDesc = 'ID_DESC',
  Natural = 'NATURAL',
  PrimaryKeyAsc = 'PRIMARY_KEY_ASC',
  PrimaryKeyDesc = 'PRIMARY_KEY_DESC',
  TeamIdAsc = 'TEAM_ID_ASC',
  TeamIdDesc = 'TEAM_ID_DESC',
  UserIdAsc = 'USER_ID_ASC',
  UserIdDesc = 'USER_ID_DESC'
}

/** Methods to use when ordering `User`. */
export enum UserOrderBy {
  EmailAsc = 'EMAIL_ASC',
  EmailDesc = 'EMAIL_DESC',
  IdAsc = 'ID_ASC',
  IdDesc = 'ID_DESC',
  Natural = 'NATURAL',
  PrimaryKeyAsc = 'PRIMARY_KEY_ASC',
  PrimaryKeyDesc = 'PRIMARY_KEY_DESC'
}

/**
 * A condition to be used against `UserProfile` object types. All fields are tested
 * for equality and combined with a logical ‘and.’
 */
export type UserProfileCondition = {
  /** Checks for equality with the object’s `configurationId` field. */
  configurationId?: InputMaybe<Scalars['UUID']['input']>;
  /** Checks for equality with the object’s `id` field. */
  id?: InputMaybe<Scalars['UUID']['input']>;
  /** Checks for equality with the object’s `userId` field. */
  userId?: InputMaybe<Scalars['UUID']['input']>;
};

/** Methods to use when ordering `UserProfile`. */
export enum UserProfileOrderBy {
  ConfigurationIdAsc = 'CONFIGURATION_ID_ASC',
  ConfigurationIdDesc = 'CONFIGURATION_ID_DESC',
  IdAsc = 'ID_ASC',
  IdDesc = 'ID_DESC',
  Natural = 'NATURAL',
  PrimaryKeyAsc = 'PRIMARY_KEY_ASC',
  PrimaryKeyDesc = 'PRIMARY_KEY_DESC',
  UserIdAsc = 'USER_ID_ASC',
  UserIdDesc = 'USER_ID_DESC'
}

export enum UserShortcutSettingsSaveStatus {
  Applied = 'APPLIED',
  Conflict = 'CONFLICT',
  Invalid = 'INVALID',
  Unavailable = 'UNAVAILABLE',
  WrongAccount = 'WRONG_ACCOUNT'
}

/**
 * A condition to be used against `UserSnippet` object types. All fields are tested
 * for equality and combined with a logical ‘and.’
 */
export type UserSnippetCondition = {
  /** Checks for equality with the object’s `id` field. */
  id?: InputMaybe<Scalars['UUID']['input']>;
  /** Checks for equality with the object’s `userId` field. */
  userId?: InputMaybe<Scalars['UUID']['input']>;
};

/** Methods to use when ordering `UserSnippet`. */
export enum UserSnippetOrderBy {
  IdAsc = 'ID_ASC',
  IdDesc = 'ID_DESC',
  Natural = 'NATURAL',
  PrimaryKeyAsc = 'PRIMARY_KEY_ASC',
  PrimaryKeyDesc = 'PRIMARY_KEY_DESC',
  UserIdAsc = 'USER_ID_ASC',
  UserIdDesc = 'USER_ID_DESC'
}

/**
 * A condition to be used against `UserTemplateTag` object types. All fields are
 * tested for equality and combined with a logical ‘and.’
 */
export type UserTemplateTagCondition = {
  /** Checks for equality with the object’s `id` field. */
  id?: InputMaybe<Scalars['UUID']['input']>;
  /** Checks for equality with the object’s `userId` field. */
  userId?: InputMaybe<Scalars['UUID']['input']>;
};

/** Methods to use when ordering `UserTemplateTag`. */
export enum UserTemplateTagOrderBy {
  IdAsc = 'ID_ASC',
  IdDesc = 'ID_DESC',
  Natural = 'NATURAL',
  PrimaryKeyAsc = 'PRIMARY_KEY_ASC',
  PrimaryKeyDesc = 'PRIMARY_KEY_DESC',
  UserIdAsc = 'USER_ID_ASC',
  UserIdDesc = 'USER_ID_DESC'
}

/** All input for the `verifyApiKey` mutation. */
export type VerifyApiKeyInput = {
  /**
   * An arbitrary string value with no semantic meaning. Will be included in the
   * payload verbatim. May be used to track mutations by the client.
   */
  clientMutationId?: InputMaybe<Scalars['String']['input']>;
  keyInput?: InputMaybe<Scalars['String']['input']>;
};

/**
 * Current waitlist availability-email permission for the signed-in owner; separate
 * from general marketing and application access.
 */
export enum WaitlistEmailStatus {
  EmailChanged = 'email_changed',
  NotRecorded = 'not_recorded',
  Subscribed = 'subscribed',
  Unsubscribed = 'unsubscribed'
}

export enum WebhookType {
  SessionCreated = 'session_created',
  SessionResumed = 'session_resumed'
}

/**
 * A condition to be used against `Workflow` object types. All fields are tested
 * for equality and combined with a logical ‘and.’
 */
export type WorkflowCondition = {
  /** Checks for equality with the object’s `id` field. */
  id?: InputMaybe<Scalars['UUID']['input']>;
  /** Checks for equality with the object’s `workspaceId` field. */
  workspaceId?: InputMaybe<Scalars['UUID']['input']>;
};

/**
 * A condition to be used against `WorkflowEnvironment` object types. All fields
 * are tested for equality and combined with a logical ‘and.’
 */
export type WorkflowEnvironmentCondition = {
  /** Checks for equality with the object’s `id` field. */
  id?: InputMaybe<Scalars['UUID']['input']>;
  /** Checks for equality with the object’s `ownerUserId` field. */
  ownerUserId?: InputMaybe<Scalars['UUID']['input']>;
  /** Checks for equality with the object’s `workspaceId` field. */
  workspaceId?: InputMaybe<Scalars['UUID']['input']>;
};

/** Methods to use when ordering `WorkflowEnvironment`. */
export enum WorkflowEnvironmentOrderBy {
  IdAsc = 'ID_ASC',
  IdDesc = 'ID_DESC',
  Natural = 'NATURAL',
  OwnerUserIdAsc = 'OWNER_USER_ID_ASC',
  OwnerUserIdDesc = 'OWNER_USER_ID_DESC',
  PrimaryKeyAsc = 'PRIMARY_KEY_ASC',
  PrimaryKeyDesc = 'PRIMARY_KEY_DESC',
  WorkspaceIdAsc = 'WORKSPACE_ID_ASC',
  WorkspaceIdDesc = 'WORKSPACE_ID_DESC'
}

/** Methods to use when ordering `Workflow`. */
export enum WorkflowOrderBy {
  CreatedAtAsc = 'CREATED_AT_ASC',
  CreatedAtDesc = 'CREATED_AT_DESC',
  IdAsc = 'ID_ASC',
  IdDesc = 'ID_DESC',
  Natural = 'NATURAL',
  PrimaryKeyAsc = 'PRIMARY_KEY_ASC',
  PrimaryKeyDesc = 'PRIMARY_KEY_DESC',
  WorkspaceIdAsc = 'WORKSPACE_ID_ASC',
  WorkspaceIdDesc = 'WORKSPACE_ID_DESC'
}

/**
 * A condition to be used against `WorkflowPublication` object types. All fields
 * are tested for equality and combined with a logical ‘and.’
 */
export type WorkflowPublicationCondition = {
  /** Checks for equality with the object’s `id` field. */
  id?: InputMaybe<Scalars['UUID']['input']>;
  /** Checks for equality with the object’s `workflowId` field. */
  workflowId?: InputMaybe<Scalars['UUID']['input']>;
  /** Checks for equality with the object’s `workflowVersionId` field. */
  workflowVersionId?: InputMaybe<Scalars['UUID']['input']>;
  /** Checks for equality with the object’s `workspaceId` field. */
  workspaceId?: InputMaybe<Scalars['UUID']['input']>;
};

/** Methods to use when ordering `WorkflowPublication`. */
export enum WorkflowPublicationOrderBy {
  IdAsc = 'ID_ASC',
  IdDesc = 'ID_DESC',
  Natural = 'NATURAL',
  PrimaryKeyAsc = 'PRIMARY_KEY_ASC',
  PrimaryKeyDesc = 'PRIMARY_KEY_DESC',
  WorkflowIdAsc = 'WORKFLOW_ID_ASC',
  WorkflowIdDesc = 'WORKFLOW_ID_DESC',
  WorkflowVersionIdAsc = 'WORKFLOW_VERSION_ID_ASC',
  WorkflowVersionIdDesc = 'WORKFLOW_VERSION_ID_DESC',
  WorkspaceIdAsc = 'WORKSPACE_ID_ASC',
  WorkspaceIdDesc = 'WORKSPACE_ID_DESC'
}

/**
 * A condition to be used against `WorkflowRun` object types. All fields are tested
 * for equality and combined with a logical ‘and.’
 */
export type WorkflowRunCondition = {
  /** Checks for equality with the object’s `id` field. */
  id?: InputMaybe<Scalars['UUID']['input']>;
  /** Checks for equality with the object’s `initiatedByUserId` field. */
  initiatedByUserId?: InputMaybe<Scalars['UUID']['input']>;
  /** Checks for equality with the object’s `sessionId` field. */
  sessionId?: InputMaybe<Scalars['UUID']['input']>;
  /** Checks for equality with the object’s `workflowVersionId` field. */
  workflowVersionId?: InputMaybe<Scalars['UUID']['input']>;
  /** Checks for equality with the object’s `workspaceId` field. */
  workspaceId?: InputMaybe<Scalars['UUID']['input']>;
};

/** Methods to use when ordering `WorkflowRun`. */
export enum WorkflowRunOrderBy {
  CreatedAtAsc = 'CREATED_AT_ASC',
  CreatedAtDesc = 'CREATED_AT_DESC',
  IdAsc = 'ID_ASC',
  IdDesc = 'ID_DESC',
  InitiatedByUserIdAsc = 'INITIATED_BY_USER_ID_ASC',
  InitiatedByUserIdDesc = 'INITIATED_BY_USER_ID_DESC',
  Natural = 'NATURAL',
  PrimaryKeyAsc = 'PRIMARY_KEY_ASC',
  PrimaryKeyDesc = 'PRIMARY_KEY_DESC',
  SessionIdAsc = 'SESSION_ID_ASC',
  SessionIdDesc = 'SESSION_ID_DESC',
  WorkflowVersionIdAsc = 'WORKFLOW_VERSION_ID_ASC',
  WorkflowVersionIdDesc = 'WORKFLOW_VERSION_ID_DESC',
  WorkspaceIdAsc = 'WORKSPACE_ID_ASC',
  WorkspaceIdDesc = 'WORKSPACE_ID_DESC'
}

export enum WorkflowRunStatus {
  CancelRequested = 'cancel_requested',
  Cancelled = 'cancelled',
  Expired = 'expired',
  Failed = 'failed',
  Indeterminate = 'indeterminate',
  Partial = 'partial',
  Prepared = 'prepared',
  Running = 'running',
  Verified = 'verified'
}

/**
 * A condition to be used against `WorkflowSession` object types. All fields are
 * tested for equality and combined with a logical ‘and.’
 */
export type WorkflowSessionCondition = {
  /** Checks for equality with the object’s `createdByUserId` field. */
  createdByUserId?: InputMaybe<Scalars['UUID']['input']>;
  /** Checks for equality with the object’s `id` field. */
  id?: InputMaybe<Scalars['UUID']['input']>;
  /** Checks for equality with the object’s `workflowId` field. */
  workflowId?: InputMaybe<Scalars['UUID']['input']>;
  /** Checks for equality with the object’s `workspaceId` field. */
  workspaceId?: InputMaybe<Scalars['UUID']['input']>;
};

/** Methods to use when ordering `WorkflowSession`. */
export enum WorkflowSessionOrderBy {
  CreatedByUserIdAsc = 'CREATED_BY_USER_ID_ASC',
  CreatedByUserIdDesc = 'CREATED_BY_USER_ID_DESC',
  IdAsc = 'ID_ASC',
  IdDesc = 'ID_DESC',
  Natural = 'NATURAL',
  PrimaryKeyAsc = 'PRIMARY_KEY_ASC',
  PrimaryKeyDesc = 'PRIMARY_KEY_DESC',
  UpdatedAtAsc = 'UPDATED_AT_ASC',
  UpdatedAtDesc = 'UPDATED_AT_DESC',
  WorkflowIdAsc = 'WORKFLOW_ID_ASC',
  WorkflowIdDesc = 'WORKFLOW_ID_DESC',
  WorkspaceIdAsc = 'WORKSPACE_ID_ASC',
  WorkspaceIdDesc = 'WORKSPACE_ID_DESC'
}

/**
 * A condition to be used against `WorkflowVersion` object types. All fields are
 * tested for equality and combined with a logical ‘and.’
 */
export type WorkflowVersionCondition = {
  /** Checks for equality with the object’s `createdByUserId` field. */
  createdByUserId?: InputMaybe<Scalars['UUID']['input']>;
  /** Checks for equality with the object’s `id` field. */
  id?: InputMaybe<Scalars['UUID']['input']>;
  /** Checks for equality with the object’s `workflowId` field. */
  workflowId?: InputMaybe<Scalars['UUID']['input']>;
  /** Checks for equality with the object’s `workspaceId` field. */
  workspaceId?: InputMaybe<Scalars['UUID']['input']>;
};

/** Methods to use when ordering `WorkflowVersion`. */
export enum WorkflowVersionOrderBy {
  CreatedByUserIdAsc = 'CREATED_BY_USER_ID_ASC',
  CreatedByUserIdDesc = 'CREATED_BY_USER_ID_DESC',
  IdAsc = 'ID_ASC',
  IdDesc = 'ID_DESC',
  Natural = 'NATURAL',
  PrimaryKeyAsc = 'PRIMARY_KEY_ASC',
  PrimaryKeyDesc = 'PRIMARY_KEY_DESC',
  WorkflowIdAsc = 'WORKFLOW_ID_ASC',
  WorkflowIdDesc = 'WORKFLOW_ID_DESC',
  WorkspaceIdAsc = 'WORKSPACE_ID_ASC',
  WorkspaceIdDesc = 'WORKSPACE_ID_DESC'
}

/**
 * A condition to be used against `WorkspaceCollection` object types. All fields
 * are tested for equality and combined with a logical ‘and.’
 */
export type WorkspaceCollectionCondition = {
  /** Checks for equality with the object’s `archivedAt` field. */
  archivedAt?: InputMaybe<Scalars['Datetime']['input']>;
  /** Checks for equality with the object’s `id` field. */
  id?: InputMaybe<Scalars['UUID']['input']>;
  /** Checks for equality with the object’s `workspaceId` field. */
  workspaceId?: InputMaybe<Scalars['UUID']['input']>;
};

/** Methods to use when ordering `WorkspaceCollection`. */
export enum WorkspaceCollectionOrderBy {
  ArchivedAtAsc = 'ARCHIVED_AT_ASC',
  ArchivedAtDesc = 'ARCHIVED_AT_DESC',
  IdAsc = 'ID_ASC',
  IdDesc = 'ID_DESC',
  Natural = 'NATURAL',
  PrimaryKeyAsc = 'PRIMARY_KEY_ASC',
  PrimaryKeyDesc = 'PRIMARY_KEY_DESC',
  WorkspaceIdAsc = 'WORKSPACE_ID_ASC',
  WorkspaceIdDesc = 'WORKSPACE_ID_DESC'
}

/**
 * A condition to be used against `WorkspaceCollectionTemplate` object types. All
 * fields are tested for equality and combined with a logical ‘and.’
 */
export type WorkspaceCollectionTemplateCondition = {
  /** Checks for equality with the object’s `collectionId` field. */
  collectionId?: InputMaybe<Scalars['UUID']['input']>;
  /** Checks for equality with the object’s `id` field. */
  id?: InputMaybe<Scalars['UUID']['input']>;
  /** Checks for equality with the object’s `templateId` field. */
  templateId?: InputMaybe<Scalars['UUID']['input']>;
  /** Checks for equality with the object’s `workspaceId` field. */
  workspaceId?: InputMaybe<Scalars['UUID']['input']>;
};

/** Methods to use when ordering `WorkspaceCollectionTemplate`. */
export enum WorkspaceCollectionTemplateOrderBy {
  CollectionIdAsc = 'COLLECTION_ID_ASC',
  CollectionIdDesc = 'COLLECTION_ID_DESC',
  IdAsc = 'ID_ASC',
  IdDesc = 'ID_DESC',
  Natural = 'NATURAL',
  PrimaryKeyAsc = 'PRIMARY_KEY_ASC',
  PrimaryKeyDesc = 'PRIMARY_KEY_DESC',
  TemplateIdAsc = 'TEMPLATE_ID_ASC',
  TemplateIdDesc = 'TEMPLATE_ID_DESC',
  WorkspaceIdAsc = 'WORKSPACE_ID_ASC',
  WorkspaceIdDesc = 'WORKSPACE_ID_DESC'
}

/**
 * A condition to be used against `Workspace` object types. All fields are tested
 * for equality and combined with a logical ‘and.’
 */
export type WorkspaceCondition = {
  /** Checks for equality with the object’s `configurationId` field. */
  configurationId?: InputMaybe<Scalars['UUID']['input']>;
  /** Checks for equality with the object’s `createdAt` field. */
  createdAt?: InputMaybe<Scalars['Datetime']['input']>;
  /** Checks for equality with the object’s `id` field. */
  id?: InputMaybe<Scalars['UUID']['input']>;
  /** Checks for equality with the object’s `teamId` field. */
  teamId?: InputMaybe<Scalars['UUID']['input']>;
  /** Checks for equality with the object’s `updatedAt` field. */
  updatedAt?: InputMaybe<Scalars['Datetime']['input']>;
};

/**
 * A condition to be used against `WorkspaceIntegration` object types. All fields
 * are tested for equality and combined with a logical ‘and.’
 */
export type WorkspaceIntegrationCondition = {
  /** Checks for equality with the object’s `id` field. */
  id?: InputMaybe<Scalars['UUID']['input']>;
  /** Checks for equality with the object’s `teamId` field. */
  teamId?: InputMaybe<Scalars['UUID']['input']>;
  /** Checks for equality with the object’s `workspaceId` field. */
  workspaceId?: InputMaybe<Scalars['UUID']['input']>;
};

/** Methods to use when ordering `WorkspaceIntegration`. */
export enum WorkspaceIntegrationOrderBy {
  IdAsc = 'ID_ASC',
  IdDesc = 'ID_DESC',
  Natural = 'NATURAL',
  PrimaryKeyAsc = 'PRIMARY_KEY_ASC',
  PrimaryKeyDesc = 'PRIMARY_KEY_DESC',
  TeamIdAsc = 'TEAM_ID_ASC',
  TeamIdDesc = 'TEAM_ID_DESC',
  WorkspaceIdAsc = 'WORKSPACE_ID_ASC',
  WorkspaceIdDesc = 'WORKSPACE_ID_DESC'
}

/** Methods to use when ordering `Workspace`. */
export enum WorkspaceOrderBy {
  ConfigurationIdAsc = 'CONFIGURATION_ID_ASC',
  ConfigurationIdDesc = 'CONFIGURATION_ID_DESC',
  CreatedAtAsc = 'CREATED_AT_ASC',
  CreatedAtDesc = 'CREATED_AT_DESC',
  IdAsc = 'ID_ASC',
  IdDesc = 'ID_DESC',
  Natural = 'NATURAL',
  PrimaryKeyAsc = 'PRIMARY_KEY_ASC',
  PrimaryKeyDesc = 'PRIMARY_KEY_DESC',
  TeamIdAsc = 'TEAM_ID_ASC',
  TeamIdDesc = 'TEAM_ID_DESC',
  UpdatedAtAsc = 'UPDATED_AT_ASC',
  UpdatedAtDesc = 'UPDATED_AT_DESC'
}

/**
 * A condition to be used against `WorkspacePlugin` object types. All fields are
 * tested for equality and combined with a logical ‘and.’
 */
export type WorkspacePluginCondition = {
  /** Checks for equality with the object’s `id` field. */
  id?: InputMaybe<Scalars['UUID']['input']>;
  /** Checks for equality with the object’s `pluginId` field. */
  pluginId?: InputMaybe<Scalars['UUID']['input']>;
  /** Checks for equality with the object’s `workspaceId` field. */
  workspaceId?: InputMaybe<Scalars['UUID']['input']>;
};

/** Methods to use when ordering `WorkspacePlugin`. */
export enum WorkspacePluginOrderBy {
  IdAsc = 'ID_ASC',
  IdDesc = 'ID_DESC',
  Natural = 'NATURAL',
  PluginIdAsc = 'PLUGIN_ID_ASC',
  PluginIdDesc = 'PLUGIN_ID_DESC',
  PrimaryKeyAsc = 'PRIMARY_KEY_ASC',
  PrimaryKeyDesc = 'PRIMARY_KEY_DESC',
  WorkspaceIdAsc = 'WORKSPACE_ID_ASC',
  WorkspaceIdDesc = 'WORKSPACE_ID_DESC'
}

/**
 * A condition to be used against `WorkspaceProfile` object types. All fields are
 * tested for equality and combined with a logical ‘and.’
 */
export type WorkspaceProfileCondition = {
  /** Checks for equality with the object’s `id` field. */
  id?: InputMaybe<Scalars['UUID']['input']>;
  /** Checks for equality with the object’s `userId` field. */
  userId?: InputMaybe<Scalars['UUID']['input']>;
  /** Checks for equality with the object’s `workspaceId` field. */
  workspaceId?: InputMaybe<Scalars['UUID']['input']>;
};

/** Methods to use when ordering `WorkspaceProfile`. */
export enum WorkspaceProfileOrderBy {
  IdAsc = 'ID_ASC',
  IdDesc = 'ID_DESC',
  Natural = 'NATURAL',
  PrimaryKeyAsc = 'PRIMARY_KEY_ASC',
  PrimaryKeyDesc = 'PRIMARY_KEY_DESC',
  UserIdAsc = 'USER_ID_ASC',
  UserIdDesc = 'USER_ID_DESC',
  WorkspaceIdAsc = 'WORKSPACE_ID_ASC',
  WorkspaceIdDesc = 'WORKSPACE_ID_DESC'
}

/**
 * A condition to be used against `WorkspaceSessionCollectionInvocation` object
 * types. All fields are tested for equality and combined with a logical ‘and.’
 */
export type WorkspaceSessionCollectionInvocationCondition = {
  /** Checks for equality with the object’s `collectionId` field. */
  collectionId?: InputMaybe<Scalars['UUID']['input']>;
  /** Checks for equality with the object’s `id` field. */
  id?: InputMaybe<Scalars['UUID']['input']>;
  /** Checks for equality with the object’s `processedAt` field. */
  processedAt?: InputMaybe<Scalars['Datetime']['input']>;
  /** Checks for equality with the object’s `suggestionApplicationId` field. */
  suggestionApplicationId?: InputMaybe<Scalars['UUID']['input']>;
  /** Checks for equality with the object’s `workspaceSessionId` field. */
  workspaceSessionId?: InputMaybe<Scalars['UUID']['input']>;
};

/** Methods to use when ordering `WorkspaceSessionCollectionInvocation`. */
export enum WorkspaceSessionCollectionInvocationOrderBy {
  CollectionIdAsc = 'COLLECTION_ID_ASC',
  CollectionIdDesc = 'COLLECTION_ID_DESC',
  IdAsc = 'ID_ASC',
  IdDesc = 'ID_DESC',
  Natural = 'NATURAL',
  PrimaryKeyAsc = 'PRIMARY_KEY_ASC',
  PrimaryKeyDesc = 'PRIMARY_KEY_DESC',
  ProcessedAtAsc = 'PROCESSED_AT_ASC',
  ProcessedAtDesc = 'PROCESSED_AT_DESC',
  SuggestionApplicationIdAsc = 'SUGGESTION_APPLICATION_ID_ASC',
  SuggestionApplicationIdDesc = 'SUGGESTION_APPLICATION_ID_DESC',
  WorkspaceSessionIdAsc = 'WORKSPACE_SESSION_ID_ASC',
  WorkspaceSessionIdDesc = 'WORKSPACE_SESSION_ID_DESC'
}

/**
 * A condition to be used against `WorkspaceSession` object types. All fields are
 * tested for equality and combined with a logical ‘and.’
 */
export type WorkspaceSessionCondition = {
  /** Checks for equality with the object’s `configurationId` field. */
  configurationId?: InputMaybe<Scalars['UUID']['input']>;
  /** Checks for equality with the object’s `createdAt` field. */
  createdAt?: InputMaybe<Scalars['Datetime']['input']>;
  /** Checks for equality with the object’s `id` field. */
  id?: InputMaybe<Scalars['UUID']['input']>;
  /** Checks for equality with the object’s `recordingConsentConfirmedByPrincipalId` field. */
  recordingConsentConfirmedByPrincipalId?: InputMaybe<Scalars['UUID']['input']>;
  /** Checks for equality with the object’s `updatedAt` field. */
  updatedAt?: InputMaybe<Scalars['Datetime']['input']>;
  /** Checks for equality with the object’s `workspaceId` field. */
  workspaceId?: InputMaybe<Scalars['UUID']['input']>;
};

/** Methods to use when ordering `WorkspaceSession`. */
export enum WorkspaceSessionOrderBy {
  ConfigurationIdAsc = 'CONFIGURATION_ID_ASC',
  ConfigurationIdDesc = 'CONFIGURATION_ID_DESC',
  CreatedAtAsc = 'CREATED_AT_ASC',
  CreatedAtDesc = 'CREATED_AT_DESC',
  IdAsc = 'ID_ASC',
  IdDesc = 'ID_DESC',
  Natural = 'NATURAL',
  PrimaryKeyAsc = 'PRIMARY_KEY_ASC',
  PrimaryKeyDesc = 'PRIMARY_KEY_DESC',
  RecordingConsentConfirmedByPrincipalIdAsc = 'RECORDING_CONSENT_CONFIRMED_BY_PRINCIPAL_ID_ASC',
  RecordingConsentConfirmedByPrincipalIdDesc = 'RECORDING_CONSENT_CONFIRMED_BY_PRINCIPAL_ID_DESC',
  UpdatedAtAsc = 'UPDATED_AT_ASC',
  UpdatedAtDesc = 'UPDATED_AT_DESC',
  WorkspaceIdAsc = 'WORKSPACE_ID_ASC',
  WorkspaceIdDesc = 'WORKSPACE_ID_DESC'
}

/**
 * A condition to be used against `WorkspaceWebhook` object types. All fields are
 * tested for equality and combined with a logical ‘and.’
 */
export type WorkspaceWebhookCondition = {
  /** Checks for equality with the object’s `enabled` field. */
  enabled?: InputMaybe<Scalars['Boolean']['input']>;
  /** Checks for equality with the object’s `id` field. */
  id?: InputMaybe<Scalars['UUID']['input']>;
  /** Checks for equality with the object’s `workspaceId` field. */
  workspaceId?: InputMaybe<Scalars['UUID']['input']>;
};

/** Methods to use when ordering `WorkspaceWebhook`. */
export enum WorkspaceWebhookOrderBy {
  EnabledAsc = 'ENABLED_ASC',
  EnabledDesc = 'ENABLED_DESC',
  IdAsc = 'ID_ASC',
  IdDesc = 'ID_DESC',
  Natural = 'NATURAL',
  PrimaryKeyAsc = 'PRIMARY_KEY_ASC',
  PrimaryKeyDesc = 'PRIMARY_KEY_DESC',
  WorkspaceIdAsc = 'WORKSPACE_ID_ASC',
  WorkspaceIdDesc = 'WORKSPACE_ID_DESC'
}

export type SdkIntegrationBindingFragment = { __typename?: 'IntegrationBindingDescriptor', integrationId?: string | null, workspaceId?: string | null, installationId?: string | null, installationRevision?: string | null, name?: string | null, enabled?: boolean | null, manifest?: unknown | null, registration?: unknown | null, revision?: string | null, lastSeenAt?: string | null };

export type SdkIntegrationSettingsFragment = { __typename?: 'IntegrationSettingsSnapshot', integrationId?: string | null, workspaceId?: string | null, revision?: string | null, importConfigRevision?: string | null, hostConfig?: { __typename?: 'IntegrationHostConfig', adapterConfig?: unknown | null, subjectImport?: { __typename?: 'IntegrationSubjectImportConfig', enabled: boolean, lookaheadHours: number, pollIntervalMinutes: number } | null, writeback: { __typename?: 'IntegrationWritebackPolicy', ownerKinds?: Array<ResourceKind | null> | null, effectiveOwnerKinds: Array<ResourceKind | null> } } | null };

export type SdkDescribeIntegrationBindingQueryVariables = Exact<{
  integrationId: Scalars['UUID']['input'];
}>;


export type SdkDescribeIntegrationBindingQuery = { __typename?: 'Query', binding?: { __typename?: 'IntegrationBindingDescriptor', integrationId?: string | null, workspaceId?: string | null, installationId?: string | null, installationRevision?: string | null, name?: string | null, enabled?: boolean | null, manifest?: unknown | null, registration?: unknown | null, revision?: string | null, lastSeenAt?: string | null } | null };

export type SdkConnectIntegrationBindingMutationVariables = Exact<{
  integrationId: Scalars['UUID']['input'];
  expectedRevision?: InputMaybe<Scalars['BigInt']['input']>;
  manifest: Scalars['JSON']['input'];
  registration: Scalars['JSON']['input'];
}>;


export type SdkConnectIntegrationBindingMutation = { __typename?: 'Mutation', command?: { __typename?: 'ConnectIntegrationBindingPayload', binding?: { __typename?: 'IntegrationBindingDescriptor', integrationId?: string | null, workspaceId?: string | null, installationId?: string | null, installationRevision?: string | null, name?: string | null, enabled?: boolean | null, manifest?: unknown | null, registration?: unknown | null, revision?: string | null, lastSeenAt?: string | null } | null } | null };

export type SdkRegisterIntegrationBindingMutationVariables = Exact<{
  integrationId: Scalars['UUID']['input'];
  expectedRevision?: InputMaybe<Scalars['BigInt']['input']>;
  registration: Scalars['JSON']['input'];
}>;


export type SdkRegisterIntegrationBindingMutation = { __typename?: 'Mutation', command?: { __typename?: 'RegisterIntegrationBindingPayload', binding?: { __typename?: 'IntegrationBindingDescriptor', integrationId?: string | null, workspaceId?: string | null, installationId?: string | null, installationRevision?: string | null, name?: string | null, enabled?: boolean | null, manifest?: unknown | null, registration?: unknown | null, revision?: string | null, lastSeenAt?: string | null } | null } | null };

export type SdkReadIntegrationSettingsQueryVariables = Exact<{
  integrationId: Scalars['UUID']['input'];
}>;


export type SdkReadIntegrationSettingsQuery = { __typename?: 'Query', read?: { __typename?: 'IntegrationSettingsRead', status?: IntegrationSettingsStatus | null, revision?: string | null, settings?: { __typename?: 'IntegrationSettingsSnapshot', integrationId?: string | null, workspaceId?: string | null, revision?: string | null, importConfigRevision?: string | null, hostConfig?: { __typename?: 'IntegrationHostConfig', adapterConfig?: unknown | null, subjectImport?: { __typename?: 'IntegrationSubjectImportConfig', enabled: boolean, lookaheadHours: number, pollIntervalMinutes: number } | null, writeback: { __typename?: 'IntegrationWritebackPolicy', ownerKinds?: Array<ResourceKind | null> | null, effectiveOwnerKinds: Array<ResourceKind | null> } } | null } | null } | null };

export type SdkUpdateIntegrationSettingsMutationVariables = Exact<{
  integrationId: Scalars['UUID']['input'];
  expectedRevision: Scalars['BigInt']['input'];
  hostConfig: IntegrationHostConfigIntentInput;
}>;


export type SdkUpdateIntegrationSettingsMutation = { __typename?: 'Mutation', command?: { __typename?: 'UpdateIntegrationSettingsPayload', settings?: { __typename?: 'IntegrationSettingsSnapshot', integrationId?: string | null, workspaceId?: string | null, revision?: string | null, importConfigRevision?: string | null, hostConfig?: { __typename?: 'IntegrationHostConfig', adapterConfig?: unknown | null, subjectImport?: { __typename?: 'IntegrationSubjectImportConfig', enabled: boolean, lookaheadHours: number, pollIntervalMinutes: number } | null, writeback: { __typename?: 'IntegrationWritebackPolicy', ownerKinds?: Array<ResourceKind | null> | null, effectiveOwnerKinds: Array<ResourceKind | null> } } | null } | null } | null };

export type SdkVerifyIntegrationAuthorityQueryVariables = Exact<{
  integrationId: Scalars['UUID']['input'];
  operation: Scalars['JSON']['input'];
}>;


export type SdkVerifyIntegrationAuthorityQuery = { __typename?: 'Query', receipt?: { __typename?: 'IntegrationAuthorityReceipt', integrationId?: string | null, workspaceId?: string | null, installationId?: string | null, installationRevision?: string | null, revision?: string | null, enabled?: boolean | null, operation?: unknown | null, verifiedAt?: string | null } | null };

export type SdkHeartbeatIntegrationBindingMutationVariables = Exact<{
  integrationId: Scalars['UUID']['input'];
}>;


export type SdkHeartbeatIntegrationBindingMutation = { __typename?: 'Mutation', command?: { __typename?: 'HeartbeatIntegrationBindingPayload', binding?: { __typename?: 'IntegrationBindingDescriptor', integrationId?: string | null, workspaceId?: string | null, installationId?: string | null, installationRevision?: string | null, name?: string | null, enabled?: boolean | null, manifest?: unknown | null, registration?: unknown | null, revision?: string | null, lastSeenAt?: string | null } | null } | null };

export type SdkSubjectFieldsFragment = { __typename?: 'Subject', id: string, workspaceId: string, definitionRevision: string, values: unknown, contentRevision: string, createdAt: string, updatedAt: string, lastMeaningfulActivityAt: string };

export type SdkDocumentFieldsFragment = { __typename?: 'Document', id: string, workspaceId: string, ownerResourceId: string, kind: string, title: string, currentRevisionId?: string | null, createdAt: string, updatedAt: string, generatedDocument?: { __typename?: 'GeneratedDocument', outputInstanceId: string, configurationToken?: string | null } | null };

export type SdkGetSubjectDefinitionQueryVariables = Exact<{
  workspaceId: Scalars['UUID']['input'];
}>;


export type SdkGetSubjectDefinitionQuery = { __typename?: 'Query', workspaceSubjectDefinition?: { __typename?: 'DeploymentSubjectDefinition', revision: string } | null };

export type SdkResourceTaskFieldsFragment = { __typename?: 'ResourceTaskMutationResult', id: string, title: string, notes?: string | null, dueDate?: string | null, completedAt?: string | null };

export type SdkListSubjectsQueryVariables = Exact<{
  workspaceId: Scalars['UUID']['input'];
  first?: InputMaybe<Scalars['Int']['input']>;
  after?: InputMaybe<Scalars['UUID']['input']>;
}>;


export type SdkListSubjectsQuery = { __typename?: 'Query', subjects: Array<{ __typename?: 'Subject', id: string, workspaceId: string, definitionRevision: string, values: unknown, contentRevision: string, createdAt: string, updatedAt: string, lastMeaningfulActivityAt: string }> };

export type SdkListResourceDocumentsQueryVariables = Exact<{
  resourceId: Scalars['UUID']['input'];
  first?: InputMaybe<Scalars['Int']['input']>;
  after?: InputMaybe<Scalars['UUID']['input']>;
}>;


export type SdkListResourceDocumentsQuery = { __typename?: 'Query', resourceDocuments: Array<{ __typename?: 'Document', id: string, workspaceId: string, ownerResourceId: string, kind: string, title: string, currentRevisionId?: string | null, createdAt: string, updatedAt: string, generatedDocument?: { __typename?: 'GeneratedDocument', outputInstanceId: string, configurationToken?: string | null } | null }> };

export type SdkGetDocumentQueryVariables = Exact<{
  documentId: Scalars['UUID']['input'];
}>;


export type SdkGetDocumentQuery = { __typename?: 'Query', document?: { __typename?: 'Document', id: string, workspaceId: string, ownerResourceId: string, kind: string, title: string, currentRevisionId?: string | null, createdAt: string, updatedAt: string, generatedDocument?: { __typename?: 'GeneratedDocument', outputInstanceId: string, configurationToken?: string | null } | null } | null };

export type SdkGetSubjectQueryVariables = Exact<{
  subjectId: Scalars['UUID']['input'];
}>;


export type SdkGetSubjectQuery = { __typename?: 'Query', subject?: { __typename?: 'Subject', id: string, workspaceId: string, definitionRevision: string, values: unknown, contentRevision: string, createdAt: string, updatedAt: string, lastMeaningfulActivityAt: string } | null };

export type SdkCreateSubjectMutationVariables = Exact<{
  workspaceId: Scalars['UUID']['input'];
  definitionRevision: Scalars['String']['input'];
  values: Scalars['JSON']['input'];
}>;


export type SdkCreateSubjectMutation = { __typename?: 'Mutation', createSubject: { __typename?: 'Subject', id: string, workspaceId: string, definitionRevision: string, values: unknown, contentRevision: string, createdAt: string, updatedAt: string, lastMeaningfulActivityAt: string } };

export type SdkUpdateSubjectMutationVariables = Exact<{
  subjectId: Scalars['UUID']['input'];
  definitionRevision: Scalars['String']['input'];
  values: Scalars['JSON']['input'];
}>;


export type SdkUpdateSubjectMutation = { __typename?: 'Mutation', updateSubject: { __typename?: 'Subject', id: string, workspaceId: string, definitionRevision: string, values: unknown, contentRevision: string, createdAt: string, updatedAt: string, lastMeaningfulActivityAt: string } };

export type SdkLinkSessionSubjectMutationVariables = Exact<{
  sessionId: Scalars['UUID']['input'];
  subjectId: Scalars['UUID']['input'];
}>;


export type SdkLinkSessionSubjectMutation = { __typename?: 'Mutation', linkSessionSubject?: { __typename?: 'LinkSessionSubjectPayload', result?: { __typename?: 'SessionSubject', sessionId: string, subjectId: string, createdAt: string } | null } | null };

export type SdkUnlinkSessionSubjectMutationVariables = Exact<{
  sessionId: Scalars['UUID']['input'];
  subjectId: Scalars['UUID']['input'];
}>;


export type SdkUnlinkSessionSubjectMutation = { __typename?: 'Mutation', unlinkSessionSubject?: { __typename?: 'UnlinkSessionSubjectPayload', result?: boolean | null } | null };

export type SdkDeleteSubjectMutationVariables = Exact<{
  subjectId: Scalars['UUID']['input'];
}>;


export type SdkDeleteSubjectMutation = { __typename?: 'Mutation', deleteSubject?: { __typename?: 'DeleteSubjectPayload', result?: boolean | null } | null };

export type SdkConfigureDocumentMutationVariables = Exact<{
  ownerResourceId: Scalars['UUID']['input'];
  title: Scalars['String']['input'];
  outputInstanceId: Scalars['UUID']['input'];
  outputDefinitionId: Scalars['UUID']['input'];
  configuredParameterValues?: InputMaybe<Scalars['JSON']['input']>;
}>;


export type SdkConfigureDocumentMutation = { __typename?: 'Mutation', configureGeneratedDocument: { __typename?: 'Document', id: string, workspaceId: string, ownerResourceId: string, kind: string, title: string, currentRevisionId?: string | null, createdAt: string, updatedAt: string, generatedDocument?: { __typename?: 'GeneratedDocument', outputInstanceId: string, configurationToken?: string | null } | null } };

export type SdkSaveDocumentRevisionMutationVariables = Exact<{
  documentId: Scalars['UUID']['input'];
  expectedCurrentRevisionId?: InputMaybe<Scalars['UUID']['input']>;
  content: Scalars['JSON']['input'];
  contentSchemaId?: InputMaybe<Scalars['String']['input']>;
  contentSchemaVersion?: InputMaybe<Scalars['String']['input']>;
}>;


export type SdkSaveDocumentRevisionMutation = { __typename?: 'Mutation', saveDocumentRevision: { __typename?: 'DocumentRevision', id: string, documentId: string, revisionNumber: number, origin: string, contentSchemaId?: string | null, contentSchemaVersion?: string | null, createdAt: string } };

export type SdkDeleteDocumentMutationVariables = Exact<{
  documentId: Scalars['UUID']['input'];
}>;


export type SdkDeleteDocumentMutation = { __typename?: 'Mutation', deleteDocument?: { __typename?: 'DeleteDocumentPayload', result?: boolean | null } | null };

export type SdkAddDocumentReferenceMutationVariables = Exact<{
  resourceId: Scalars['UUID']['input'];
  documentId: Scalars['UUID']['input'];
}>;


export type SdkAddDocumentReferenceMutation = { __typename?: 'Mutation', addDocumentReference?: { __typename?: 'AddDocumentReferencePayload', result?: { __typename?: 'DocumentReference', resourceId: string, documentId: string, createdAt: string } | null } | null };

export type SdkRemoveDocumentReferenceMutationVariables = Exact<{
  resourceId: Scalars['UUID']['input'];
  documentId: Scalars['UUID']['input'];
}>;


export type SdkRemoveDocumentReferenceMutation = { __typename?: 'Mutation', removeDocumentReference?: { __typename?: 'RemoveDocumentReferencePayload', result?: boolean | null } | null };

export type SdkCreateResourceTaskMutationVariables = Exact<{
  ownerResourceId: Scalars['UUID']['input'];
  title: Scalars['String']['input'];
  notes?: InputMaybe<Scalars['String']['input']>;
  dueDate?: InputMaybe<Scalars['Date']['input']>;
}>;


export type SdkCreateResourceTaskMutation = { __typename?: 'Mutation', createResourceTask: { __typename?: 'ResourceTaskMutationResult', id: string, title: string, notes?: string | null, dueDate?: string | null, completedAt?: string | null } };

export type SdkUpdateResourceTaskMutationVariables = Exact<{
  taskId: Scalars['UUID']['input'];
  title: Scalars['String']['input'];
  notes?: InputMaybe<Scalars['String']['input']>;
  dueDate?: InputMaybe<Scalars['Date']['input']>;
}>;


export type SdkUpdateResourceTaskMutation = { __typename?: 'Mutation', updateResourceTask: { __typename?: 'ResourceTaskMutationResult', id: string, title: string, notes?: string | null, dueDate?: string | null, completedAt?: string | null } };

export type SdkSetResourceTaskCompletionMutationVariables = Exact<{
  taskId: Scalars['UUID']['input'];
  completed: Scalars['Boolean']['input'];
}>;


export type SdkSetResourceTaskCompletionMutation = { __typename?: 'Mutation', setResourceTaskCompletion: { __typename?: 'ResourceTaskMutationResult', id: string, title: string, notes?: string | null, dueDate?: string | null, completedAt?: string | null } };

export type SdkDeleteResourceTaskMutationVariables = Exact<{
  taskId: Scalars['UUID']['input'];
}>;


export type SdkDeleteResourceTaskMutation = { __typename?: 'Mutation', deleteResourceTask: boolean };

export type SdkEnsureImportedSubjectMutationVariables = Exact<{
  integrationId: Scalars['UUID']['input'];
  expectedConfigRevision: Scalars['BigInt']['input'];
  sourceKey: Scalars['String']['input'];
  externalKey: Scalars['String']['input'];
  definitionRevision: Scalars['String']['input'];
  initialValues: Scalars['JSON']['input'];
  observationKey?: InputMaybe<Scalars['String']['input']>;
}>;


export type SdkEnsureImportedSubjectMutation = { __typename?: 'Mutation', ensureImportedSubject: { __typename?: 'ImportedSubjectResult', subjectId?: string | null, created: boolean, errorCode?: SubjectImportErrorCode | null } };

export type SdkAuthorizeWorkflowRunQueryVariables = Exact<{
  runId: Scalars['UUID']['input'];
  environmentId: Scalars['UUID']['input'];
}>;


export type SdkAuthorizeWorkflowRunQuery = { __typename?: 'Query', authorized?: boolean | null };

export type SdkWorkspaceSessionFieldsFragment = { __typename?: 'WorkspaceSession', id: string, workspaceId: string, sessionTitle?: string | null, context?: string | null, values?: unknown | null, dataUpdateRequestedAt?: string | null, createdAt?: string | null, updatedAt?: string | null, sessionSubjects: { __typename?: 'SessionSubjectConnection', nodes: Array<{ __typename?: 'SessionSubject', subjectId: string } | null> } };

export type SdkWorkspaceCollectionFieldsFragment = { __typename?: 'WorkspaceCollection', id: string, name: string, description?: string | null, contextHints: Array<string | null> };

export type SetSessionValuesMutationVariables = Exact<{
  id: Scalars['UUID']['input'];
  values: Scalars['JSON']['input'];
}>;


export type SetSessionValuesMutation = { __typename?: 'Mutation', setWorkspaceSessionValues?: { __typename?: 'SetWorkspaceSessionValuesPayload', workspaceSession?: { __typename?: 'WorkspaceSession', id: string, values?: unknown | null } | null } | null };

export type CreateWorkspaceSessionWithInputsMutationVariables = Exact<{
  workspaceId: Scalars['UUID']['input'];
  subjectIds?: InputMaybe<Array<Scalars['UUID']['input']> | Scalars['UUID']['input']>;
  values?: InputMaybe<Scalars['JSON']['input']>;
}>;


export type CreateWorkspaceSessionWithInputsMutation = { __typename?: 'Mutation', createWorkspaceSessionWithInputs?: { __typename?: 'CreateWorkspaceSessionWithInputsPayload', workspaceSessionEdge?: { __typename?: 'WorkspaceSessionEdge', node?: { __typename?: 'WorkspaceSession', id: string, workspaceId: string, sessionTitle?: string | null, context?: string | null, values?: unknown | null, dataUpdateRequestedAt?: string | null, createdAt?: string | null, updatedAt?: string | null, sessionSubjects: { __typename?: 'SessionSubjectConnection', nodes: Array<{ __typename?: 'SessionSubject', subjectId: string } | null> } } | null } | null } | null };

export type FetchSessionsQueryVariables = Exact<{
  first: Scalars['Int']['input'];
  after?: InputMaybe<Scalars['Cursor']['input']>;
  workspaceId?: InputMaybe<Scalars['UUID']['input']>;
}>;


export type FetchSessionsQuery = { __typename?: 'Query', workspaceSessions?: { __typename?: 'WorkspaceSessionConnection', nodes: Array<{ __typename?: 'WorkspaceSession', id: string, workspaceId: string, sessionTitle?: string | null, context?: string | null, values?: unknown | null, dataUpdateRequestedAt?: string | null, createdAt?: string | null, updatedAt?: string | null, sessionSubjects: { __typename?: 'SessionSubjectConnection', nodes: Array<{ __typename?: 'SessionSubject', subjectId: string } | null> } } | null>, pageInfo: { __typename?: 'PageInfo', hasNextPage: boolean, endCursor?: string | null } } | null };

export type ClearDataUpdateRequestMutationVariables = Exact<{
  id: Scalars['UUID']['input'];
  expectedRequestedAt?: InputMaybe<Scalars['Datetime']['input']>;
}>;


export type ClearDataUpdateRequestMutation = { __typename?: 'Mutation', acknowledgeWorkspaceSessionRefresh?: { __typename?: 'AcknowledgeWorkspaceSessionRefreshPayload', workspaceSession?: { __typename?: 'WorkspaceSession', id: string, dataUpdateRequestedAt?: string | null } | null } | null };

export type RequestSessionDataUpdateMutationVariables = Exact<{
  sessionId: Scalars['UUID']['input'];
}>;


export type RequestSessionDataUpdateMutation = { __typename?: 'Mutation', requestWorkspaceSessionRefresh?: { __typename?: 'RequestWorkspaceSessionRefreshPayload', workspaceSession?: { __typename?: 'WorkspaceSession', id: string, dataUpdateRequestedAt?: string | null } | null } | null };

export type FetchSessionByIdQueryVariables = Exact<{
  id: Scalars['UUID']['input'];
}>;


export type FetchSessionByIdQuery = { __typename?: 'Query', workspaceSession?: { __typename?: 'WorkspaceSession', id: string, workspaceId: string, sessionTitle?: string | null, context?: string | null, values?: unknown | null, dataUpdateRequestedAt?: string | null, createdAt?: string | null, updatedAt?: string | null, sessionSubjects: { __typename?: 'SessionSubjectConnection', nodes: Array<{ __typename?: 'SessionSubject', subjectId: string } | null> } } | null };

export type FetchWorkspaceByIdQueryVariables = Exact<{
  workspaceId: Scalars['UUID']['input'];
}>;


export type FetchWorkspaceByIdQuery = { __typename?: 'Query', workspace?: { __typename?: 'Workspace', id: string } | null };

export type FetchCollectionByIdQueryVariables = Exact<{
  id: Scalars['UUID']['input'];
}>;


export type FetchCollectionByIdQuery = { __typename?: 'Query', workspaceCollection?: { __typename?: 'WorkspaceCollection', id: string, name: string, description?: string | null, contextHints: Array<string | null> } | null };

export type FetchClaimedDocumentWritebackQueryVariables = Exact<{
  id: Scalars['UUID']['input'];
  claimToken: Scalars['UUID']['input'];
}>;


export type FetchClaimedDocumentWritebackQuery = { __typename?: 'Query', documentDeliveryDispatch: unknown };

export type CompleteDocumentDestinationWritebackMutationVariables = Exact<{
  writebackId: Scalars['UUID']['input'];
  claimToken: Scalars['UUID']['input'];
  status: DocumentWritebackStatus;
  consumerMetadata: Scalars['JSON']['input'];
}>;


export type CompleteDocumentDestinationWritebackMutation = { __typename?: 'Mutation', completeDocumentDestinationWriteback?: { __typename?: 'CompleteDocumentDestinationWritebackPayload', result?: { __typename?: 'DocumentWriteback', id: string, status: DocumentWritebackStatus, consumerMetadata: unknown, updatedAt: string } | null } | null };

export type DocumentDeliveryClaimQueryVariables = Exact<{
  writebackId: Scalars['UUID']['input'];
  claimToken: Scalars['UUID']['input'];
}>;


export type DocumentDeliveryClaimQuery = { __typename?: 'Query', documentDeliveryClaim: unknown };

export type BeginDocumentDeliverySubmissionMutationVariables = Exact<{
  writebackId: Scalars['UUID']['input'];
  claimToken: Scalars['UUID']['input'];
  state: Scalars['JSON']['input'];
}>;


export type BeginDocumentDeliverySubmissionMutation = { __typename?: 'Mutation', beginDocumentDeliverySubmission: boolean };
