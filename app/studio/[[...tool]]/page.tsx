/**
 * Embedded Sanity Studio at /studio. It runs only in the browser: rendering it on a Cloudflare Worker
 * fails, because it does work while loading that Workers do not allow. The viewport matches next-sanity's
 * own, overriding the site-wide zoom lock in app/layout.tsx, which makes the Studio flicker in Chrome.
 * robots.ts keeps /studio out of search.
 */
import type { Metadata, Viewport } from "next"

import { StudioLoader } from "./studio-loader"

export const metadata: Metadata = { title: "Studio", referrer: "same-origin", robots: "noindex" }
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" }

export default function StudioPage() {
  return <StudioLoader />
}
