import mdx from "@mdx-js/rollup"
import { cloudflare } from "@cloudflare/vite-plugin"
import { workersCacheCdnAdapter } from "@vinext/cloudflare/cache/workers-cache-cdn-adapter"
import { imagesOptimizer } from "@vinext/cloudflare/images/images-optimizer"
import remarkFrontmatter from "remark-frontmatter"
import remarkGfm from "remark-gfm"
import vinext from "vinext"
import { defineConfig, type Plugin } from "vite"

// Compiles content/reports/*.mdx into pages at build time. "?raw" imports of the same files are left
// alone: lib/reports.ts reads titles, dates and headline figures from the text.
function reportsMdx(): Plugin {
  const compiler = mdx({ remarkPlugins: [remarkFrontmatter, remarkGfm] })
  const transform = compiler.transform as (this: unknown, code: string, id: string) => unknown
  return {
    name: "@mdx-js/rollup", // vinext adds its own MDX compiler unless it finds a plugin with this name
    enforce: "pre",
    config: compiler.config as Plugin["config"],
    transform(code, id) {
      return /\.mdx$/.test(id) ? (transform.call(this, code, id) as ReturnType<Extract<Plugin["transform"], (...a: never[]) => unknown>>) : null
    },
  }
}

export default defineConfig({
  plugins: [
    reportsMdx(),
    vinext({ cache: { cdn: workersCacheCdnAdapter() }, images: { optimizer: imagesOptimizer() } }),
    cloudflare({ viteEnvironment: { name: "rsc", childEnvironments: ["ssr"] } }),
  ],
})
