"use client"

import * as React from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { Controller, useForm } from "react-hook-form"
import { toast } from "sonner"
import * as z from "zod"

import { Button } from "@/components/ui/button"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Loader2 } from "lucide-react"

const formSchema = z.object({
  websiteUrl: z
    .string()
    .min(1, "Website URL is required.")
    .url("Please enter a valid website URL.")
    .refine(
      (url) => /^https?:\/\//i.test(url),
      "Only HTTP and HTTPS URLs are allowed."
    ),
})

export function PatientAddForm() {
  const form = useForm({
    resolver: zodResolver(formSchema),
    mode: "onSubmit",
    reValidateMode: "onChange",
    defaultValues: {
      websiteUrl: "",
    },
  })

  async function onSubmit(data) {
    try {
      const response = await fetch("/api/health-check", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.message || "Health check failed.")
      }

      toast.success(result.message || "Website added successfully.")
      form.reset()

    } catch (error) {
      toast.error(error.message || "Something went wrong.")
    }
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="rounded-md">
      <FieldGroup className="gap-4">
        <Controller
          name="websiteUrl"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel>Website URL</FieldLabel>

              <Input
                {...field}
                type="text"
                placeholder="https://example.com"
                aria-invalid={fieldState.invalid}
              />

              <FieldDescription>
                Enter the website URL you want to monitor.
              </FieldDescription>

              {fieldState.error && (
                <FieldError errors={[fieldState.error]} />
              )}
            </Field>
          )}
        />
      </FieldGroup>

      <div className="flex justify-end mt-6">
        <Button
          type="submit"
          className="rounded-md"
          disabled={form.formState.isSubmitting}
        >
          {form.formState.isSubmitting ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              Checking...
            </>
          ) : (
            "Add Website"
          )}
        </Button>
      </div>
    </form>
  )
}