import assert from "node:assert/strict"
import { chromium, expect } from "@playwright/test"
import { build } from "esbuild"
import { createServer } from "node:http"
import { mkdir, readFile, writeFile } from "node:fs/promises"
import { extname, resolve, sep } from "node:path"
import { fileURLToPath } from "node:url"

// Hosts the packed web plugin example built by check-packages.mjs in a cross-origin iframe.
const root = fileURLToPath(new URL("../", import.meta.url))
const plugin = resolve(root, "artifacts/consumer/web-plugin/dist")
const output = resolve(root, "artifacts/browser")
await mkdir(output, { recursive: true })
const manifest = JSON.parse(await readFile(resolve(plugin, "manifest.json"), "utf8"))
const bundled = await build({
  stdin: {
    sourcefile: "sdk-host-check.js",
    resolveDir: root,
    contents: `import { parsePluginToHostMessage } from './packages/plugin-sdk/dist/protocol.js';
      const frame = document.querySelector('iframe');
      const origin = new URL(frame.src).origin;
      window.responses = [];
      window.send = (message) => frame.contentWindow.postMessage(message, origin);
      addEventListener('message', async (event) => {
        if (event.source !== frame.contentWindow || event.origin !== origin) return;
        const message = parsePluginToHostMessage(event.data);
        if (!message) return;
        const result = structuredClone(message);
        if (message.type === 'EXPORT_READY') result.text = await message.payload.exportData.blob.text();
        window.responses.push(result);
      });`,
  },
  bundle: true,
  format: "esm",
  platform: "browser",
  write: false,
})
const server = createServer(async (request, response) => {
  try {
    const path = new URL(request.url, "http://127.0.0.1").pathname
    if (path === "/host.js") {
      response.setHeader("Content-Type", "text/javascript")
      response.end(bundled.outputFiles[0].contents)
      return
    }
    if (path === "/") {
      response.setHeader("Content-Type", "text/html")
      // 127.0.0.1 hosts the page and localhost the plugin, so the handshake crosses origins.
      response.end(`<!doctype html><title>Caleana SDK compatibility</title><iframe title="Plugin" sandbox="allow-scripts allow-same-origin" src="http://localhost:${server.address().port}/plugin/index.html" style="width:95%;height:520px;border:1px solid #888"></iframe><script type="module" src="/host.js"></script>`)
      return
    }
    const file = resolve(plugin, "." + path.replace(/^\/plugin/, ""))
    if (!file.startsWith(plugin + sep)) {
      response.writeHead(403)
      response.end()
      return
    }
    const content = await readFile(file)
    response.setHeader("Content-Type", { ".html": "text/html", ".js": "text/javascript", ".css": "text/css" }[extname(file)] ?? "application/octet-stream")
    response.end(content)
  } catch {
    response.writeHead(404)
    response.end("Not found")
  }
})
await new Promise(done => server.listen(0, "127.0.0.1", done))
const browser = await chromium.launch({ headless: true })
try {
  const page = await browser.newPage({ viewport: { width: 1000, height: 760 } })
  const errors = []
  page.on("pageerror", error => errors.push(error.message))
  await page.goto(`http://127.0.0.1:${server.address().port}/`)
  const frame = page.frameLocator("iframe")
  await expect.poll(() => page.evaluate(() => window.responses.some(message => message.type === "READY"))).toBe(true)
  const send = message => page.evaluate(message => window.send(message), message)
  await send({ type: "PLUGIN_CONFIG", payload: { config: { name: manifest.name, version: manifest.version, inputSchema: manifest.inputSchema, displayOptions: { theme: "light" } } } })
  await send({ type: "DATA_STREAM", payload: { data: { templateId: "external-plugin", templateName: "Public SDK plugin", transformerOutput: { schema: manifest.inputSchema, data: { visitReason: "Hello from Caleana" } } } } })
  await expect(frame.getByRole("cell", { name: "Hello from Caleana" })).toBeVisible()
  await page.screenshot({ path: resolve(output, "public-plugin.png"), fullPage: true })
  await send({ type: "REQUEST_EXPORT", payload: { exportRequest: { requestId: "public-export", format: "txt", targetFormat: "txt" } } })
  await expect
    .poll(() => page.evaluate(() => window.responses.find(message => message.type === "EXPORT_READY" && message.payload.exportData.requestId === "public-export")?.text))
    .toBe("Visit Reason: Hello from Caleana")
  await send({ type: "REQUEST_EXPORT", payload: { exportRequest: { requestId: "unsupported-export", format: "missing", targetFormat: "missing" } } })
  await expect
    .poll(() => page.evaluate(() => window.responses.some(message => message.type === "EXPORT_ERROR" && message.payload.requestId === "unsupported-export")))
    .toBe(true)
  await send({ type: "DATA_STREAM", payload: { data: { templateId: "external-plugin", templateName: "Public SDK plugin", transformerOutput: { schema: manifest.inputSchema, data: { visitReason: "Updated input" } } } } })
  await expect(frame.getByRole("cell", { name: "Updated input" })).toBeVisible()
  assert.deepEqual(errors, [])
  await writeFile(resolve(output, "result.json"), JSON.stringify({ checks: ["cross-origin initialization", "schema-labelled input", "correlated Blob export", "export failure", "updated input"], errors }, null, 2))
  console.log("Browser passed: cross-origin handshake, data, Blob export, export failure and updated input")
} finally {
  await browser.close()
  await new Promise(done => server.close(done))
}
