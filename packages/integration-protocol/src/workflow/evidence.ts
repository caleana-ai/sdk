import type { ValidateFunction } from "ajv";
import validateValidator from "./generated/recording-manifest.validator.js";
import { validSourceGapRanges } from "./source-ranges.js";
import { parseContract } from "./contract-validation.js";
import type { ContractValidation } from "./contract-validation.js";
import { decodeContract } from "./json-wire.js";
import schema from "./generated/recording-manifest.schema.json" with { type: "json" };
import type {
  RecordingManifest,
  ApplicationGrant,
  ContextEpoch,
  CaptureFrame,
} from "./generated/recording-manifest.js";
export type {
  RecordingManifest,
  ApplicationGrant,
  ApplicationIdentity,
  CaptureGrant,
  ContextEpoch,
  CaptureSurface,
  CaptureInput,
  ObservedInput,
  SemanticHint,
  CaptureFrame,
  RedactionRect,
  CaptureGap,
  CaptureTermination,
  CaptureAttribution,
  CaptureWindows,
  CaptureCoordinateSpace,
  SourcePoint,
  SourceCrop,
  SourceMeasure,
  SourceInteger,
  PointerPhase,
  ScrollUnit,
} from "./generated/recording-manifest.js";
const validate = validateValidator as ValidateFunction<RecordingManifest>;

