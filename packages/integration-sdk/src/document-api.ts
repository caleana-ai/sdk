import { documentUploadTicketSchema, uploadCompletionSchema, documentGenerationInputSchema, documentGenerationResultSchema } from "@caleana-ai/integration-protocol/document"
import type {
  CreateDocumentUploadInput,
  DocumentGenerationInput,
  DocumentGenerationResult,
  DocumentUploadTicket,
  UploadCompletion,
} from "./types.js"

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
const MIME_TYPES = new Set([
  "text/plain",
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
])

const assertUuid = (value: string, field: string) => {
  if (!UUID.test(value)) throw new Error(`${field} must be a UUID`)
}

const errorMessage = async (response: Response) => {
  const body = await response.json().catch(() => null) as { code?: unknown } | null
  return typeof body?.code === "string" ? body.code : `HTTP ${response.status}`
}
const ticket = (value: unknown): DocumentUploadTicket => {
  const parsed = documentUploadTicketSchema.safeParse(value)
  if (!parsed.success) throw new Error("Invalid document API response")
  return parsed.data
}
const completion = (value: unknown): UploadCompletion => {
  const parsed = uploadCompletionSchema.safeParse(value)
  if (!parsed.success) throw new Error("Invalid document API response")
  return parsed.data
}
const generation = (value: unknown): DocumentGenerationResult => {
  const parsed = documentGenerationResultSchema.safeParse(value)
  if (!parsed.success) throw new Error("Invalid document API response")
  return parsed.data
}

export class DocumentApi {
  constructor(
    private readonly apiBaseUrl: string,
    private readonly accessToken: string,
    private readonly fetchFn: typeof fetch = fetch
  ) {}

  async createUpload(input: CreateDocumentUploadInput): Promise<DocumentUploadTicket> {
    assertUuid(input.ownerResourceId, "ownerResourceId")
    if (!MIME_TYPES.has(input.mimeType)) throw new Error("Unsupported document MIME type")
    if (!Number.isInteger(input.byteSize) || input.byteSize < 1 || input.byteSize > 25 * 1024 * 1024) throw new Error("byteSize must be between 1 and 25 MiB")
    const response = await this.request("/document-uploads", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(input) })
    return ticket(await response.json())
  }

  async uploadBytes(uploadId: string, bytes: Uint8Array): Promise<void> {
    assertUuid(uploadId, "uploadId")
    if (bytes.byteLength > 25 * 1024 * 1024) throw new Error("Upload exceeds 25 MiB")
    const body = Uint8Array.from(bytes).buffer
    await this.request(`/document-uploads/${uploadId}/content`, { method: "PUT", headers: { "content-type": "application/octet-stream" }, body })
  }

  async completeUpload(uploadId: string): Promise<UploadCompletion> {
    return this.completeUploadAt(uploadId, "complete")
  }

  async retryUpload(uploadId: string): Promise<UploadCompletion> {
    return this.completeUploadAt(uploadId, "retry")
  }

  async generate(documentId: string, input: DocumentGenerationInput, options: { signal?: AbortSignal } = {}): Promise<DocumentGenerationResult> {
    assertUuid(documentId, "documentId")
    options.signal?.throwIfAborted()
    const parsed = documentGenerationInputSchema.parse(input)
    const response = await this.request(`/documents/${documentId}/generate`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(parsed), signal: options.signal })
    const result = generation(await response.json())
    options.signal?.throwIfAborted()
    return result
  }

  private async completeUploadAt(uploadId: string, action: "complete" | "retry"): Promise<UploadCompletion> {
    assertUuid(uploadId, "uploadId")
    const response = await this.request(`/document-uploads/${uploadId}/${action}`, { method: "POST" })
    return completion(await response.json())
  }

  private async request(path: string, init: RequestInit): Promise<Response> {
    init.signal?.throwIfAborted()
    const response = await this.fetchFn(`${this.apiBaseUrl}${path}`, { ...init, redirect: "error", headers: { authorization: `Bearer ${this.accessToken}`, ...(init.headers ?? {}) } })
    init.signal?.throwIfAborted()
    if (!response.ok) throw new Error(await errorMessage(response))
    return response
  }
}
