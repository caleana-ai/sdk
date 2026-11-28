import type { ValidateFunction } from "ajv";
export const isBlankContractText = (value: string): boolean =>
  /^[\u0009-\u000d\u0020\u0085\u00a0\u1680\u2000-\u200a\u2028\u2029\u202f\u205f\u3000\ufeff]*$/u.test(
    value,
  );
export type ContractValidation<T> =
  | { ok: true; value: T }
  | { ok: false; code: "invalid-shape" | "invalid-reference" };
const validUnicode = (value: string): boolean => {
  for (let index = 0; index < value.length; index++) {
    const code = value.charCodeAt(index);
    if (code >= 0xdc00 && code <= 0xdfff) return false;
    if (code < 0xd800 || code > 0xdbff) continue;
    const low = value.charCodeAt(++index);
    if (!(low >= 0xdc00 && low <= 0xdfff)) return false;
  }
  return true;
};
const validJsonStrings = (value: unknown, depth = 0): boolean => {
  if (depth > 64) return false;
  if (typeof value === "string") return validUnicode(value);
  if (!value || typeof value !== "object") return true;
  return Object.entries(value).every(
    ([key, item]) => validUnicode(key) && validJsonStrings(item, depth + 1),
  );
};
export const parseContract = <T>(
  validate: ValidateFunction<T>,
  value: unknown,
  references: (value: T) => boolean = () => true,
): ContractValidation<T> => {
  if (!validJsonStrings(value) || !validate(value))
    return { ok: false, code: "invalid-shape" };
  if (!references(value)) return { ok: false, code: "invalid-reference" };
  return { ok: true, value };
};
