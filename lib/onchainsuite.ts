/**
 * Sends a sign-up to OnchainSuite (Datum's own product) through its Custom Events API. The event
 * creates or updates the contact by email; `list` puts it on a list, which OnchainSuite creates the
 * first time it sees the name, and which an automation can start from.
 *
 * Server-only settings:
 *  - ONCHAINSUITE_SECRET_KEY  sk_live_… key from OnchainSuite > Settings > Developer
 *  - ONCHAINSUITE_API_URL     optional, defaults to https://api.onchainsuite.com/api/v1
 */
export type SignUp = {
  event: string
  email: string
  /** Facts about the person, kept on the contact. */
  attributes: Record<string, string>
  /** Facts about this sign-up, kept on the event. */
  payload: Record<string, string | undefined>
  tags: string[]
  list?: string
}

export const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/

export function readEmail(value: unknown): string | null {
  const email = typeof value === "string" ? value.trim().toLowerCase() : ""
  return email && email.length <= 320 && EMAIL.test(email) ? email : null
}

/** "not-configured" when the key is missing, "failed" when OnchainSuite did not accept it. */
export async function sendSignUp(s: SignUp): Promise<"ok" | "not-configured" | "failed"> {
  const apiKey = process.env.ONCHAINSUITE_SECRET_KEY
  if (!apiKey) {
    console.error(`[${s.event}] ONCHAINSUITE_SECRET_KEY is not set`)
    return "not-configured"
  }
  const base = (process.env.ONCHAINSUITE_API_URL || "https://api.onchainsuite.com/api/v1").replace(/\/+$/, "")
  try {
    const res = await fetch(`${base}/events`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({
        event: s.event,
        contact: { email: s.email },
        attributes: s.attributes,
        payload: s.payload,
        tags: s.tags,
        ...(s.list ? { addToList: s.list } : {}),
      }),
    })
    if (res.ok) return "ok"
    const details = await res.json().catch(() => ({}))
    console.error(`[${s.event}] OnchainSuite rejected the event`, res.status, details?.error?.code ?? details)
  } catch (error) {
    console.error(`[${s.event}] OnchainSuite request failed`, error)
  }
  return "failed"
}
