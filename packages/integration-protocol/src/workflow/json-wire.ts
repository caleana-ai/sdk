import { visit } from "jsonc-parser";
import type { ContractValidation } from "./contract-validation.js";
export const decodeContract = <T>(
  wire: string,
  validate: (value: unknown) => ContractValidation<T>,
): ContractValidation<T> => {
  if (
    wire.length > 1048576 ||
    new TextEncoder().encode(wire).byteLength > 1048576
  )
    return { ok: false, code: "invalid-shape" };
  const objects: Set<string>[] = [];
  let depth = 0;
  const invalid = Symbol("invalid-json");
  const begin = () => {
    if (++depth > 64) throw invalid;
  };
  try {
    visit(
      wire,
      {
        onObjectBegin: () => {
          begin();
          objects.push(new Set());
        },
        onObjectProperty: (key) => {
          const keys = objects.at(-1);
          if (!keys || keys.has(key)) throw invalid;
          keys.add(key);
        },
        onObjectEnd: () => {
          objects.pop();
          depth--;
        },
        onArrayBegin: begin,
        onArrayEnd: () => {
          depth--;
        },
        onError: () => {
          throw invalid;
        },
      },
      {
        disallowComments: true,
        allowTrailingComma: false,
        allowEmptyContent: false,
      },
    );
    return validate(JSON.parse(wire));
  } catch {
    return { ok: false, code: "invalid-shape" };
  }
};
