import { NextResponse, type NextRequest } from "next/server"

// One address for the site: https://www.datumlab.xyz. Plain http and the bare domain are sent there
// with the path and query kept, so campaign tags survive. (Redirects in next.config.mjs drop the query
// under vinext.) Other hosts, such as localhost, are left alone.
export function middleware(request: NextRequest) {
  const url = new URL(request.url)
  const host = (request.headers.get("host") ?? url.host).toLowerCase()
  const insecure = (request.headers.get("x-forwarded-proto") ?? url.protocol.replace(":", "")) === "http"
  if (host === "datumlab.xyz" || (host === "www.datumlab.xyz" && insecure)) {
    return NextResponse.redirect(`https://www.datumlab.xyz${url.pathname}${url.search}`, 308)
  }
  return NextResponse.next()
}

export const config = { matcher: ["/((?!_next/static).*)"] }
