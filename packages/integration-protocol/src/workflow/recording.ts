import { z } from "zod";
import { invocationContextSchema } from "../invocation-context.js";
import {
  controlLocatorSchema,
  workflowDefinitionSchema,
} from "./definition.js";

const text = z.string().max(1024);
const label = z.string().min(1).max(128);
export const recordingElementSchema = z
  .object({
    role: z.enum(["AXTextField", "AXTextArea", "AXStaticText", "AXButton"]),
    label,
    value: text,
    locator: controlLocatorSchema,
  })
  .strict();
export const recordingEventSchema = z
  .object({
    id: z.string().uuid(),
    sequence: z.number().int().positive(),
    elapsedMs: z.number().int().min(0).max(300000),
    kind: z.enum(["set-field", "press", "unsupported"]),
    role: z.string().max(128),
    label: z.string().max(128),
    locator: controlLocatorSchema,
    before: z.array(recordingElementSchema).max(80),
    after: z.array(recordingElementSchema).max(80),
  })
  .strict();
const controlRef = z.string().uuid();
export const capturedInteractionSchema = z
  .object({
    id: z.string().uuid(),
    sequence: z.number().int().positive(),
    occurredMs: z.number().int().min(0).max(301000),
    receivedMs: z.number().int().min(0).max(301000),
    kind: z.enum([
      "edit",
      "selection",
      "copy",
      "activate",
      "scroll",
      "unknown",
    ]),
    controlRef: controlRef.optional(),
  })
  .strict();
export const capturedObservationSchema = z
  .object({
    id: z.string().uuid(),
    scopeId: z.string().uuid(),
    startedMs: z.number().int().min(0).max(301000),
    completedMs: z.number().int().min(0).max(301000),
    complete: z.boolean(),
    controls: z.array(recordingElementSchema.extend({ controlRef })).max(80),
  })
  .strict();
export const recordingEvidenceSchema = z
  .object({
    schemaVersion: z.literal(3),
    sessionId: z.string().uuid(),
    application: z
      .object({
        bundleId: z
          .string()
          .min(3)
          .max(200)
          .regex(/^[A-Za-z0-9.-]+$/),
        name: label,
      })
      .strict(),
    durationMs: z.number().int().min(1).max(301000),
    termination: z.enum(["stopped", "interrupted", "limit"]),
    issues: z.array(z.string().min(1).max(128)).max(16),
    interactions: z.array(capturedInteractionSchema).max(4096),
    observations: z.array(capturedObservationSchema).max(4096),
  })
  .strict()
  .superRefine((log, context) => {
    const ids = new Set<string>();
    let received = -1;
    for (const [index, input] of log.interactions.entries()) {
      if (
        input.sequence !== index + 1 ||
        ids.has(input.id) ||
        input.occurredMs > input.receivedMs ||
        input.receivedMs < received ||
        input.receivedMs > log.durationMs
      )
        context.addIssue({
          code: "custom",
          message: "Capture input ordering is incomplete",
        });
      ids.add(input.id);
      received = input.receivedMs;
    }
    let completed = -1;
    for (const observation of log.observations) {
      if (
        ids.has(observation.id) ||
        observation.startedMs > observation.completedMs ||
        observation.completedMs < completed ||
        observation.completedMs > log.durationMs ||
        new Set(observation.controls.map((control) => control.controlRef))
          .size !== observation.controls.length
      )
        context.addIssue({
          code: "custom",
          message: "Capture observation ordering is incomplete",
        });
      ids.add(observation.id);
      completed = observation.completedMs;
    }
  });
export const workflowInferenceRequestSchema = z
  .object({
    invocationContext: invocationContextSchema,
    workspaceId: z.string().uuid(),
    brief: z.string().trim().min(1).max(2000),
    evidence: recordingEvidenceSchema,
  })
  .strict();
export const workflowProposalSchema = z
  .object({
    id: z.string().uuid(),
    captureId: z.string().uuid(),
    name: label,
    description: z.string().max(1024),
    definition: workflowDefinitionSchema.nullable(),
    evidence: z
      .array(
        z
          .object({
            stepIndex: z.number().int().min(0).max(31),
            eventIds: z.array(z.string().uuid()).min(1).max(4096),
          })
          .strict(),
      )
      .max(32),
    unresolved: z.array(z.string().min(1).max(512)).max(64),
    coverage: z
      .array(
        z
          .object({
            interactionId: z.string().uuid(),
            disposition: z.enum(["compiled", "supporting", "unresolved"]),
            stepIndex: z.number().int().min(0).max(31).optional(),
          })
          .strict(),
      )
      .max(4096),
    provenance: z
      .object({
        promptName: z.string().max(200),
        promptVersion: z.number().int().positive(),
        model: z.string().max(128),
      })
      .strict(),
  })
  .strict();
export const recordingStatusSchema = z
  .object({
    phase: z.enum([
      "idle",
      "preparing",
      "recording",
      "stopping",
      "captured",
      "inferring",
      "proposed",
      "failed",
    ]),
    applicationName: z.string(),
    captureId: z.string().uuid().nullable(),
    eventCount: z.number().int().min(0),
    frameCount: z.number().int().min(0),
    durationMs: z.number().min(0),
    issues: z.array(z.string()),
    preview: z.array(z.string()),
  })
  .strict();
export type CapturedInteraction = z.infer<typeof capturedInteractionSchema>;
export type CapturedObservation = z.infer<typeof capturedObservationSchema>;
export type RecordingEvidence = z.infer<typeof recordingEvidenceSchema>;
export type RecordingEvent = z.infer<typeof recordingEventSchema>;
export type WorkflowInferenceRequest = z.infer<
  typeof workflowInferenceRequestSchema
>;
export type WorkflowProposal = z.infer<typeof workflowProposalSchema>;
export type RecordingStatus = z.infer<typeof recordingStatusSchema>;
