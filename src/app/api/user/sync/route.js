import { NextResponse } from "next/server"
import { auth, currentUser } from "@clerk/nextjs/server"
import { sql } from "@/lib/db"

export async function POST() {
  try {
    // 1. Verify Clerk authentication
    const { userId } = await auth()

    if (!userId) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      )
    }

    // 2. Get user details directly from Clerk
    const clerkUser = await currentUser()

    if (!clerkUser) {
      return NextResponse.json(
        { success: false, message: "User not found in Clerk" },
        { status: 404 }
      )
    }

    const email = clerkUser.primaryEmailAddress?.emailAddress

    if (!email) {
      return NextResponse.json(
        { success: false, message: "User email is missing" },
        { status: 400 }
      )
    }

    const name = [
      clerkUser.firstName,
      clerkUser.lastName,
    ].filter(Boolean).join(" ") || null

    const imageUrl = clerkUser.imageUrl

    // 3. Insert or update user in Neon
    const result = await sql`
      INSERT INTO users (
        clerk_id,
        name,
        email,
        image_url
      )
      VALUES (
        ${userId},
        ${name},
        ${email},
        ${imageUrl}
      )
      ON CONFLICT (clerk_id)
      DO UPDATE SET
        name = EXCLUDED.name,
        email = EXCLUDED.email,
        image_url = EXCLUDED.image_url,
        updated_at = CURRENT_TIMESTAMP
      RETURNING id, clerk_id, name, email, image_url
    `

    return NextResponse.json(
      {
        success: true,
        message: "User synced successfully",
        data: result[0],
      },
      { status: 200 }
    )

  } catch (error) {
    console.error("User sync error:", error)

    return NextResponse.json(
      {
        success: false,
        message: "Failed to sync user",
      },
      { status: 500 }
    )
  }
}