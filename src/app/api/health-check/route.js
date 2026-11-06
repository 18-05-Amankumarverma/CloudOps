
import { NextResponse } from "next/server"
import { sql } from "@/lib/db"
import { z } from "zod"
import { auth } from "@clerk/nextjs/server"

export const runtime = "nodejs"

const websiteSchema = z.object({
  websiteUrl: z
    .string()
    .trim()
    .min(1, "Website URL is required.")
    .url("Please enter a valid website URL.")
    .refine(
      (url) => /^https?:\/\//i.test(url),
      "Only HTTP and HTTPS URLs are allowed."
    ),
})

// POST: Register website for authenticated user
export async function POST(request) {
  try {
    const { userId } = await auth()

    if (!userId) {
      return NextResponse.json(
        { success: false, message: "Unauthorized. Please login." },
        { status: 401 }
      )
    }

    const body = await request.json()

    const validation = websiteSchema.safeParse(body)

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: validation.error.issues[0].message,
        },
        { status: 400 }
      )
    }

    const { websiteUrl } = validation.data

    const result = await sql`
      INSERT INTO websites (user_id, website_url)
      VALUES (${userId}, ${websiteUrl})
      ON CONFLICT (user_id, website_url) DO NOTHING
      RETURNING id, user_id, website_url, created_at
    `

    if (result.length === 0) {
      return NextResponse.json(
        {
          success: false,
          message: "You have already registered this website.",
        },
        { status: 409 }
      )
    }

    return NextResponse.json(
      {
        success: true,
        message: "Website added successfully.",
        data: result[0],
      },
      { status: 201 }
    )

  } catch (error) {
    console.error("Health Check API Error:", error)

    return NextResponse.json(
      {
        success: false,
        message: "Internal server error.",
      },
      { status: 500 }
    )
  }
}


// GET: Fetch websites belonging to authenticated user
export async function GET() {
  try {
    const { userId } = await auth()

    if (!userId) {
      return NextResponse.json(
        { success: false, message: "Unauthorized. Please login." },
        { status: 401 }
      )
    }

    const websites = await sql`
      SELECT
        id,
        website_url,
        created_at
      FROM websites
      WHERE user_id = ${userId}
      ORDER BY created_at DESC
    `

    return NextResponse.json(
      {
        success: true,
        message: "Websites fetched successfully.",
        data: websites,
      },
      { status: 200 }
    )

  } catch (error) {
    console.error("Fetch Websites Error:", error)

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch websites.",
      },
      { status: 500 }
    )
  }
}
