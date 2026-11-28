import {
  useAutoResize,
  useExportRequest,
  usePluginData,
  usePluginReady,
  type ExportRequest,
} from "@caleana-ai/plugin-sdk"
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react"

interface KeyValueRecord {
  field: string
  value: string
  source: string
}

const StarterPlugin: React.FC = () => {
  const pluginData = usePluginData()
  const { isReady } = usePluginReady()

  const [records, setRecords] = useState<KeyValueRecord[]>([])
  const [status, setStatus] = useState("Waiting for structured data…")

  const lastRecordsRef = useRef<KeyValueRecord[]>([])
  const progressRef = useRef<(percent: number, message: string) => void>(() => {})

  useAutoResize([records])

  const normalizeKey = useCallback((key: unknown, index: number) => {
    const fallback = `Field ${index + 1}`
    if (typeof key !== "string" || key.trim().length === 0) {
      return fallback
    }

    return key
      .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
      .replace(/[_\-]+/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .replace(/^./, (char) => char.toUpperCase())
  }, [])

  const normalizeValue = useCallback((value: unknown): string => {
    if (value === null || value === undefined) {
      return ""
    }

    if (typeof value === "string") {
      return value.trim()
    }

    if (typeof value === "number" || typeof value === "boolean") {
      return String(value)
    }

    if (Array.isArray(value)) {
      return value.map((item) => normalizeValue(item)).filter(Boolean).join(", ")
    }

    if (typeof value === "object") {
      try {
        return JSON.stringify(value, null, 2)
      } catch (error) {
        console.warn("Unable to stringify value", error)
      }
    }

    return String(value)
  }, [])

  const collectRecords = useCallback(() => {
    const nextRecords: KeyValueRecord[] = []
    const transformerOutput = pluginData?.transformerOutput

    const pushEntry = (key: unknown, value: unknown, source: string) => {
      const normalized = normalizeValue(value)
      if (!normalized) {
        return
      }

      nextRecords.push({
        field: normalizeKey(key, nextRecords.length),
        value: normalized,
        source,
      })
    }

    if (transformerOutput?.data) {
      const { data } = transformerOutput

      if (Array.isArray((data as any).fields)) {
        ;((data as any).fields as any[]).forEach((field, index) => {
          pushEntry(
            field?.key ?? field?.name ?? `Field ${index + 1}`,
            field?.value ?? field?.text ?? field?.content ?? field?.displayValue,
            "transformerOutput.data.fields"
          )
        })
      } else if (Array.isArray(data)) {
        ;(data as any[]).forEach((entry, index) => {
          pushEntry(
            entry?.key ?? entry?.label ?? `Field ${index + 1}`,
            entry?.value ?? entry?.text ?? entry?.content,
            "transformerOutput.data"
          )
        })
      } else if (typeof data === "object") {
        Object.entries(data).forEach(([key, value]) => {
          pushEntry(key, value, "transformerOutput.data")
        })
      }
    }

    const bestValues = (transformerOutput as any)?.bestValues
    if (bestValues && typeof bestValues === "object") {
      Object.entries(bestValues).forEach(([key, value]) => {
        pushEntry(key, value, "transformerOutput.bestValues")
      })
    }

    const transformedFields = (transformerOutput as any)?.transformedFields
    if (Array.isArray(transformedFields)) {
      transformedFields.forEach((field, index) => {
        pushEntry(
          field?.fieldReference ||
            field?.fieldName ||
            field?.label ||
            field?.name ||
            `Transformed ${index + 1}`,
          field?.value ?? field?.displayValue ?? field?.text ?? field?.content,
          "transformerOutput.transformedFields"
        )
      })
    }

    const deduped = new Map<string, KeyValueRecord>()
    nextRecords.forEach((record) => {
      if (!deduped.has(record.field)) {
        deduped.set(record.field, record)
        return
      }

      const existing = deduped.get(record.field)!
      if (existing.source !== "transformerOutput.data" && record.source === "transformerOutput.data") {
        deduped.set(record.field, record)
      }
    })

    return Array.from(deduped.values())
  }, [normalizeKey, normalizeValue, pluginData])

  useEffect(() => {
    const resolved = collectRecords()
    if (resolved.length > 0) {
      setRecords(resolved)
      lastRecordsRef.current = resolved
      setStatus(`Rendering ${resolved.length} key/value pairs`)
    } else {
      setRecords([])
      setStatus("Waiting for structured data…")
    }
  }, [collectRecords])

  const rawInput = useMemo(() => {
    if (!pluginData?.transformerOutput) {
      return "{}"
    }
    try {
      return JSON.stringify(pluginData.transformerOutput, null, 2)
    } catch (error) {
      console.warn("Failed to stringify raw input", error)
      return "{}"
    }
  }, [pluginData])

  const escapeHtml = useCallback((value: string) => {
    return value
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;")
  }, [])

  const buildHtmlDocument = useCallback(
    (payload: KeyValueRecord[]) => {
      const rows = payload
        .map(
          (record) => `
            <tr>
              <td>${escapeHtml(record.field)}</td>
              <td>${escapeHtml(record.value)}</td>
            </tr>
          `
        )
        .join("")

      return `<!DOCTYPE html>
<html>
  <head>
    <meta charset="utf-8" />
    <title>${escapeHtml(pluginData?.templateName || "Starter Plugin Export")}</title>
    <style>
      body {
        font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
        margin: 32px;
        color: #111827;
      }
      table {
        width: 100%;
        border-collapse: collapse;
      }
      th, td {
        border: 1px solid #e5e7eb;
        padding: 12px 16px;
        text-align: left;
      }
      th {
        background: #f3f4f6;
      }
      tr:nth-child(even) td {
        background: #fafafa;
      }
    </style>
  </head>
  <body>
    <h1>${escapeHtml(pluginData?.templateName || "Caleana Document")}</h1>
    <table>
      <thead>
        <tr>
          <th>Field</th>
          <th>Value</th>
        </tr>
      </thead>
      <tbody>
        ${rows}
      </tbody>
    </table>
  </body>
</html>`
    },
    [escapeHtml, pluginData]
  )

  const buildTextDocument = useCallback((payload: KeyValueRecord[]) => {
    return payload
      .map((record) => `${record.field}: ${record.value.replace(/\n/g, " ")}`)
      .join("\n")
  }, [])

  const exportHandler = useCallback(
    async (request: ExportRequest) => {
      const report = progressRef.current
      report(10, "Collecting plugin data")

      const payload =
        lastRecordsRef.current.length > 0
          ? lastRecordsRef.current
          : collectRecords()

      if (payload.length === 0) {
        throw new Error("No data available for export")
      }

      switch (request.format) {
        case "html": {
          report(80, "Building HTML document")
          const html = buildHtmlDocument(payload)
          report(100, "HTML ready")
          return new Blob([html], { type: "text/html" })
        }
        case "txt": {
          report(80, "Serializing plain text")
          const text = buildTextDocument(payload)
          report(100, "Text ready")
          return new Blob([text], { type: "text/plain" })
        }
        default:
          throw new Error(`Unsupported export format: ${request.format}`)
      }
    },
    [buildHtmlDocument, buildTextDocument, collectRecords]
  )

  const { reportProgress } = useExportRequest(exportHandler)
  progressRef.current = reportProgress

  if (!pluginData) {
    return (
      <div className="loading-container">
        <div className="loading-spinner" />
        <span>Loading plugin data…</span>
      </div>
    )
  }

  if (!isReady) {
    return (
      <div className="loading-container">
        <div className="loading-spinner" />
        <span>Initializing plugin…</span>
      </div>
    )
  }

  if (
    pluginData.transformerOutput?.schema?.schemaId !== "base-key-value-json-v1"
  ) {
    return (
      <div className="error-container">
        <h3>Unsupported Transformer Output</h3>
        <p>
          This starter handles only <code>base-key-value-json-v1</code> data.
        </p>
        <p>
          Received:{" "}
          <code>
            {pluginData.transformerOutput?.schema?.schemaId || "unknown"}
          </code>
        </p>
      </div>
    )
  }

  return (
    <div className="plugin-shell">
      <header className="plugin-header">
        <div>
          <p className="template-label">{pluginData.templateName}</p>
          <h2>Starter Plugin</h2>
          <p className="status-line">{status}</p>
        </div>
        <div className="header-meta">
          <span className="spec-pill">
            {pluginData.transformerOutput.schema.schemaId}
          </span>
          <span className="timestamp">
            Updated {new Date(pluginData.timestamp ?? Date.now()).toLocaleString()}
          </span>
        </div>
      </header>

      {records.length === 0 ? (
        <div className="empty-state">
          <p>No key/value pairs yet. Start speaking in Caleana to populate this table.</p>
        </div>
      ) : (
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Field</th>
                <th>Value</th>
                <th>Source</th>
              </tr>
            </thead>
            <tbody>
              {records.map((record) => (
                <tr key={record.field}>
                  <td>{record.field}</td>
                  <td>
                    <pre>{record.value}</pre>
                  </td>
                  <td>{record.source}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <section className="raw-panel">
        <h3>Received Input</h3>
        <p>This is the raw transformer payload forwarded to the plugin.</p>
        <pre>{rawInput}</pre>
      </section>

      <footer className="plugin-footer">
        <p>Exports available: HTML (styled table) and TXT (plain key/value list).</p>
      </footer>

      <style>{`
        .plugin-shell {
          font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
          background: #ffffff;
          padding: 24px;
          color: #111827;
        }

        .plugin-header {
          display: flex;
          justify-content: space-between;
          gap: 24px;
          border-bottom: 1px solid #e5e7eb;
          padding-bottom: 16px;
          margin-bottom: 24px;
        }

        .template-label {
          text-transform: uppercase;
          letter-spacing: 0.08em;
          font-size: 0.75rem;
          color: #6b7280;
          margin-bottom: 4px;
        }

        .plugin-header h2 {
          margin: 0;
        }

        .status-line {
          margin: 6px 0 0;
          color: #4b5563;
        }

        .header-meta {
          text-align: right;
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .spec-pill {
          align-self: flex-end;
          padding: 4px 12px;
          background: #eef2ff;
          color: #3730a3;
          border-radius: 9999px;
          font-size: 0.75rem;
          font-weight: 600;
        }

        .timestamp {
          font-size: 0.85rem;
          color: #6b7280;
        }

        .table-wrapper {
          border: 1px solid #e5e7eb;
          border-radius: 12px;
          overflow: hidden;
          margin-bottom: 24px;
        }

        table {
          width: 100%;
          border-collapse: collapse;
        }

        th {
          background: #f3f4f6;
          text-align: left;
          padding: 12px;
          font-size: 0.85rem;
          color: #4b5563;
        }

        td {
          padding: 12px;
          border-top: 1px solid #e5e7eb;
          vertical-align: top;
        }

        td pre {
          margin: 0;
          white-space: pre-wrap;
          word-break: break-word;
          font-family: "SFMono-Regular", Consolas, "Liberation Mono", monospace;
        }

        .empty-state {
          padding: 40px;
          border: 2px dashed #d1d5db;
          border-radius: 12px;
          text-align: center;
          color: #6b7280;
          margin-bottom: 24px;
        }

        .raw-panel {
          border: 1px solid #e5e7eb;
          border-radius: 12px;
          padding: 16px;
          background: #0f172a;
          color: #e2e8f0;
        }

        .raw-panel pre {
          margin-top: 12px;
          max-height: 240px;
          overflow: auto;
        }

        .plugin-footer {
          margin-top: 16px;
          color: #6b7280;
          font-size: 0.9rem;
        }

        .loading-container,
        .error-container {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          min-height: 200px;
          text-align: center;
          color: #6b7280;
        }

        .loading-spinner {
          width: 28px;
          height: 28px;
          border: 3px solid #e5e7eb;
          border-top: 3px solid #2563eb;
          border-radius: 50%;
          animation: spin 1s linear infinite;
          margin-bottom: 12px;
        }

        .error-container {
          color: #dc2626;
        }

        .error-container code {
          background: #fee2e2;
          padding: 2px 4px;
          border-radius: 4px;
        }

        @keyframes spin {
          0% {
            transform: rotate(0deg);
          }
          100% {
            transform: rotate(360deg);
          }
        }
      `}</style>
    </div>
  )
}

export default StarterPlugin
