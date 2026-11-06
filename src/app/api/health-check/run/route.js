
import { NextResponse } from "next/server"
import { sql } from "@/lib/db"
import { checkWebsite } from "@/lib/healthCheck"

export const maxDuration = 60

const BATCH_SIZE = 20
const CONCURRENCY = 5

export async function GET(request) {
  try {
    // Protect this endpoint from unauthorized access.
    const authHeader = request.headers.get("authorization")

    if (
      !process.env.CRON_SECRET ||
      authHeader !== `Bearer ${process.env.CRON_SECRET}`
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Unauthorized",
        },
        { status: 401 }
      )
    }

    // Fetch websites that need checking.
    // Oldest checked websites are processed first.
    const websites = await sql`
      SELECT id, user_id, website_url
      FROM websites
      ORDER BY last_checked ASC NULLS FIRST
      LIMIT ${BATCH_SIZE}
    `

    const results = []

    // Process websites in controlled batches.
    for (let i = 0; i < websites.length; i += CONCURRENCY) {
      const batch = websites.slice(i, i + CONCURRENCY)

      const batchResults = await Promise.all(
        batch.map(async (website) => {
          const health = await checkWebsite(website.website_url)

          // Update latest health status.
          await sql`
            UPDATE websites
            SET
              status = ${health.status},
              response_time = ${health.responseTime},
              http_status = ${health.httpStatus},
              last_checked = CURRENT_TIMESTAMP
            WHERE id = ${website.id}
          `

          // Store monitoring history.
          await sql`
            INSERT INTO website_checks (
              website_id,
              status,
              response_time,
              http_status,
              error_message
            )
            VALUES (
              ${website.id},
              ${health.status},
              ${health.responseTime},
              ${health.httpStatus},
              ${health.errorMessage}
            )
          `

          return {
            websiteId: website.id,
            userId: website.user_id,
            websiteUrl: website.website_url,
            ...health,
          }
        })
      )

      results.push(...batchResults)
    }

    return NextResponse.json({
      success: true,
      message: "Website monitoring completed.",
      totalChecked: results.length,
      data: results,
    })

  } catch (error) {
    console.error("Monitoring API Error:", error)

    return NextResponse.json(
      {
        success: false,
        message: "Website monitoring failed.",
      },
      { status: 500 }
    )
  }
}
