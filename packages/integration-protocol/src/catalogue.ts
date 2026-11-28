import { z } from "zod";
import { integrationKeySchema } from "./adapter-config.js";
import { integrationManifestSchema } from "./manifest.js";
import { integrationNameSchema } from "./installation.js";
import { integrationHostConfigSchema } from "./settings.js";

/** Software-owned preparation instructions contain no tenant credentials or settings. */
export const integrationCatalogueSourceSchema = z.object({
  manifest: integrationManifestSchema,
  description: z.string().trim().min(1).max(500),
  connectionKind: z.enum(["external-service", "local-application"]),
  setupInstructions: z.array(z.string().trim().min(1).max(1000)).min(1).max(8),
}).strict();

export const integrationCatalogueEntrySchema = integrationCatalogueSourceSchema.extend({
  revision: z.string().regex(/^[a-f0-9]{64}$/),
});
export const integrationCatalogueSchema = z.array(integrationCatalogueEntrySchema).max(100).superRefine((entries, context) => {
  if (new Set(entries.map(entry => entry.manifest.key)).size !== entries.length)
    context.addIssue({ code: "custom", message: "Catalogue keys must be unique" });
});
export const integrationSetupRequestSchema = z.object({
  requestId: z.string().uuid(),
  workspaceId: z.string().uuid(),
  catalogueKey: integrationKeySchema,
  catalogueRevision: z.string().regex(/^[a-f0-9]{64}$/),
  name: integrationNameSchema,
  hostConfig: integrationHostConfigSchema,
  enabled: z.boolean(),
}).strict();
export const integrationSetupResultSchema = z.object({
  integrationId: z.string().uuid(),
  replayed: z.boolean(),
}).strict();
export type IntegrationCatalogueEntry = z.infer<typeof integrationCatalogueEntrySchema>;
export type IntegrationSetupRequest = z.infer<typeof integrationSetupRequestSchema>;
export type IntegrationSetupResult = z.infer<typeof integrationSetupResultSchema>;
