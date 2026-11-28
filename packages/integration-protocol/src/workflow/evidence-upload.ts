import type { ValidateFunction } from "ajv";
import validateValidator from "./generated/capture-admission.validator.js";
import receiptValidator from "./generated/capture-admission-receipt.validator.js";
import sourceNoticesValidator from "./generated/source-notices.validator.js";
import canonicalize from "canonicalize";
import { parseContract } from "./contract-validation.js";
import type { ContractValidation } from "./contract-validation.js";
import { decodeContract } from "./json-wire.js";
import { parseRecordingManifest, decodeRecordingManifest } from "./evidence.js";
import schema from "./generated/capture-admission.schema.json" with { type: "json" };
import type { CaptureAdmission } from "./generated/capture-admission.js";
export type {
  CaptureAdmission,
  CaptureReview,
  SourceNotice,
  SourceNoticeReason,
} from "./generated/capture-admission.js";
const validate = validateValidator as ValidateFunction<CaptureAdmission>;
const validSourceNotices = ({
  manifest: source,
  notices,
}: Pick<CaptureAdmission, "manifest" | "notices">): boolean => {
  const ids = new Set([
    source.captureId,
    source.scope.id,
    ...source.scope.applications.map((app) => app.id),
    ...source.coordinateSpaces.map((space) => space.id),
    ...source.contexts.map((context) => context.id),
    ...source.frames.map((frame) => frame.id),
    ...source.events.map((event) => event.id),
    ...source.gaps.map((gap) => gap.id),
  ]);
  const owners = new Map<string, string>();
  for (const app of source.scope.applications)
    if (app.windows.kind === "selected")
      for (const id of app.windows.surfaceIds) owners.set(id, app.id);
  for (const context of source.contexts)
    owners.set(context.surfaceId, context.scopeApplicationId);
  for (const event of source.events)
    if (event.attribution.kind === "surface")
      owners.set(
        event.attribution.surfaceId,
        event.attribution.scopeApplicationId,
      );
  const sourceIds = new Set(ids),
    noticeIds = new Set(notices.map((notice) => notice.id));
  for (const surfaceId of owners.keys()) ids.add(surfaceId);
  for (const notice of notices)
    if (notice.target.kind === "surface") {
      if (
        !owners.has(notice.target.surfaceId) &&
        (sourceIds.has(notice.target.surfaceId) ||
          noticeIds.has(notice.target.surfaceId))
      )
        return false;
      ids.add(notice.target.surfaceId);
    }
  for (const notice of notices) {
    if (
      ids.has(notice.id) ||
      notice.startedMs > notice.completedMs ||
      notice.completedMs > source.durationMs
    )
      return false;
    ids.add(notice.id);
    if (
      (notice.reason === "input-unavailable" &&
        notice.target.kind !== "unattributed") ||
      ((notice.reason === "privacy-withheld" ||
        notice.reason === "accessibility-incomplete") &&
        notice.target.kind !== "surface")
    )
      return false;
    if (notice.target.kind === "unattributed") continue;
    const applicationId = notice.target.scopeApplicationId;
    const grant = source.scope.applications.find(
      (app) => app.id === applicationId,
    );
    if (!grant) return false;
    if (notice.target.kind === "application") {
      if (grant.windows.kind !== "application") return false;
    } else {
      const owner = owners.get(notice.target.surfaceId);
      if (owner ? owner !== grant.id : grant.windows.kind !== "application")
        return false;
      owners.set(notice.target.surfaceId, grant.id);
    }
  }
  return true;
};
const sourceNotices = sourceNoticesValidator as ValidateFunction<
  Pick<CaptureAdmission, "manifest" | "notices">
>;
export const parseSourceNotices = (
  value: unknown,
): ContractValidation<Pick<CaptureAdmission, "manifest" | "notices">> =>
  parseContract(
    sourceNotices,
    value,
    (source) =>
      parseRecordingManifest(source.manifest).ok && validSourceNotices(source),
  );
const validSelection = (value: CaptureAdmission): boolean => {
  if (!validSourceNotices(value)) return false;
  if (
    !parseRecordingManifest(value.manifest).ok ||
    !value.review.metadataReviewed
  )
    return false;
  const { manifest, review } = value;
  if (
    manifest.frames.some((frame) => frame.privacy === "needs-review") ||
    manifest.events.some((event) => event.privacy === "needs-review")
  )
    return false;
  const frames = new Set(
    manifest.frames
      .filter((frame) => frame.privacy === "inspected")
      .map((frame) => frame.id),
  );
  if (
    frames.size !== review.frameIds.length ||
    !review.frameIds.every(
      (id, index) =>
        frames.has(id) && (index === 0 || id > review.frameIds[index - 1]!),
    )
  )
    return false;
  const events = new Set(
    manifest.events
      .filter(
        (event) =>
          event.privacy !== "excluded" &&
          !(
            event.input.kind === "unknown" &&
            event.input.reason === "input-lost"
          ),
      )
      .map((event) => event.sequence),
  );
  let last = 0;
  for (const range of review.eventRanges) {
    if (range.fromSequence > range.toSequence || range.fromSequence <= last)
      return false;
    for (
      let sequence = range.fromSequence;
      sequence <= range.toSequence;
      sequence++
    )
      if (!events.delete(sequence)) return false;
    last = range.toSequence;
  }
  return events.size === 0;
};
export const parseCaptureAdmission = (
  value: unknown,
): ContractValidation<CaptureAdmission> =>
  parseContract(validate, value, validSelection);
export const decodeCaptureAdmission = (
  wire: string,
): ContractValidation<CaptureAdmission> =>
  decodeContract(wire, parseCaptureAdmission);
export const canonicalizeRecordingManifestPayload = (
  wire: string,
): ContractValidation<string> => {
  const parsed = decodeRecordingManifest(wire);
  if (!parsed.ok) return parsed;
  const { manifestDigest: _digest, ...payload } = parsed.value;
  const value = canonicalize(payload);
  return value === undefined
    ? { ok: false, code: "invalid-shape" }
    : { ok: true, value };
};
export const canonicalizeCaptureAdmission = (
  wire: string,
): ContractValidation<string> => {
  const parsed = decodeCaptureAdmission(wire);
  if (!parsed.ok) return parsed;
  const value = canonicalize(parsed.value);
  return value === undefined
    ? { ok: false, code: "invalid-shape" }
    : { ok: true, value };
};

import type { CaptureAdmissionReceipt } from "./generated/capture-admission-receipt.js";
export type {
  CaptureAdmissionReceipt,
  CaptureUploadState,
} from "./generated/capture-admission-receipt.js";
const receipt = receiptValidator as ValidateFunction<CaptureAdmissionReceipt>;
export const parseCaptureAdmissionReceipt = (
  value: unknown,
): ContractValidation<CaptureAdmissionReceipt> => parseContract(receipt, value);
