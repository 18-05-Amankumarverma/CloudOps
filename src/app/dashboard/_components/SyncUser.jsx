"use client"

import { useEffect } from "react"
import { useUser } from "@clerk/nextjs"

export default function SyncUser() {
  const { isLoaded, isSignedIn } = useUser()

  useEffect(() => {
    if (!isLoaded || !isSignedIn) return

    const syncUser = async () => {
      try {
        const response = await fetch("/api/user/sync", {
          method: "POST",
        })

        const result = await response.json()

        if (!response.ok) {
          throw new Error(result.message)
        }

        console.log("User synced:", result.data)

      } catch (error) {
        console.error("User sync failed:", error)
      }
    }

    syncUser()
  }, [isLoaded, isSignedIn])

  return null
}