import { NextResponse } from "next/server"
import { auth } from "@clerk/nextjs/server"
import { sql } from "@/lib/db"


export async function GET() {
  try {
    // 1. Authenticate user
    const { userId } = await auth()

    if (!userId) {
      return NextResponse.json(
        {
          success: false,
          message: "Unauthorized",
        },
        { status: 401 }
      )
    }

    // 2. Fetch user's projects from Neon
    const projects = await sql`
      SELECT
        id,
        name,
        slug,
        deployed_url,
        status,
        extracted_prefix,
        created_at
      FROM projects
      WHERE user_id = ${userId}
      ORDER BY created_at DESC
    `
    console.log(projects)

    // 3. Return projects
    return NextResponse.json(
      {
        success: true,
        count: projects.length,
        data: projects,
      },
      { status: 200 }
    )

  } catch (error) {
    console.error("Get projects error:", error)

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch projects",
      },
      { status: 500 }
    )
  }
}