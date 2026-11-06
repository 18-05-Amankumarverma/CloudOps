
import { lookup } from "node:dns/promises"
import { isIP } from "node:net"
import ipaddr from "ipaddr.js"

export async function checkWebsite(websiteUrl) {
  const startTime = performance.now()

  try {
    const url = new URL(websiteUrl)

    // Allow only HTTP and HTTPS.
    if (!["http:", "https:"].includes(url.protocol)) {
      throw new Error("Only HTTP and HTTPS are allowed.")
    }

    // Restrict ports to standard web ports.
    if (
      url.port &&
      !(
        (url.protocol === "http:" && url.port === "80") ||
        (url.protocol === "https:" && url.port === "443")
      )
    ) {
      throw new Error("Custom ports are not allowed.")
    }

    if (url.username || url.password) {
      throw new Error("URLs containing credentials are not allowed.")
    }

    const hostname = url.hostname.toLowerCase().replace(/\.$/, "")

    if (
      hostname === "localhost" ||
      hostname.endsWith(".localhost") ||
      hostname.endsWith(".local")
    ) {
      throw new Error("Private hostnames are not allowed.")
    }

    // Resolve hostname and reject private/internal IP addresses.
    const addresses = isIP(hostname)
      ? [{ address: hostname }]
      : await lookup(hostname, { all: true, verbatim: true })

    if (!addresses.length) {
      throw new Error("Website hostname could not be resolved.")
    }

    for (const item of addresses) {
      const address = ipaddr.process(item.address)

      if (address.range() !== "unicast") {
        throw new Error("Private or reserved IP addresses are not allowed.")
      }
    }

    // Send health-check request.
    const response = await fetch(url.toString(), {
      method: "GET",
      signal: AbortSignal.timeout(10000),
      redirect: "manual",
      cache: "no-store",
    })

    const responseTime = Math.round(performance.now() - startTime)

    // 2xx and 3xx responses indicate that the server responded.
    const status = response.status < 400 ? "UP" : "DOWN"

    response.body?.cancel().catch(() => {})

    return {
      status,
      responseTime,
      httpStatus: response.status,
      errorMessage: null,
    }

  } catch (error) {
    return {
      status: "DOWN",
      responseTime: Math.round(performance.now() - startTime),
      httpStatus: null,
      errorMessage: error.message || "Website request failed.",
    }
  }
}
