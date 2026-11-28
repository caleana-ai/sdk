import { PluginProvider, type PluginLifecycle } from "@caleana-ai/plugin-sdk"
import { createRoot } from "react-dom/client"
import StarterPlugin from "./StarterPlugin"

const lifecycle: PluginLifecycle = {
  init: async (config: unknown) => {
    console.log("Starter Plugin initialized:", config)
  },
  onDataUpdate: async (data: unknown) => {
    console.log("Starter Plugin received data update:", data)
  },
  cleanup: async () => {
    console.log("Starter Plugin cleanup")
  },
}

// Initialize plugin on DOM ready
document.addEventListener("DOMContentLoaded", () => {
  const container = document.getElementById("root")
  if (container) {
    const root = createRoot(container)
    root.render(
      <PluginProvider
        lifecycle={lifecycle}
        options={{ debug: true, autoResize: true }}
      >
        <StarterPlugin />
      </PluginProvider>
    )
  }
})
