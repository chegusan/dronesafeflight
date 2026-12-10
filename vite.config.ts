import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { writeFile } from "node:fs/promises";
import type { Plugin } from "vite";

function shellManifest(): Plugin {
  return {
    name: "shell-manifest",
    async writeBundle(options, bundle) {
      const base = options.dir ?? "dist";
      const assets = Object.values(bundle)
        .filter(
          (entry) =>
            entry && (entry.type === "asset" || entry.type === "chunk"),
        )
        .map((entry) => `/${entry.fileName}`)
        .filter((path) => path.startsWith("/assets/"));
      await writeFile(
        `${base}/shell-assets.json`,
        JSON.stringify(["/", "/index.html", ...assets]),
      );
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), shellManifest()],
  server: { host: "127.0.0.1", port: 5173, strictPort: true },
  test: { include: ["src/**/*.test.ts"] },
});
