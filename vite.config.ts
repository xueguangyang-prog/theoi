import { cloudflare } from "@cloudflare/vite-plugin";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [
    react(),
    cloudflare({
      viteEnvironment: { name: "worker" },
      config: (loadedConfig) => ({
        ...loadedConfig,
        name: "theoi",
        main: "./src/worker.ts",
        compatibility_date: "2026-12-21",
        upload_source_maps: true,
        assets: {
          not_found_handling: "single-page-application",
          run_worker_first: ["/api/*"]
        },
        d1_databases: [
          {
            binding: "DB",
            database_name: "theoi-db",
            database_id: "cffd1ac3-3b6f-4ae9-b33b-d0c3593dda88"
          }
        ]
      })
    })
  ],
  environments: {
    worker: {
      build: {
        sourcemap: true
      }
    }
  }
});
