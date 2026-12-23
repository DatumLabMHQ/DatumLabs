import { bindings, defineConfig, defineWorker, triggers } from "cf/config"
import { createWorkersCacheConfig } from "@vinext/cloudflare/cache/config"

const cache = await createWorkersCacheConfig()

export default defineConfig({
  accountId: "c9bf3d8e875ffe933a9bf895695e0fd1", // Datum Labs
  worker: defineWorker({
    ...cache,
    name: "datumlabs-website",
    entrypoint: "vinext/server/fetch-handler",
    compatibilityDate: "2026-11-05",
    // The second flag lets this Worker call the dashboards' Workers on workers.dev (/sparklend, /live-dashboards).
    compatibilityFlags: ["nodejs_compat", "global_fetch_strictly_public"],
    assets: {
      htmlHandling: "none",
      notFoundHandling: "none",
      // Only this site's own files skip the Worker. /sparklend/_next/static/* must reach it, to be passed on to that dashboard.
      runWorkerFirst: ["/*", "!/_next/static/*"],
    },
    // The site's addresses. Their DNS records still name Vercel, but with the proxy on, Cloudflare sends
    // every request here. Turning the proxy off on both records sends visitors back to Vercel.
    triggers: [
      triggers.fetch({ pattern: "www.datumlab.xyz/*", zone: "datumlab.xyz" }),
      triggers.fetch({ pattern: "datumlab.xyz/*", zone: "datumlab.xyz" }),
    ],
    env: {
      ...cache.env,
      ASSETS: bindings.assets(),
      IMAGES: bindings.images(),
      // The one secret, ONCHAINSUITE_SECRET_KEY, is set on the Worker and never written here.
    },
  }),
})
