import type { GraphQLClient } from "graphql-request";
import { z } from "zod";
import { deliveryDispatchSchema } from "./delivery-claim.js";
import { FETCH_CLAIMED_DOCUMENT_WRITEBACK_QUERY } from "./operations.js";
import type {
  FetchClaimedDocumentWritebackQuery,
  FetchClaimedDocumentWritebackQueryVariables,
} from "./types/generated.js";
import { Writeback } from "./writeback.js";

/** A once-accepted event's existing claim; this never allocates a provider attempt. */
export const deliveryReceiptSchema = z
  .object({
    type: z.literal("writeback-requested"),
    resourceId: z.string().uuid(),
    claimToken: z.string().uuid(),
    destinationKey: z.string().min(1),
    destinationId: z.string().uuid(),
    deliveryTupleId: z.string().uuid(),
  })
  .strict();
export type DeliveryReceipt = z.infer<typeof deliveryReceiptSchema>;

export const claimDeliveryDispatch = async (
  client: GraphQLClient,
  integrationId: string,
  input: DeliveryReceipt,
  signal?: AbortSignal,
) => {
  const receipt = deliveryReceiptSchema.parse(input);
  const variables: FetchClaimedDocumentWritebackQueryVariables = {
    id: receipt.resourceId,
    claimToken: receipt.claimToken,
  };
  const result = await client.request<FetchClaimedDocumentWritebackQuery>({
    document: FETCH_CLAIMED_DOCUMENT_WRITEBACK_QUERY,
    variables,
    signal,
  });
  signal?.throwIfAborted();
  const dispatch = deliveryDispatchSchema.parse(
    result.documentDeliveryDispatch,
  );
  const integration = dispatch.workspaceIntegration;
  const revision = dispatch.documentRevision;
  const document = revision.document;
  const owner = document.ownerResource;
  const duration =
    dispatch.capturedDurationMs === null
      ? null
      : Number(dispatch.capturedDurationMs);
  if (
    dispatch.id !== receipt.resourceId ||
    dispatch.workspaceIntegrationId !== integrationId ||
    integration.id !== integrationId ||
    owner.workspaceId !== integration.workspaceId ||
    dispatch.workspaceIntegrationDestinationId !== receipt.destinationId ||
    dispatch.deliveryTupleId !== receipt.deliveryTupleId ||
    dispatch.documentRevisionId !== revision.id ||
    (duration !== null && !Number.isSafeInteger(duration))
  )
    throw new Error("Invalid delivery dispatch");
  return {
    owner,
    writeback: new Writeback(client, {
      id: dispatch.id,
      documentRevisionId: dispatch.documentRevisionId,
      workspaceIntegrationId: integrationId,
      workspaceIntegrationDestinationId: receipt.destinationId,
      deliveryTupleId: receipt.deliveryTupleId,
      destinationKey: receipt.destinationKey,
      claimToken: receipt.claimToken,
      userId: dispatch.userId,
      status: dispatch.status,
      consumerMetadata: dispatch.consumerMetadata,
      metadata: { capturedDurationMs: duration },
      createdAt: dispatch.createdAt,
      updatedAt: dispatch.updatedAt,
      workspaceIntegration: integration,
      documentRevision: {
        id: revision.id,
        documentId: revision.documentId,
        revisionNumber: revision.revisionNumber,
        origin: revision.origin,
        contentSchemaId: revision.contentSchemaId,
        contentSchemaVersion: revision.contentSchemaVersion,
        outputDefinitionId: document.generatedDocument?.outputDefinitionId ?? null,
        createdAt: revision.createdAt,
      },
    }),
  };
};
