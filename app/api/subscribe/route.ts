import { NextResponse } from "next/server"

import { readEmail, sendSignUp } from "@/lib/onchainsuite"

export const dynamic = "force-dynamic"

// The website's newsletter forms -> OnchainSuite, on the list for the page they came from. The list
// a form may add to is decided here, never by the client. A welcome sequence can start from each list.
const LISTS = {
  research: "Research Page Funnel",
  podcast: "Podcast Page Funnel",
  dashboards: "Dashboard Page Funnel",
} as const
type Source = keyof typeof LISTS

const isSource = (s: unknown): s is Source => typeof s === "string" && Object.hasOwn(LISTS, s)

export async function POST(request: Request) {
  const body = await request.json().catch(() => null)
  const email = readEmail(body?.email)
  if (!email) return NextResponse.json({ error: "A valid email is required" }, { status: 400 })

  // The footer form sends no source: those contacts are tagged but join no funnel list.
  const from: unknown = body.source
  const source = isSource(from) ? from : undefined
  const tag = source ? `website-${source}` : "website-footer"
  const result = await sendSignUp({
    event: "website_signup",
    email,
    attributes: { signup_source: source ?? "website-footer" },
    payload: { source: source ?? "website-footer", page: typeof body.page === "string" ? body.page.slice(0, 200) : undefined },
    tags: ["website", tag],
    list: source && LISTS[source],
  })
  if (result === "ok") return NextResponse.json({ ok: true })
  if (result === "not-configured") return NextResponse.json({ error: "Newsletter is not configured" }, { status: 503 })
  return NextResponse.json({ error: "Failed to subscribe" }, { status: 502 })
}
