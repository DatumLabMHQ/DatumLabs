import { NextResponse } from "next/server"

export const dynamic = "force-dynamic"

/**
 * Sign-ins from the Datum dashboards. Each dashboard's own /api/gate forwards here
 * (datum-databuild-kit, templates/dashboard/app/api/gate/route.ts), so removing this
 * route locks new visitors out of every page behind their sign-in form. Nothing on
 * this site calls it.
 *
 * Saves name, email and occupation to the Datum Labs Beehiiv list. Beehiiv rejects
 * custom fields that do not exist in the publication, so a rejected call is retried
 * with the email only and the lead is not lost.
 */
export async function POST(request: Request) {
  try {
    const { name, email, occupation, source } = await request.json()

    if (!name || typeof name !== "string") {
      return NextResponse.json({ error: "Name is required" }, { status: 400 })
    }
    if (!email || typeof email !== "string" || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      return NextResponse.json({ error: "A valid email is required" }, { status: 400 })
    }
    if (!occupation || typeof occupation !== "string") {
      return NextResponse.json({ error: "Occupation is required" }, { status: 400 })
    }

    const publicationId = process.env.BEEHIIV_PUBLICATION_ID
    const apiKey = process.env.BEEHIIV_API_KEY
    if (!publicationId || !apiKey) {
      return NextResponse.json({ error: "Lead capture is not configured" }, { status: 503 })
    }

    const url = `https://api.beehiiv.com/v2/publications/${publicationId}/subscriptions`
    const headers = {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    }
    const base = {
      email,
      reactivate_existing: true,
      send_welcome_email: false,
      // The dashboard that sent the sign-in, for example "dashboard-robinhood-lending".
      utm_source: typeof source === "string" && /^[a-z0-9-]{1,40}$/.test(source) ? source : "dashboard",
    }

    // First try with custom fields (Name, Occupation).
    let response = await fetch(url, {
      method: "POST",
      headers,
      body: JSON.stringify({
        ...base,
        custom_fields: [
          { name: "Name", value: name },
          { name: "Occupation", value: occupation },
        ],
      }),
    })

    // If custom fields aren't set up in Beehiiv, retry email-only so we still
    // capture the lead.
    if (!response.ok) {
      const details = await response.json().catch(() => ({}))
      console.error("Beehiiv gate (with custom fields) failed:", details)
      response = await fetch(url, { method: "POST", headers, body: JSON.stringify(base) })
      if (!response.ok) {
        const d2 = await response.json().catch(() => ({}))
        console.error("Beehiiv gate (email-only) failed:", d2)
        return NextResponse.json({ error: "Failed to submit" }, { status: response.status })
      }
    }

    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error("Gate submission failed:", error)
    return NextResponse.json({ error: "Failed to submit" }, { status: 500 })
  }
}
