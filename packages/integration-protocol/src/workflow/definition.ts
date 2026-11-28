import { z } from "zod";

const label = z
  .string()
  .trim()
  .min(1)
  .refine((value) => [...value].length <= 128);
export const controlSegmentSchema = z
  .object({
    role: z
      .string()
      .min(1)
      .max(128)
      .refine((role) => !["AXWebArea", "AXSecureTextField"].includes(role)),
    label: z.string().max(128),
    identifier: z.string().max(256),
  })
  .strict();
export const controlLocatorSchema = z
  .object({
    path: z.array(controlSegmentSchema).min(1).max(32),
  })
  .strict();
export type ControlLocator = z.infer<typeof controlLocatorSchema>;
const key = z.string().regex(/^[a-z][a-z0-9_]{0,31}$/);
export const workflowDefinitionSchema = z
  .object({
    schemaVersion: z.literal(2),
    executionKind: z.enum(["practice/v2", "desktop-semantic/v2"]),
    application: z
      .object({
        bundleId: z
          .string()
          .min(3)
          .max(200)
          .regex(/^[A-Za-z0-9.-]+$/),
        name: label,
      })
      .strict()
      .optional(),
    inputs: z
      .array(
        z
          .object({
            key,
            label,
            type: z.literal("text"),
            maxLength: z.number().int().min(1).max(4096),
          })
          .strict(),
      )
      .min(0)
      .max(16),
    steps: z
      .array(
        z.discriminatedUnion("kind", [
          z
            .object({
              kind: z.literal("set-field"),
              label,
              locator: controlLocatorSchema,
              inputKey: key,
              multiline: z.boolean(),
            })
            .strict(),
          z
            .object({
              kind: z.literal("clear-field"),
              label,
              locator: controlLocatorSchema,
              multiline: z.boolean(),
            })
            .strict(),
          z
            .object({
              kind: z.literal("press"),
              label,
              locator: controlLocatorSchema,
              check: z
                .object({
                  label,
                  role: z.enum(["AXStaticText", "AXTextField", "AXTextArea"]),
                  locator: controlLocatorSchema,
                  expected: z
                    .string()
                    .min(1)
                    .refine((value) => [...value].length <= 128),
                })
                .strict(),
            })
            .strict(),
        ]),
      )
      .min(1)
      .max(32),
  })
  .strict()
  .superRefine((definition, context) => {
    if (
      (definition.executionKind === "desktop-semantic/v2") !==
      Boolean(definition.application)
    )
      context.addIssue({
        code: "custom",
        message: "Desktop workflows require a reusable application identity",
      });
    if (definition.executionKind === "practice/v2" && !definition.inputs.length)
      context.addIssue({
        code: "custom",
        message: "Practice workflows require an input",
      });
    const keys = new Set(definition.inputs.map((input) => input.key));
    if (keys.size !== definition.inputs.length)
      context.addIssue({
        code: "custom",
        message: "Input keys must be unique",
      });
    for (const step of definition.steps) {
      const leaf = step.locator.path.at(-1)!;
      const role =
        step.kind === "press"
          ? "AXButton"
          : step.multiline
            ? "AXTextArea"
            : "AXTextField";
      if (
        leaf?.role !== role ||
        leaf?.label !== step.label ||
        (step.kind === "press" &&
          (step.check.locator.path.at(-1)?.role !== step.check.role ||
            step.check.locator.path.at(-1)?.label !== step.check.label))
      )
        context.addIssue({
          code: "custom",
          message: "Control locators must identify the declared role and label",
        });
      if (step.kind === "set-field" && !keys.has(step.inputKey))
        context.addIssue({
          code: "custom",
          message: "Every field must reference a declared input",
        });
    }
  });
export type WorkflowDefinition = z.infer<typeof workflowDefinitionSchema>;
export const parseWorkflowInputs = (
  definition: WorkflowDefinition,
  supplied: unknown,
): Record<string, string> => {
  const shape = Object.fromEntries(
    definition.inputs.map((input) => [
      input.key,
      z.string().min(1).max(input.maxLength),
    ]),
  );
  return z.object(shape).strict().parse(supplied);
};
export const executionReviewSchema = z
  .object({
    reviewId: z.string().uuid(),
    versionId: z.string().uuid(),
    expiresAt: z.number(),
    targetName: z.string(),
    steps: z.array(z.string()),
  })
  .strict();
export type ExecutionReview = z.infer<typeof executionReviewSchema>;
export const nativeStatusSchema = z
  .object({
    available: z.boolean(),
    accessibility: z.boolean(),
    screenRecording: z.boolean(),
    account: z.string(),
    serviceOrigin: z.string(),
    execution: z
      .object({
        sessionId: z.string().uuid(),
        runId: z.string().uuid(),
        controlId: z.string().uuid(),
        message: z.string().max(512).nullable().optional(),
        state: z.enum([
          "starting",
          "running",
          "pause-requested",
          "paused",
          "resume-requested",
          "stopping",
        ]),
      })
      .strict()
      .nullable(),
  })
  .strict();
export type NativeStatus = z.infer<typeof nativeStatusSchema>;

export const workflowActivationSchema = z
  .object({ sessionId: z.string().uuid(), activationId: z.string().uuid() })
  .strict();
export type WorkflowActivation = z.infer<typeof workflowActivationSchema>;
