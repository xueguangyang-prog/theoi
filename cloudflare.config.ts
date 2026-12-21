import { bindings, defineConfig } from "cf/config";
import * as entrypoint from "./src/worker.ts" with { type: "cf-worker" };

export default defineConfig({
  worker: {
    name: "theoi",
    entrypoint,
    compatibilityDate: "2026-12-21",
    assets: {
      notFoundHandling: "single-page-application",
      runWorkerFirst: ["/api/*"]
    },
    env: {
      DB: bindings.d1({
        id: "cffd1ac3-3b6f-4ae9-b33b-d0c3593dda88",
        name: "theoi-db"
      }),
      FILES: bindings.r2({ name: "theoi-documents-apac" })
    }
  }
});
