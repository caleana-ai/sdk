import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"
import { copyFileSync, existsSync, mkdirSync } from "fs"
import path from "path"

const manifestSourcePath = path.resolve(process.cwd(), "manifest.json")
const manifestTargetDir = path.resolve(process.cwd(), "dist")
const manifestTargetPath = path.join(manifestTargetDir, "manifest.json")

export default defineConfig({
  plugins: [
    react(),
    {
      name: "copy-manifest",
      closeBundle() {
        if (!existsSync(manifestSourcePath)) {
          throw new Error(
            `Manifest file not found at ${manifestSourcePath}. Ensure manifest.json is included in the plugin root.`
          )
        }

        if (!existsSync(manifestTargetDir)) {
          mkdirSync(manifestTargetDir, { recursive: true })
        }

        copyFileSync(manifestSourcePath, manifestTargetPath)
      },
    },
  ],
  base: "",
  build: {
    outDir: "dist",
    rollupOptions: {
      input: "index.html",
      output: {
        entryFileNames: "assets/[name].[hash].js",
        chunkFileNames: "assets/[name].[hash].js",
        assetFileNames: "assets/[name].[hash].[ext]",
      },
    },
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
})
