import { integrationHostConfigSchema } from "@caleana-ai/integration-protocol/settings";
import {
  documentRevisionOriginSchema,
  documentWritebackStatusSchema,
} from "@caleana-ai/integration-protocol/document";
import { z } from "zod";

export const deliveryClaimSchema = z.object({
  artifact: z.object({
    id: z.string().uuid(),
    bytesBase64: z
      .string()
      .min(4)
      .max(34_952_536)
      .regex(/^[A-Za-z0-9+/]*={0,2}$/)
      .refine((value) => {
        const padding = value.endsWith("==") ? 2 : value.endsWith("=") ? 1 : 0;
        return (
          value.length % 4 === 0 &&
          (value.length / 4) * 3 - padding <= 26_214_400 &&
          /^(?:[A-Za-z0-9+/]{4}|[A-Za-z0-9+/][AQgw]==|[A-Za-z0-9+/]{2}[AEIMQUYcgkosw048]=)$/.test(
            value.slice(-4),
          )
        );
      }),
    mediaType: z.string(),
    digest: z.string().regex(/^[a-f0-9]{64}$/),
    byteLength: z.number().int().positive().max(26_214_400),
  }),
  subjectContext: z.array(
    z.object({
      subjectId: z.string().uuid(),
      contentRevision: z.string().regex(/^\d+$/),
    }),
  ),
  tuple: z.object({
    content_schema_id: z.string(),
    content_schema_version: z.string(),
    source_template_kind: z.string(),
    renderer_key: z.string(),
    renderer_version: z.string(),
    representation_key: z.string(),
    representation_version: z.string(),
    media_type: z.string(),
  }),
  submitted: z.boolean(),
  submissionState: z.record(z.unknown()).nullable(),
});
export type DeliveryClaim = z.infer<typeof deliveryClaimSchema>;

// Consumer-only dispatch never opens current clinical source content, including
// when a submitted intent must be reconciled after its owner has expired.
export const deliveryDispatchSchema = z.object({
  id: z.string().uuid(),
  documentRevisionId: z.string().uuid(),
  workspaceIntegrationId: z.string().uuid(),
  workspaceIntegrationDestinationId: z.string().uuid(),
  deliveryTupleId: z.string().uuid(),
  userId: z.string().uuid().nullable(),
  status: documentWritebackStatusSchema.extract([
    "processing",
    "indeterminate",
  ]),
  consumerMetadata: z.record(z.unknown()),
  capturedDurationMs: z.string().regex(/^\d+$/).nullable(),
  createdAt: z.string(),
  updatedAt: z.string(),
  workspaceIntegration: z.object({
    id: z.string().uuid(),
    workspaceId: z.string().uuid(),
    name: z.string(),
    hostConfig: integrationHostConfigSchema,
    enabled: z.boolean(),
  }),
  documentRevision: z.object({
    id: z.string().uuid(),
    documentId: z.string().uuid(),
    revisionNumber: z.number().int(),
    origin: documentRevisionOriginSchema,
    contentSchemaId: z.string().nullable(),
    contentSchemaVersion: z.string().nullable(),
    createdAt: z.string(),
    document: z.object({
      ownerResource: z.object({
        id: z.string().uuid(),
        workspaceId: z.string().uuid(),
        kind: z.enum(["session", "subject"]),
      }),
      generatedDocument: z
        .object({
          outputDefinitionId: z.string().uuid(),
        })
        .nullable(),
    }),
  }),
});
