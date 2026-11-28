import assert from "node:assert/strict"
import { execFileSync } from "node:child_process"
import { createHash } from "node:crypto"
import { readFileSync } from "node:fs"

// Dependency order: the SDKs pin the protocol version published before them.
for (const directory of ["packages/integration-protocol", "packages/integration-sdk", "packages/plugin-sdk"]) {
  const pkg = JSON.parse(readFileSync(`${directory}/package.json`, "utf8"))
  const archive = `./artifacts/${pkg.name.replace("@", "").replace("/", "-")}-${pkg.version}.tgz`
  const [packed] = JSON.parse(execFileSync("npm", ["pack", "--json", "--dry-run", "--ignore-scripts"], { cwd: directory, encoding: "utf8" }))
  const verified = `sha512-${createHash("sha512").update(readFileSync(archive)).digest("base64")}`
  assert.equal(packed.integrity, verified, `${pkg.name}@${pkg.version} differs from the archive that verify checked`)
  let existing = null
  try {
    existing = JSON.parse(execFileSync("npm", ["view", `${pkg.name}@${pkg.version}`, "dist.integrity", "--json", "--registry=https://registry.npmjs.org"], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }))
  } catch (error) {
    if (!String(error.stderr).includes("E404")) throw error
  }
  if (existing) {
    assert.equal(existing, verified, `Published ${pkg.name}@${pkg.version} has different contents; bump its version`)
    console.log(`${pkg.name}@${pkg.version} is already published with the verified contents`)
    continue
  }
  // Publishing the package directory, not the archive path, keeps local file paths out of the registry metadata.
  execFileSync("npm", ["publish", "--access", "public", "--provenance", "--ignore-scripts"], { cwd: directory, stdio: "inherit" })
}
