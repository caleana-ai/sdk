import { z } from "zod";
import { integrationKeySchema } from "./adapter-config.js";
import { isWellFormedExtensionText } from "./extension-validation.js";
import { integrationRevisionSchema } from "./settings.js";
import { isIntegrationLaunchEntry } from "./launch-entry.js";

export const externalConnectionReferenceSchema = z.object({
  id: z.string().uuid(),
  generation: integrationRevisionSchema,
}).strict();

const issuerSchema = z.string().min(1).max(2_048).refine(
  value => value.startsWith("https://") && !/[?#]/u.test(value) && isIntegrationLaunchEntry(value),
  "Expected a credential-free HTTPS issuer without query or fragment",
);

/** Provider-verified identity; parsing alone cannot establish its authenticity. */
export const externalAccountIdentitySchema = z.object({
  providerKey: integrationKeySchema,
  issuer: issuerSchema,
  subject: z.string().min(1).max(1_024).refine(
    value => isWellFormedExtensionText(value) &&
      [...value].length <= 512 &&
      !/[\u0000-\u0020\u007f-\u009f]/u.test(value),
    "Expected a bounded, control-free opaque account identity",
  ),
}).strict();

/** Backend-only account pin, separate from a user's editable display label. */
export const externalConnectionAccountPinSchema = z.object({
  connection: externalConnectionReferenceSchema,
  account: externalAccountIdentitySchema,
}).strict();

export type ExternalConnectionReference = z.infer<typeof externalConnectionReferenceSchema>;
export type ExternalAccountIdentity = z.infer<typeof externalAccountIdentitySchema>;
export type ExternalConnectionAccountPin = z.infer<typeof externalConnectionAccountPinSchema>;

export const connectionAuthorizationIntentSchema = z.object({
  bindingId: z.string().uuid(),
  providerKey: integrationKeySchema,
  requestId: z.string().uuid(),
  reconnect: externalConnectionReferenceSchema.optional(),
}).strict();

export const connectionAuthorizationTicketSchema = z.object({
  version: z.literal(1),
  purpose: z.literal("connection-authorization"),
  audience: z.string().url(),
  attemptId: z.string().uuid(),
  teamId: z.string().uuid(),
  bindingId: z.string().uuid(),
  connection: externalConnectionReferenceSchema,
  providerKey: integrationKeySchema,
  expiresAt: z.number().int().positive(),
  handoffSecret: z.string().regex(/^[A-Za-z0-9_-]{43}$/),
}).strict();

export const connectionAuthorizationClaimSchema = z.object({
  id: z.string().uuid(),
  teamId: z.string().uuid(),
  bindingId: z.string().uuid(),
  connection: externalConnectionReferenceSchema,
  providerKey: integrationKeySchema,
  claimId: z.string().uuid(),
  expiresAt: z.string().datetime({ offset: true }),
}).strict();

export type ConnectionAuthorizationClaim = z.infer<typeof connectionAuthorizationClaimSchema>;
