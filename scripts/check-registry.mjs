#!/usr/bin/env node
// Checks every published version of the public packages for the publishing identity and for
// personal or machine data in the registry metadata. npm metadata cannot be edited, and a
// version that other packages depend on cannot be unpublished, so a leak is effectively
// permanent: this runs after every publish and fails the release if one gets through.
import { readFileSync } from "node:fs"
import { pathToFileURL } from "node:url"

export const PUBLIC_PACKAGES = [
  { name: "@caleana-ai/integration-protocol", directory: "packages/integration-protocol" },
  { name: "@caleana-ai/integration-sdk", directory: "packages/integration-sdk" },
  { name: "@caleana-ai/plugin-sdk", directory: "packages/plugin-sdk" },
]
const ALLOWED_PUBLISHERS = new Set(["GitHub Actions", "caleana-engineering"])
const ALLOWED_MAINTAINERS = new Set(["caleana-engineering"])
const ALLOWED_EMAIL = /^(?:[\w.+-]+@caleana\.ai|npm-oidc-no-reply@github\.com)$/i
const PUBLIC_AUTHOR = "Caleana Engineering"

// Versions published before this check existed. Each stays listed only until npm removes it.
export const KNOWN_INCIDENTS = {
  "@caleana-ai/integration-protocol@1.0.0":
    "Published from an archive under /tmp (no personal data). Deprecated; deletion requested from npm support on 29 November 2026.",
  "@caleana-ai/integration-protocol@2.0.0":
    "Published from a local archive; _from and _resolved hold a local path. Deprecated; deletion requested from npm support on 29 November 2026.",
}

// Drive-letter or home-directory paths reveal a machine and usually a person's user name.
// GitHub-hosted runners build in /home/runner, which identifies no one.
const LOCAL_PATH = /[a-z]:[\\/](?:users|documents and settings)[\\/]|\/users\/[^/\s]+|\/home\/(?!runner\/)[^/\s]+/i
// A top-level domain is letters only, so package specifiers such as name@1.0.0 do not match.
const EMAIL = /[\w.+-]+@[\w-]+(?:\.[\w-]+)*\.[a-z]{2,}\b/gi

const strings = (value, path = "") =>
  typeof value === "string"
    ? [[path, value]]
    : value && typeof value === "object"
      ? Object.entries(value).flatMap(([key, child]) => strings(child, path ? `${path}.${key}` : key))
      : []

/** Lists identity and leak problems in one package's registry document (packument). */
export const findRegistryProblems = packument => {
  const problems = []
  for (const maintainer of packument.maintainers ?? [])
    if (!ALLOWED_MAINTAINERS.has(maintainer.name)) problems.push(`${packument.name}: maintainer ${maintainer.name} is not caleana-engineering`)
  for (const [version, manifest] of Object.entries(packument.versions ?? {})) {
    const id = `${packument.name}@${version}`
    if (KNOWN_INCIDENTS[id]) continue
    const found = []
    if (!ALLOWED_PUBLISHERS.has(manifest._npmUser?.name)) found.push(`published by ${manifest._npmUser?.name ?? "unknown"}`)
    for (const field of ["_from", "_resolved"])
      if (manifest[field] !== undefined && !/^https:\/\/registry\.npmjs\.org\//.test(manifest[field]))
        found.push(`${field} records a local source (publish from the package directory in the release workflow)`)
    const author = typeof manifest.author === "string" ? manifest.author : manifest.author?.name
    if (author !== undefined && author !== PUBLIC_AUTHOR) found.push(`author is ${author}`)
    for (const field of ["contributors", "maintainers"])
      for (const person of manifest[field] ?? []) {
        const name = typeof person === "string" ? person : person.name
        if (field === "contributors" || !ALLOWED_MAINTAINERS.has(name)) found.push(`${field} lists ${name}`)
      }
    for (const [path, text] of strings(manifest)) {
      if (path === "readme" || path.startsWith("dist.")) continue
      if (LOCAL_PATH.test(text)) found.push(`${path} contains a local machine path`)
      for (const email of text.match(EMAIL) ?? []) if (!ALLOWED_EMAIL.test(email)) found.push(`${path} contains the address ${email}`)
    }
    problems.push(...[...new Set(found)].map(problem => `${id}: ${problem}`))
  }
  return problems
}

const fetchPackument = async name => {
  const response = await fetch(`https://registry.npmjs.org/${name.replace("/", "%2f")}`, { headers: { accept: "application/json" } })
  if (response.status === 404) return null
  if (!response.ok) throw new Error(`${name}: registry returned ${response.status}`)
  return response.json()
}

// After a publish, the registry can take minutes to serve a new version.
const waitForLocalVersions = async ({ timeoutMs = 15 * 60_000, intervalMs = 20_000 } = {}) => {
  const wanted = PUBLIC_PACKAGES.map(({ name, directory }) => `${name}@${JSON.parse(readFileSync(`${directory}/package.json`, "utf8")).version}`)
  const deadline = Date.now() + timeoutMs
  for (;;) {
    const missing = []
    for (const id of wanted) {
      const at = id.lastIndexOf("@")
      const packument = await fetchPackument(id.slice(0, at))
      if (!packument?.versions?.[id.slice(at + 1)]) missing.push(id)
    }
    if (missing.length === 0) return
    if (Date.now() > deadline) throw new Error(`Not on the registry after ${timeoutMs / 60_000} minutes: ${missing.join(", ")}`)
    await new Promise(done => setTimeout(done, intervalMs))
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  if (process.argv.includes("--wait")) await waitForLocalVersions()
  const problems = []
  for (const { name } of PUBLIC_PACKAGES) {
    const packument = await fetchPackument(name)
    if (packument) problems.push(...findRegistryProblems(packument))
  }
  for (const [id, reason] of Object.entries(KNOWN_INCIDENTS)) console.log(`Known incident, excluded: ${id}. ${reason}`)
  if (problems.length) {
    for (const problem of problems) console.error(problem)
    console.error("Registry identity check failed: stop releasing, deprecate the affected versions and see RELEASE.md.")
    process.exit(1)
  }
  console.log(`Registry identity check passed for ${PUBLIC_PACKAGES.map(({ name }) => name).join(", ")}`)
}