const validReferences = (value: RecordingManifest): boolean => {
  const { durationMs: duration } = value;
  const ids = new Set([value.captureId]);
  const claim = (id: string): boolean => {
    if (ids.has(id)) return false;
    ids.add(id);
    return true;
  };
  if (!claim(value.scope.id)) return false;
  const applications = new Map<string, ApplicationGrant>();
  const surfaceOwners = new Map<string, string>();
  for (const grant of value.scope.applications) {
    if (!claim(grant.id)) return false;
    applications.set(grant.id, grant);
    if (grant.windows.kind === "selected")
      for (const surface of grant.windows.surfaceIds) {
        if (surfaceOwners.has(surface)) return false;
        surfaceOwners.set(surface, grant.id);
      }
  }
  const spaces = new Set<string>();
  for (const space of value.coordinateSpaces) {
    if (!claim(space.id) || spaces.has(space.id)) return false;
    spaces.add(space.id);
  }
  const registerSurface = (
    grant: ApplicationGrant,
    surface: string,
  ): boolean => {
    const owner = surfaceOwners.get(surface);
    if (owner !== undefined) return owner === grant.id;
    if (grant.windows.kind !== "application") return false;
    surfaceOwners.set(surface, grant.id);
    return true;
  };
  const contexts = new Map<string, ContextEpoch>();
  const epochs = new Map<string, { sequence: number; end: number }>();
  let lastStart = 0;
  for (const context of value.contexts) {
    if (!claim(context.id)) return false;
    const grant = applications.get(context.scopeApplicationId);
    if (!grant) return false;
    if (!registerSurface(grant, context.surfaceId)) return false;
    const end = context.endedMs ?? duration;
    if (
      context.startedMs < lastStart ||
      context.startedMs > end ||
      end > duration ||
      context.surface.width * context.surface.height > 16000000
    )
      return false;
    const previous = epochs.get(context.surfaceId) ?? { sequence: 0, end: 0 };
    if (
      context.sequence !== previous.sequence + 1 ||
      context.startedMs < previous.end
    )
      return false;
    epochs.set(context.surfaceId, { sequence: context.sequence, end });
    lastStart = context.startedMs;
    contexts.set(context.id, context);
  }
  const frames = new Map<string, CaptureFrame>();
  let totalBytes = 0;
  for (const frame of value.frames) {
    if (!claim(frame.id)) return false;
    const context = contexts.get(frame.contextId);
    if (
      !context ||
      frame.startedMs < context.startedMs ||
      frame.startedMs > frame.completedMs ||
      frame.completedMs > (context.endedMs ?? duration)
    )
      return false;
    const crop = frame.sourceCrop;
    if (
      !spaces.has(crop.spaceId) ||
      crop.width <= 0 ||
      crop.height <= 0 ||
      crop.width * crop.height > 16000000 ||
      Math.abs(crop.x + crop.width) > Number.MAX_SAFE_INTEGER ||
      Math.abs(crop.y + crop.height) > Number.MAX_SAFE_INTEGER
    )
      return false;
    if (
      frame.redactions.some(
        (rect) =>
          rect.width <= 0 ||
          rect.height <= 0 ||
          rect.x + rect.width > 1 ||
          rect.y + rect.height > 1,
      )
    )
      return false;
    totalBytes += frame.byteLength;
    frames.set(frame.id, frame);
  }
  if (totalBytes > 67108864 || value.frameCount !== frames.size) return false;
  const sequences = new Set<number>();
  const eventsBySequence = new Map(
    value.events.map((event) => [event.sequence, event]),
  );
  let lastSequence = 0;
  let lastTime = 0;
  for (const event of value.events) {
    if (!claim(event.id)) return false;
    const time = event.occurredMs;
    if (
      event.sequence <= lastSequence ||
      event.sequence > value.finalSequence ||
      time < lastTime ||
      time > event.receivedMs ||
      event.receivedMs > duration
    )
      return false;
    lastSequence = event.sequence;
    lastTime = time;
    sequences.add(event.sequence);
    if (
      event.privacy === "excluded" &&
      (event.input.kind !== "unknown" || event.semantic !== undefined)
    )
      return false;
    if (
      event.input.kind === "unknown" &&
      ["secure-excluded", "scope-excluded", "privacy-excluded"].includes(
        event.input.reason,
      ) &&
      event.privacy !== "excluded"
    )
      return false;
    const noPayload =
      event.input.kind === "unknown" && event.semantic === undefined;
    const excluded = event.privacy === "excluded";
    if (
      excluded &&
      (event.beforeFrameId !== undefined || event.afterFrameId !== undefined)
    )
      return false;
    const attribution = event.attribution;
    if (attribution.kind === "unattributed") {
      if (!noPayload || !excluded) return false;
    } else {
      const grant = applications.get(attribution.scopeApplicationId);
      if (!grant) return false;
      if (attribution.kind === "application") {
        if (!noPayload || (grant.windows.kind !== "application" && !excluded))
          return false;
      } else {
        if (
          !registerSurface(grant, attribution.surfaceId) ||
          (event.input.kind === "unknown" &&
            event.input.reason === "scope-excluded")
        )
          return false;
      }
    }
    if (
      (event.input.kind === "pointer" || event.input.kind === "scroll") &&
      !spaces.has(event.input.point.spaceId)
    )
      return false;
    if (
      event.input.kind === "key" &&
      new Set(event.input.modifiers).size !== event.input.modifiers.length
    )
      return false;
    for (const [id, before] of [
      [event.beforeFrameId, true],
      [event.afterFrameId, false],
    ] as const) {
      if (id === undefined) continue;
      const frame = frames.get(id),
        context = frame && contexts.get(frame.contextId);
      if (!frame || !context) return false;
      const scoped =
        attribution.kind !== "unattributed" &&
        context.scopeApplicationId === attribution.scopeApplicationId &&
        (attribution.kind === "application" ||
          context.surfaceId === attribution.surfaceId);
      if (
        !scoped ||
        (before && frame.completedMs > time) ||
        (!before && frame.startedMs < time)
      )
        return false;
    }
  }

  const losses = new Set<number>();
  if (!validSourceGapRanges(value.gaps, value.finalSequence)) return false;
  for (const gap of value.gaps) {
    if (!claim(gap.id)) return false;
    if (gap.code === "input-loss")
      for (
        let sequence = gap.fromSequence;
        sequence <= gap.toSequence;
        sequence++
      ) {
        const event = eventsBySequence.get(sequence);
        if (
          event &&
          !(
            event.input.kind === "unknown" &&
            event.input.reason === "input-lost"
          )
        )
          return false;
        losses.add(sequence);
      }
    if (gap.code === "secure-exclusion" || gap.code === "scope-exclusion")
      for (
        let sequence = gap.fromSequence;
        sequence <= gap.toSequence;
        sequence++
      ) {
        const event = eventsBySequence.get(sequence);
        const reason =
          gap.code === "secure-exclusion"
            ? "secure-excluded"
            : "scope-excluded";
        if (
          !event ||
          event.input.kind !== "unknown" ||
          event.input.reason !== reason
        )
          return false;
      }
  }
  for (let sequence = 1; sequence <= value.finalSequence; sequence++)
    if (!sequences.has(sequence) && !losses.has(sequence)) return false;
  if (
    value.events.some(
      (event) =>
        event.input.kind === "unknown" &&
        event.input.reason === "input-lost" &&
        !losses.has(event.sequence),
    )
  )
    return false;
  return true;
};
export const parseRecordingManifest = (
  value: unknown,
): ContractValidation<RecordingManifest> =>
  parseContract(validate, value, validReferences);
export const decodeRecordingManifest = (
  wire: string,
): ContractValidation<RecordingManifest> =>
  decodeContract(wire, parseRecordingManifest);
