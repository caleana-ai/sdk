import assert from "node:assert/strict"
import test from "node:test"
import { DocumentApi } from "./document-api.js"
import type { DocumentGenerationInput } from "./types.js"

const id = "00000000-0000-4000-8000-000000000001"
const generationInput: DocumentGenerationInput = {
  requestId: id, ownerResourceId: id, outputInstanceId: id, expectedCurrentRevisionId: null,
  expectedConfigurationToken: "a".repeat(64), transcriptFreshness: [], sources: [],
  invocationContext: { temporal: { capturedAt: "2026-09-11T00:00:00.000Z", localDate: "2026-09-11", timeZone: "Australia/Melbourne", locale: "en-AU" } },
}

test("validates generation fan-in before making a request", async () => {
  let called = false
  const api = new DocumentApi("http://api", "api_test", async () => {
    called = true
    return new Response("{}")
  })
  await assert.rejects(() => api.generate(id, { requestId: id, ownerResourceId: id, outputInstanceId: id, expectedCurrentRevisionId: null, expectedConfigurationToken: "a".repeat(64), transcriptFreshness: [], invocationContext: { temporal: { capturedAt: "2026-09-11T00:00:00.000Z", localDate: "2026-09-11", timeZone: "Australia/Melbourne", locale: "en-AU" } }, sources: Array.from({ length: 33 }, () => ({ kind: "session", id, revision: "0", role: "primary" })) }), /at most 32/)
  assert.equal(called, false)
})

test("uses JSON ticket transport and immutable byte upload endpoints", async () => {
  const calls: Array<{ url: string; method?: string; contentType?: string | null }> = []
  const api = new DocumentApi("http://api", "api_test", async (url, init) => {
    calls.push({ url: String(url), method: init?.method, contentType: new Headers(init?.headers).get("content-type") })
    return new Response(JSON.stringify({ uploadId: id, documentId: id, uploadUrl: `/document-uploads/${id}/content`, expiresAt: "2026-09-11T00:05:00.000Z" }), { status: 201 })
  })
  await api.createUpload({ ownerResourceId: id, title: "a", fileName: "a.txt", mimeType: "text/plain", byteSize: 1 })
  await api.uploadBytes(id, new Uint8Array([1]))
  assert.deepEqual(calls.map((call) => [call.url, call.method]), [["http://api/document-uploads", "POST"], [`http://api/document-uploads/${id}/content`, "PUT"]])
  assert.deepEqual(calls.map((call) => call.contentType), ["application/json", "application/octet-stream"])
})

test("uses JSON transport for document generation", async () => {
  let request: Request | undefined
  const api = new DocumentApi("http://api", "api_test", async (url, init) => {
    request = new Request(String(url), init)
    return new Response(JSON.stringify({ requestId: id, documentId: id, revisionId: id, revisionNumber: 1 }), { status: 201 })
  })
  const input = {
    requestId: id,
    ownerResourceId: id,
    outputInstanceId: id,
    expectedCurrentRevisionId: null, expectedConfigurationToken: "a".repeat(64), transcriptFreshness: [],
    invocationContext: { temporal: { capturedAt: "2026-09-11T00:00:00.000Z", localDate: "2026-09-11", timeZone: "Australia/Melbourne", locale: "en-AU" } },
    sources: [{ kind: "session" as const, id, revision: "0", role: "primary" as const }],
  }

  await api.generate(id, input)

  assert.equal(request?.headers.get("content-type"), "application/json")
  assert.deepEqual(await request?.json(), input)
})

test("rejects malformed document API responses at the SDK boundary", async () => {
  const api = new DocumentApi("http://api", "api_test", async () => new Response("{}"))
  await assert.rejects(
    () => api.createUpload({ ownerResourceId: id, title: "a", fileName: "a.txt", mimeType: "text/plain", byteSize: 1 }),
    /Invalid document API response/
  )
})

test("rejects upload tickets with invalid paths or expiry", async () => {
  for (const patch of [{ uploadUrl: "" }, { uploadUrl: "https://example.com/content" }, { expiresAt: "invalid" }]) {
    const api = new DocumentApi("http://api", "api_test", async () => new Response(JSON.stringify({
      uploadId: id, documentId: id, uploadUrl: `/document-uploads/${id}/content`,
      expiresAt: "2026-09-11T00:05:00.000Z", ...patch,
    })))
    await assert.rejects(() => api.createUpload({ ownerResourceId: id, title: "a", fileName: "a.txt", mimeType: "text/plain", byteSize: 1 }), /Invalid document API response/)
  }
})

test("canonical generation validation rejects duplicate sources, malformed tokens and proofs before fetch", async () => {
  let calls = 0
  const api = new DocumentApi("http://api", "api_test", async () => { calls++; return new Response("{}") })
  const source = { kind: "session" as const, id, revision: "1", role: "primary" as const }
  await assert.rejects(() => api.generate(id, { ...generationInput, sources: [source, source] }), /must be unique/)
  await assert.rejects(() => api.generate(id, { ...generationInput, expectedConfigurationToken: "invalid" }))
  await assert.rejects(() => api.generate(id, { ...generationInput, transcriptFreshness: [{ sessionId: id, recordingId: id, generation: 0, minimumChunkCount: -1 }] }))
  const unexpected = { ...generationInput, unexpected: true }
  await assert.rejects(() => api.generate(id, unexpected), /Unrecognized key/)
  assert.equal(calls, 0)
})

test("generation carries real configuration/proof values and cancellation without conflating source roles", async () => {
  const authority = new AbortController()
  const source = { kind: "session" as const, id, revision: "1", role: "primary" as const }
  const input = { ...generationInput, sources: [source, { ...source, role: "reference" as const }, { ...source, revision: "2" }], transcriptFreshness: [{ sessionId: id, recordingId: id, generation: 0, minimumChunkCount: 0 }] }
  const api = new DocumentApi("http://api", "api_test", async (_url, init) => {
    assert.equal(init?.signal, authority.signal)
    assert.deepEqual(JSON.parse(String(init?.body)), input)
    return new Response(JSON.stringify({ requestId: id, documentId: id, revisionId: id, revisionNumber: 1 }))
  })
  await api.generate(id, input, { signal: authority.signal })
})

test("generation cancellation fences both pre-dispatch and a late response", async () => {
  const before = new AbortController(); before.abort()
  let calls = 0
  let release!: () => void
  const held = new Promise<void>(resolve => { release = resolve })
  const api = new DocumentApi("http://api", "api_test", async () => {
    calls++
    await held
    return new Response(JSON.stringify({ requestId: id, documentId: id, revisionId: id, revisionNumber: 1 }))
  })
  await assert.rejects(api.generate(id, generationInput, { signal: before.signal }), { name: "AbortError" })
  assert.equal(calls, 0)
  const after = new AbortController()
  const accepted = api.generate(id, generationInput, { signal: after.signal })
  const rejected = assert.rejects(accepted, { name: "AbortError" })
  assert.equal(calls, 1)
  after.abort(); release(); await rejected
})
