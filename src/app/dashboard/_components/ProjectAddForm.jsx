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
import { useRef } from "react"

import {
  Attachment,
  AttachmentAction,
  AttachmentActions,
  AttachmentContent,
  AttachmentDescription,
  AttachmentMedia,
  AttachmentTitle,
} from "@/components/ui/attachment"

import { FileArchive, X } from "lucide-react"
import { Loader2 } from "lucide-react"
// Form validation
const formSchema = z.object({
  name: z.string().min(3, "Project name must be at least 3 characters."),

  slug: z.string()
    .min(3, "Slug must be at least 3 characters.")
    .regex(/^[a-z0-9-]+$/, "Use lowercase letters, numbers and hyphens only."),

  zipFile: z.custom(
    (file) => typeof File !== "undefined" && file instanceof File,
    "Please upload your project ZIP file."
  )
    .refine(
      (file) => file.size <= 20 * 1024 * 1024,
      "ZIP file must be smaller than 20 MB."
    )
    .refine(
      (file) => file.name.toLowerCase().endsWith(".zip"),
      "Only ZIP files are allowed."
    ),
})

export function ProjectAddForm() {
  const inputRef = useRef(null)

  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      slug: "",
      zipFile: undefined,
    },
  })

  async function onSubmit(data) {
    try {
      const formData = new FormData()

      formData.append("name", data.name)
      formData.append("slug", data.slug)
      formData.append("project", data.zipFile)

      const response = await fetch("/api/project/upload", {
        method: "POST",
        body: formData,
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.message)
      }

      toast.success(result.message)

      console.log("Created project:", result.data)

      form.reset()

      if (inputRef.current) {
        inputRef.current.value = ""
      }

    } catch (error) {
      toast.error(error.message || "Upload failed")
    }
  }

  return (
    <form
      onSubmit={form.handleSubmit(onSubmit)}
      className="rounded-md"
    >
      <FieldGroup className="gap-4">

        {/* Project Name */}
        <Controller
          name="name"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel>Project Name</FieldLabel>
              <Input
                {...field}
                placeholder="My Awesome App"
                aria-invalid={fieldState.invalid}
              />
              {fieldState.invalid && (
                <FieldError errors={[fieldState.error]} />
              )}
            </Field>
          )}
        />

        {/* Project Slug */}
        <Controller
          name="slug"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel>Project Slug</FieldLabel>
              <Input
                {...field}
                placeholder="my-awesome-app"
                aria-invalid={fieldState.invalid}
              />
              <FieldDescription>
                Unique identifier for your project.
              </FieldDescription>
              {fieldState.invalid && (
                <FieldError errors={[fieldState.error]} />
              )}
            </Field>
          )}
        />

        {/* ZIP File Upload */}
        <Controller
          name="zipFile"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel>Project ZIP File</FieldLabel>

              <Input
                ref={inputRef}
                type="file"
                accept=".zip,application/zip,application/x-zip-compressed"
                className="hidden"
                id="project-zip"
                onChange={(e) => {
                  field.onChange(e.target.files?.[0])
                }}
              />

              {!field.value ? (
                <label
                  htmlFor="project-zip"
                  className="flex flex-col items-center justify-center gap-2 border border-dashed rounded-lg p-6 cursor-pointer hover:bg-muted/50 transition-colors"
                >
                  <FileArchive className="size-8 text-muted-foreground" />

                  <span className="text-sm font-medium">
                    Click to upload your project
                  </span>

                  <span className="text-xs text-muted-foreground">
                    ZIP files only · Maximum 20 MB
                  </span>
                </label>
              ) : (
                <Attachment
                  state="idle"
                  className="w-full"
                >
                  <AttachmentMedia>
                    <FileArchive className="size-5" />
                  </AttachmentMedia>

                  <AttachmentContent>
                    <AttachmentTitle>
                      {field.value.name}
                    </AttachmentTitle>

                    <AttachmentDescription>
                      ZIP · {(field.value.size / (1024 * 1024)).toFixed(2)} MB
                    </AttachmentDescription>
                  </AttachmentContent>

                  <AttachmentActions>
                    <AttachmentAction
                      type="button"
                      aria-label="Remove ZIP file"
                      onClick={() => {
                        field.onChange(undefined)
                        if (inputRef.current) {
                          inputRef.current.value = ""
                        }
                      }}
                    >
                      <X className="size-4" />
                    </AttachmentAction>
                  </AttachmentActions>
                </Attachment>
              )}

              <FieldDescription>
                Upload your project folder as a ZIP archive.
              </FieldDescription>

              {fieldState.invalid && (
                <FieldError errors={[fieldState.error]} />
              )}
            </Field>
          )}
        />

      </FieldGroup>

      {/* Form Actions */}
      <div className="flex justify-end gap-3 mt-6">

        <Button
          type="button"
          variant="outline"
          className="rounded-md"
          onClick={() => {
            form.reset()
            if (inputRef.current) {
              inputRef.current.value = ""
            }
          }}
        >
          Reset
        </Button>

        <Button
          type="submit"
          className="rounded-md"
          disabled={form.formState.isSubmitting}
        >
          {form.formState.isSubmitting ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              Uploading
            </>
          ) : (
            "Create Project"
          )}
        </Button>

      </div>
    </form>
  )
}
