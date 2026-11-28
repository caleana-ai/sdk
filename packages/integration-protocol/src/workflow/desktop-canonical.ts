import canonicalize from "canonicalize";
import { decodeDesktopAction, decodeStagedBatch } from "./desktop-wire.js";
import type { ContractValidation } from "./contract-validation.js";

const canonical = <T>(
  decoded: ContractValidation<T>,
): ContractValidation<string> => {
  if (!decoded.ok) return decoded;
  const value = canonicalize(decoded.value);
  return value === undefined
    ? { ok: false, code: "invalid-shape" }
    : { ok: true, value };
};
// A canonical representation is hash input; only native authority can approve it.
export const canonicalizeDesktopAction = (wire: string) =>
  canonical(decodeDesktopAction(wire));
export const canonicalizeStagedBatch = (wire: string) =>
  canonical(decodeStagedBatch(wire));
