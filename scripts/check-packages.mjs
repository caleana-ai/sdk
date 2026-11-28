import assert from "node:assert/strict"
import { execFileSync } from "node:child_process"
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { resolve } from "node:path"
import { fileURLToPath } from "node:url"

const root = fileURLToPath(new URL("../", import.meta.url))
process.chdir(root)
const output = resolve("artifacts")
mkdirSync(output, { recursive: true })
writeFileSync(resolve(output, "anonymous.npmrc"), "")
writeFileSync(resolve(output, "anonymous-global.npmrc"), "")
const run = (args, cwd = root) =>
  execFileSync("npm", args, {
    cwd,
    encoding: "utf8",
    shell: process.platform === "win32",
    env: {
      ...process.env,
      NPM_CONFIG_USERCONFIG: resolve(output, "anonymous.npmrc"),
      NPM_CONFIG_GLOBALCONFIG: resolve(output, "anonymous-global.npmrc"),
      NPM_CONFIG_REGISTRY: "https://registry.npmjs.org",
    },
  })

// Each package may ship only compiled output plus the source its consumers build themselves.
const packages = [
  { directory: "packages/integration-protocol", allowed: /^(?:dist\/.*\.(?:js|d\.ts)|dist\/workflow\/generated\/[\w-]+\.schema\.json|fixtures\/.*\.json|rust\/(?:Cargo\.toml|Cargo\.lock|src\/.*\.rs))$/ },
  { directory: "packages/integration-sdk", allowed: /^(?:dist\/.*\.(?:js|d\.ts)|native\/(?:Cargo\.toml|Cargo\.lock|(?:src|tests)\/.*\.rs))$/ },
  { directory: "packages/plugin-sdk", allowed: /^dist\/.*\.(?:js|d\.ts)$/ },
]
const publicNames = new Set(packages.map(({ directory }) => JSON.parse(readFileSync(resolve(directory, "package.json"), "utf8")).name))
const archives = new Map()
for (const { directory, allowed } of packages) {
  const cwd = resolve(directory)
  const manifest = JSON.parse(readFileSync(resolve(cwd, "package.json"), "utf8"))
  assert.equal(manifest.publishConfig.registry, "https://registry.npmjs.org")
  assert.equal(manifest.publishConfig.access, "public")
  assert.equal(manifest.author, "Caleana Engineering")
  assert.equal(manifest.repository.url, "git+https://github.com/caleana-ai/sdk.git")
  assert.equal(manifest.repository.directory, directory)
  for (const section of ["dependencies", "peerDependencies"])
    for (const [name, version] of Object.entries(manifest[section] ?? {})) {
      assert.ok(!/^(?:workspace:|catalog:|file:|link:|git)/.test(version), `${manifest.name}: nonregistry dependency ${name}`)
      if (name.startsWith("@caleana-ai/")) assert.ok(publicNames.has(name), `${manifest.name}: private dependency ${name}`)
    }
  const [packed] = JSON.parse(run(["pack", "--json", "--ignore-scripts", "--pack-destination", output], cwd))
  const files = new Set(packed.files.map(({ path }) => path))
  for (const required of ["package.json", "README.md", "LICENSE"]) assert.ok(files.has(required), `${manifest.name}: missing ${required}`)
  const targets = value => (typeof value === "string" ? [value] : Object.values(value).flatMap(targets))
  const escape = text => text.replace(/[.+?^${}()|[\]\\]/g, "\\$&")
  for (const target of targets(manifest.exports)) {
    // Subpath patterns must match at least one packed file.
    const pattern = new RegExp(`^${target.replace(/^\.\//, "").split("*").map(escape).join("[^/]+")}$`)
    assert.ok([...files].some(path => pattern.test(path)), `${manifest.name}: missing entry ${target}`)
  }
  for (const path of files) {
    if (["package.json", "README.md", "LICENSE"].includes(path)) continue
    assert.ok(allowed.test(path) && !/\.test\./.test(path), `${manifest.name}: unexpected package file ${path}`)
    if (!/^dist\/.*\.(?:js|d\.ts)$/.test(path)) continue
    const text = readFileSync(resolve(cwd, path), "utf8")
    assert.ok(!/sourceMappingURL=/.test(text), `${manifest.name}: source map reference in ${path}`)
    assert.ok(!/\/(?:home|Users|media)\/[\w.-]+\//.test(text), `${manifest.name}: machine path in ${path}`)
    for (const [, name] of text.matchAll(/["'](@caleana-ai\/[^/"']+)/g)) assert.ok(publicNames.has(name), `${manifest.name}: private import ${name} in ${path}`)
  }
  archives.set(manifest.name, resolve(output, packed.filename))
  console.log(`Packed ${manifest.name}@${manifest.version}: ${files.size} files, public dependencies and entry points`)
}

const installExample = name => {
  const consumer = resolve(output, "consumer", name)
  rmSync(consumer, { recursive: true, force: true })
  cpSync(resolve("examples", name), consumer, { recursive: true, filter: path => !/(?:^|[\\/])(?:node_modules|dist)(?:[\\/]|$)/.test(path) })
  const manifest = JSON.parse(readFileSync(resolve(consumer, "package.json"), "utf8"))
  // Every public package resolves to its archive so the example proves the packed graph, not the registry.
  manifest.overrides = Object.fromEntries([...archives].map(([pkg, archive]) => [pkg, `file:${archive}`]))
  for (const section of ["dependencies", "devDependencies"])
    for (const pkg of Object.keys(manifest[section] ?? {})) if (archives.has(pkg)) manifest[section][pkg] = `file:${archives.get(pkg)}`
  writeFileSync(resolve(consumer, "package.json"), JSON.stringify(manifest, null, 2))
  run(["install", "--ignore-scripts", "--no-audit", "--no-fund"], consumer)
  run(["run", "typecheck"], consumer)
  return consumer
}

const plugin = installExample("web-plugin")
run(["run", "build"], plugin)
assert.ok(existsSync(resolve(plugin, "dist/index.html")))
assert.ok(existsSync(resolve(plugin, "dist/manifest.json")))
execFileSync(process.execPath, ["--input-type=module", "-e", `
  import assert from 'node:assert/strict';
  import { readFileSync } from 'node:fs';
  import { PluginManager, PluginProvider } from '@caleana-ai/plugin-sdk';
  import { parsePluginToHostMessage } from '@caleana-ai/plugin-sdk/protocol';
  import { pluginManifestSchema } from '@caleana-ai/plugin-sdk/manifest';
  assert.equal(typeof PluginManager, 'function');
  assert.equal(typeof PluginProvider, 'function');
  assert.equal(parsePluginToHostMessage({ type: 'UNKNOWN' }), null);
  assert.equal(pluginManifestSchema.parse(JSON.parse(readFileSync('manifest.json', 'utf8'))).name, 'Starter Plugin');
`], { cwd: plugin, stdio: "inherit" })

const integration = installExample("integration")
execFileSync(process.execPath, ["--input-type=module", "-e", `
  import assert from 'node:assert/strict';
  import { CaleanaClient } from '@caleana-ai/integration-sdk';
  import { integrationManifestSchema } from '@caleana-ai/integration-protocol/manifest';
  assert.equal(typeof CaleanaClient, 'function');
  assert.equal(typeof integrationManifestSchema.parse, 'function');
`], { cwd: integration, stdio: "inherit" })
console.log("Anonymous packed consumers: web plugin build and integration imports passed")
