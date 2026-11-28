import { z } from "zod"

const id = z.string().uuid()
const instant = z.string().datetime({ offset: true })
export const WORKFLOW_HANDOFF_INPUT_BYTES = 65_536
export const workflowHandoffInputValuesSchema = z.record(
  z.string().min(1).max(128),
  z.union([z.string().max(16_000), z.number().finite(), z.boolean()]),
).refine(value => Object.keys(value).length <= 16, "At most 16 workflow inputs are supported")
  .refine(value => new TextEncoder().encode(JSON.stringify(value)).byteLength <= WORKFLOW_HANDOFF_INPUT_BYTES,
    "Workflow handoff inputs exceed the 64 KiB transfer limit")

export const workflowHandoffStatusSchema = z.enum([
  "offered", "bound", "declined", "cancelled", "expired",
])
export const workflowRunReceiptSchema = z.object({
  id,
  status: z.enum([
    "prepared", "running", "cancel_requested", "verified", "failed",
    "partial", "indeterminate", "cancelled", "expired",
  ]),
  verifiedSteps: z.number().int().min(0).max(32),
}).strict()
export const workflowHandoffOfferSchema = z.object({
  id,
  versionId: id,
  environmentId: id,
  sessionId: id,
  name: z.string().min(1).max(512),
  inputs: workflowHandoffInputValuesSchema,
  expiresAt: instant,
}).strict()
export const workflowHandoffSchema = workflowHandoffOfferSchema.extend({
  runId: id.nullable(),
  status: workflowHandoffStatusSchema,
  receipt: workflowRunReceiptSchema.nullable(),
}).strict().superRefine((handoff, context) => {
  if ((handoff.status === "bound") !== (handoff.runId !== null)) {
    context.addIssue({ code: "custom", path: ["runId"], message: "Only a bound handoff has a run" })
  }
  if (handoff.receipt !== null && handoff.receipt.id !== handoff.runId) {
    context.addIssue({ code: "custom", path: ["receipt"], message: "Receipt must identify the exact bound run" })
  }
})

export const workflowPresenceRequestSchema = z.object({
  workspaceId: id,
  installationId: id,
  incarnationId: id,
  label: z.string().trim().min(1).max(120),
  available: z.boolean(),
}).strict()
export const workflowPresenceResponseSchema = z.object({
  environmentId: id,
  offers: z.array(workflowHandoffSchema).max(20),
}).strict()
export const prepareWorkflowHandoffSchema = z.object({
  incarnationId: id,
  runId: id,
  commitment: z.string().regex(/^[a-f0-9]{64}$/),
  versionId: id,
  sessionId: id,
  inputs: workflowHandoffInputValuesSchema,
}).strict()
export const declineWorkflowHandoffSchema = z.object({ incarnationId: id }).strict()

export type WorkflowHandoff = z.infer<typeof workflowHandoffSchema>
export type WorkflowHandoffOffer = z.infer<typeof workflowHandoffOfferSchema>
export type WorkflowPresenceRequest = z.infer<typeof workflowPresenceRequestSchema>
export type WorkflowPresenceResponse = z.infer<typeof workflowPresenceResponseSchema>
export type PrepareWorkflowHandoff = z.infer<typeof prepareWorkflowHandoffSchema>
