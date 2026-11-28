import { documentWritebackStatusSchema, type DocumentWritebackStatus, type DocumentDeliveryCompletionStatus } from "@caleana-ai/integration-protocol/document";
import type { GraphQLClient } from "graphql-request";
import {
  COMPLETE_DOCUMENT_DESTINATION_WRITEBACK_MUTATION,
  DOCUMENT_DELIVERY_CLAIM_QUERY,
  BEGIN_DOCUMENT_DELIVERY_SUBMISSION_MUTATION,
} from "./operations.js";
import { deliveryClaimSchema } from "./delivery-claim.js";
import type { WritebackData } from "./types.js";
import type {
  CompleteDocumentDestinationWritebackMutation,
  CompleteDocumentDestinationWritebackMutationVariables,
  DocumentDeliveryClaimQuery,
  DocumentDeliveryClaimQueryVariables,
  BeginDocumentDeliverySubmissionMutation,
  BeginDocumentDeliverySubmissionMutationVariables,
} from "./types/generated.js";

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

export type WritebackRequestOptions = { signal?: AbortSignal };

export class Writeback {
  private graphqlClient: GraphQLClient;
  private writebackData: WritebackData;

  constructor(graphqlClient: GraphQLClient, writebackData: WritebackData) {
    this.graphqlClient = graphqlClient;
    this.writebackData = writebackData;
  }

  get id(): string {
    return this.writebackData.id;
  }

  async loadDeliveryClaim({ signal }: WritebackRequestOptions = {}) {
    const variables: DocumentDeliveryClaimQueryVariables = {
      writebackId: this.id,
      claimToken: this.writebackData.claimToken,
    };
    const result = await this.graphqlClient.request<DocumentDeliveryClaimQuery>(
      { document: DOCUMENT_DELIVERY_CLAIM_QUERY, variables, signal },
    );
    return deliveryClaimSchema.parse(result.documentDeliveryClaim);
  }

  async beginSubmission(
    state: Record<string, unknown>,
    { signal }: WritebackRequestOptions = {},
  ): Promise<void> {
    const variables: BeginDocumentDeliverySubmissionMutationVariables = {
      writebackId: this.id,
      claimToken: this.writebackData.claimToken,
      state,
    };
    const result =
      await this.graphqlClient.request<BeginDocumentDeliverySubmissionMutation>(
        {
          document: BEGIN_DOCUMENT_DELIVERY_SUBMISSION_MUTATION,
          variables,
          signal,
        },
      );
    if (result.beginDocumentDeliverySubmission !== true)
      throw new Error("Delivery submission was not authorised");
  }

  get workspaceIntegrationId(): string {
    return this.writebackData.workspaceIntegrationId;
  }

  get documentRevisionId(): string {
    return this.writebackData.documentRevisionId;
  }

  get destinationKey(): string {
    return this.writebackData.destinationKey;
  }

  get deliveryTupleId(): string {
    return this.writebackData.deliveryTupleId;
  }

  get consumerMetadata(): Record<string, unknown> {
    return this.writebackData.consumerMetadata;
  }

  get metadata(): WritebackData["metadata"] {
    return this.writebackData.metadata;
  }

  get status(): DocumentWritebackStatus {
    return this.writebackData.status;
  }

  get createdAt(): string {
    return this.writebackData.createdAt;
  }

  get updatedAt(): string {
    return this.writebackData.updatedAt;
  }

  get integration() {
    return this.writebackData.workspaceIntegration;
  }

  get documentRevision() {
    return this.writebackData.documentRevision;
  }

  private async complete(
    status: DocumentDeliveryCompletionStatus,
    consumerMetadata: Record<string, unknown> = this.writebackData
      .consumerMetadata,
    { signal }: WritebackRequestOptions = {},
  ): Promise<void> {
    const variables: CompleteDocumentDestinationWritebackMutationVariables = {
      writebackId: this.writebackData.id,
      claimToken: this.writebackData.claimToken,
      status,
      consumerMetadata,
    };
    const result =
      await this.graphqlClient.request<CompleteDocumentDestinationWritebackMutation>(
        {
          document: COMPLETE_DOCUMENT_DESTINATION_WRITEBACK_MUTATION,
          variables,
          signal,
        },
      );
    const updated = result?.completeDocumentDestinationWriteback?.result;
    if (
      !updated ||
      updated.id !== this.id ||
      updated.status !== status ||
      !documentWritebackStatusSchema.safeParse(updated.status).success ||
      !isRecord(updated.consumerMetadata)
    ) {
      throw new Error(`Invalid delivery completion returned for ${this.id}`);
    }
    this.writebackData.status = updated.status;
    this.writebackData.consumerMetadata = updated.consumerMetadata;
    this.writebackData.updatedAt = updated.updatedAt;
  }

  async markSuccess(
    consumerMetadata?: Record<string, unknown>,
    options?: WritebackRequestOptions,
  ): Promise<void> {
    await this.complete("succeeded", consumerMetadata, options);
  }

  async markFailed(
    consumerMetadata?: Record<string, unknown>,
    options?: WritebackRequestOptions,
  ): Promise<void> {
    await this.complete("failed", consumerMetadata, options);
  }

  async markIndeterminate(
    consumerMetadata?: Record<string, unknown>,
    options?: WritebackRequestOptions,
  ): Promise<void> {
    await this.complete("indeterminate", consumerMetadata, options);
  }
}
