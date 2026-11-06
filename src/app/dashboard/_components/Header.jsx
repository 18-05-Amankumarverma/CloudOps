
"use client"

import React from "react"
import { useUser, Show, SignInButton, UserButton } from "@clerk/nextjs"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"

import { ProjectAddForm } from "./ProjectAddForm"

const Header = ({FormToRender,FormTitle,FormDescription}) => {
  const { isLoaded, user } = useUser()

  return (
    <div className="flex justify-between items-center pr-4">
      <div>
        <h1 className="text-lg text-[#0F1110] font-semibold">
          Welcome {isLoaded ? user?.firstName || "User" : "User"}!

          <p className="text-gray-600 text-md font-normal">
            Let's see what we are doing today!
          </p>
        </h1>
      </div>

      <div className="flex gap-6 items-center">

        <Dialog>
          <DialogTrigger className="rounded-md text-sm py-2 px-4 bg-black text-white cursor-pointer">
            Add App
          </DialogTrigger>

          <DialogContent>
            <DialogHeader>
              <DialogTitle className="text-xl font-semibold">
                {FormTitle}
              </DialogTitle>

              <DialogDescription>
              {FormDescription}
              </DialogDescription>
            </DialogHeader>

            {FormToRender}
          </DialogContent>
        </Dialog>

        <Show when="signed-in">
          <UserButton
            appearance={{
              elements: {
                userButtonAvatarBox: {
                  width: "35px",
                  height: "35px",
                },
              },
            }}
          />
        </Show>

        <Show when="signed-out">
          <SignInButton />
        </Show>

      </div>
    </div>
  )
}

export default Header
