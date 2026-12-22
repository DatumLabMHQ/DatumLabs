import { NextResponse } from "next/server"

import { readEmail, sendSignUp } from "@/lib/onchainsuite"

export const dynamic = "force-dynamic"

/**
 * Sign-ins from the Datum dashboards -> OnchainSuite. Each dashboard's own /api/gate forwards here
 * (datum-databuild-kit, templates/dashboard/app/api/gate/route.ts), so removing this route locks new
 * visitors out of every page behind their sign-in form. Nothing on this site calls it.
 */
const LIST = "Dashboard Sign-ins"

const text = (v: unknown) => (typeof v === "string" ? v.trim().slice(0, 200) : "")

export async function POST(request: Request) {
  const body = await request.json().catch(() => null)
  const name = text(body?.name)
  const occupation = text(body?.occupation)
  const email = readEmail(body?.email)
  if (!name) return NextResponse.json({ error: "Name is required" }, { status: 400 })
  if (!email) return NextResponse.json({ error: "A valid email is required" }, { status: 400 })
  if (!occupation) return NextResponse.json({ error: "Occupation is required" }, { status: 400 })

  // The dashboard that sent the sign-in, for example "dashboard-robinhood-lending".
  const source = typeof body.source === "string" && /^[a-z0-9-]{1,40}$/.test(body.source) ? body.source : "dashboard"
  const result = await sendSignUp({
    event: "dashboard_signin",
    email,
    attributes: { name, occupation, signup_source: source },
    payload: { source },
    tags: ["dashboard", ...(source === "dashboard" ? [] : [source])],
    list: LIST,
  })
  if (result === "ok") return NextResponse.json({ ok: true })
  if (result === "not-configured") return NextResponse.json({ error: "Lead capture is not configured" }, { status: 503 })
  return NextResponse.json({ error: "Failed to submit" }, { status: 502 })
}
