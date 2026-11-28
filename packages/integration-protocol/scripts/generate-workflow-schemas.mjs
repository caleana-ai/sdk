import { execFileSync } from "node:child_process";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import unicodeLengthRuntime from "ajv/dist/runtime/ucs2length.js";
import { Ajv } from "ajv";
import standalone from "ajv/dist/standalone/index.js";
import { _ } from "ajv/dist/compile/codegen/index.js";
import { compile } from "json-schema-to-typescript";
const root = fileURLToPath(new URL("../", import.meta.url));
const schemas = JSON.parse(
  execFileSync(
    "cargo",
    [
      "run",
      "--quiet",
      "--locked",
      "--manifest-path",
      `${root}rust/Cargo.toml`,
      "--bin",
      "workflow-schemas",
    ],
    {
      encoding: "utf8",
    },
  ),
);
const check = process.argv.includes("--check");
await mkdir(`${root}src/workflow/generated`, { recursive: true });
for (const [name, schema] of Object.entries(schemas)) {
  const type = name
    .split("-")
    .map((word) => word[0].toUpperCase() + word.slice(1))
    .join("");
  const contents = {
    [`${name}.schema.json`]: JSON.stringify(schema, null, 2) + "\n",
    [`${name}.ts`]: await compile(schema, type, {
      bannerComment:
        "/* Generated from integration-protocol/rust. Run pnpm generate:workflow. */",
      additionalProperties: false,
      maxItems: -1,
    }),
  };
  for (const [file, content] of Object.entries(contents)) {
    const path = `${root}src/workflow/generated/${file}`;
    if (check) {
      if ((await readFile(path, "utf8")) !== content)
        throw new Error(`Generated contract drift: ${file}`);
    } else await writeFile(path, content);
  }
}

// Compile only during generation: desktop renderers forbid runtime evaluation.
const ajv = new Ajv({
  strict: true,
  allErrors: false,
  validateFormats: true,
  code: {
    source: true,
    esm: true,
    formats: _`({"date-time": function(value) { const date = new Date(value); return Number.isFinite(date.getTime()) && date.toISOString() === value; }})`,
  },
});
ajv.addFormat(
  "uuid",
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/,
);
ajv.addFormat("date-time", (value) => {
  const date = new Date(value);
  return Number.isFinite(date.getTime()) && date.toISOString() === value;
});
const admission = schemas["capture-admission"];
const validationSchemas = {
  ...schemas,
  "source-notices": {
    type: "object",
    additionalProperties: false,
    required: ["manifest", "notices"],
    properties: {
      manifest: admission.properties.manifest,
      notices: admission.properties.notices,
    },
    definitions: admission.definitions,
  },
};
for (const [name, schema] of Object.entries(validationSchemas)) {
  const validate = ajv.compile(schema);
  const content =
    "// @ts-nocheck\n/* Generated validators. Run pnpm generate:workflow. */\n" +
    `const unicodeLength = ${unicodeLengthRuntime.default.toString()};\n` +
    standalone(ajv, validate).replaceAll(
      'require("ajv/dist/runtime/ucs2length").default',
      "unicodeLength",
    ) +
    "\n";
  const file = `${root}src/workflow/generated/${name}.validator.ts`;
  if (check) {
    if ((await readFile(file, "utf8")) !== content)
      throw new Error(`Generated validator drift: ${name}`);
  } else await writeFile(file, content);
}
