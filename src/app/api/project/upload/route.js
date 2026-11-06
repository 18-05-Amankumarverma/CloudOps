
import { NextResponse } from "next/server"
import {
  PutObjectCommand,
  DeleteObjectsCommand,
} from "@aws-sdk/client-s3"

import { s3 } from "@/lib/s3"
import { sql } from "@/lib/db"

import { randomUUID } from "crypto"
import { z } from "zod"
import { auth } from "@clerk/nextjs/server"
import unzipper from "unzipper"
import mime from "mime-types"

export const runtime = "nodejs"

// Environment configurations
const MAX_FILE_SIZE = Number(process.env.MAX_FILE_SIZE)
const MAX_UNCOMPRESSED_SIZE = Number(process.env.MAX_UNCOMPRESSED_SIZE)
const MAX_FILES = Number(process.env.MAX_FILES)

const BUCKET = process.env.AWS_S3_BUCKET

const CLOUDFRONT_DOMAIN = process.env.CLOUDFRONT_DOMAIN
  ?.trim()
  .replace(/^https?:\/\//, "")
  .replace(/\/+$/, "")

// Project validation
const projectSchema = z.object({
  name: z.string()
    .trim()
    .min(3, "Project name must contain at least 3 characters"),

  slug: z.string()
    .trim()
    .regex(
      /^[a-z0-9-]{3,}$/,
      "Slug must contain lowercase letters, numbers, and hyphens"
    ),
})

export async function POST(req) {
  let projectId = null
  let uploadedKeys = []
  let projectCreated = false

  try {
    // 1. Validate server configuration
    if (
      !BUCKET ||
      !CLOUDFRONT_DOMAIN ||
      !Number.isSafeInteger(MAX_FILE_SIZE) ||
      MAX_FILE_SIZE <= 0 ||
      !Number.isSafeInteger(MAX_UNCOMPRESSED_SIZE) ||
      MAX_UNCOMPRESSED_SIZE <= 0 ||
      !Number.isSafeInteger(MAX_FILES) ||
      MAX_FILES <= 0
    ) {
      throw new Error("Invalid server environment configuration")
    }

    // 2. Authenticate user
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

    // 3. Read form data
    const formData = await req.formData()

    const name = formData.get("name")
    const slug = formData.get("slug")
    const file = formData.get("project")

    // 4. Validate project details
    const validation = projectSchema.safeParse({
      name,
      slug,
    })

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid project details",
          errors: validation.error.flatten().fieldErrors,
        },
        { status: 400 }
      )
    }

    const {
      name: projectName,
      slug: projectSlug,
    } = validation.data

    // 5. Validate ZIP file
    if (!(file instanceof File)) {
      return NextResponse.json(
        {
          success: false,
          message: "Project ZIP file is required",
        },
        { status: 400 }
      )
    }

    if (!file.name.toLowerCase().endsWith(".zip")) {
      return NextResponse.json(
        {
          success: false,
          message: "Only ZIP files are allowed",
        },
        { status: 400 }
      )
    }

    if (file.size === 0 || file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        {
          success: false,
          message: "ZIP must be between 1 byte and 20 MB",
        },
        { status: 400 }
      )
    }

    // 6. Convert ZIP to Buffer
    const buffer = Buffer.from(await file.arrayBuffer())

    if (
      buffer.length < 4 ||
      buffer[0] !== 0x50 ||
      buffer[1] !== 0x4b
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid ZIP archive",
        },
        { status: 400 }
      )
    }

    // 7. Extract ZIP
    const directory = await unzipper.Open.buffer(buffer)

    // 8. Generate project ID and S3 paths
    projectId = randomUUID()

    const fileKey = `uploads/${projectId}/source.zip`
    const projectPrefix = `projects/${projectId}/`

    // 9. Validate and collect ZIP files
    const files = []

    for (const entry of directory.files) {
      // Ignore directories
      if (entry.type === "Directory") {
        continue
      }

      if (entry.type !== "File") {
        throw new Error("Unsupported ZIP entry type")
      }

      const safePath = entry.path.replace(/\\/g, "/")

      // Prevent ZIP path traversal
      if (
        safePath.startsWith("/") ||
        safePath.includes("\0") ||
        /^[a-zA-Z]:/.test(safePath) ||
        safePath.split("/").some(
          part => !part || part === ".." || part === "."
        )
      ) {
        throw new Error("Invalid file path in ZIP archive")
      }

      files.push({
        entry,
        path: safePath,
      })
    }

    if (files.length === 0) {
      throw new Error("ZIP archive contains no files")
    }

    // 10. Automatically detect common root folder
    const hasRootFiles = files.some(
      file => !file.path.includes("/")
    )

    const firstFolders = new Set(
      files.map(file => file.path.split("/")[0])
    )

    let rootFolder = ""

    // Remove parent folder only when:
    // 1. There are no files directly in ZIP root
    // 2. All files belong to one common folder
    // 3. That folder contains index.html
    if (!hasRootFiles && firstFolders.size === 1) {
      const folder = [...firstFolders][0]

      const hasIndex = files.some(
        file => file.path === `${folder}/index.html`
      )

      if (hasIndex) {
        rootFolder = `${folder}/`
      }
    }

    // Normalize file paths
    const normalizedFiles = files.map(file => ({
      entry: file.entry,
      path: rootFolder
        ? file.path.slice(rootFolder.length)
        : file.path,
    }))

    // 11. Ensure index.html exists in project root
    if (
      !normalizedFiles.some(
        file => file.path === "index.html"
      )
    ) {
      throw new Error(
        "index.html not found in the ZIP root or its common parent folder"
      )
    }

    // 12. Prevent duplicate file paths
    const uniquePaths = new Set()

    for (const file of normalizedFiles) {
      if (uniquePaths.has(file.path)) {
        throw new Error("Duplicate file path in ZIP archive")
      }

      uniquePaths.add(file.path)
    }

    // 13. Generate CloudFront deployment URL
    const deployedURL =
      `https://${CLOUDFRONT_DOMAIN}/${projectPrefix}index.html`

    // 14. Create project in Neon
    await sql`
      INSERT INTO projects (
        id,
        user_id,
        name,
        slug,
        file_key,
        extracted_prefix,
        deployed_url,
        status
      )
      VALUES (
        ${projectId},
        ${userId},
        ${projectName},
        ${projectSlug},
        ${fileKey},
        ${projectPrefix},
        ${deployedURL},
        'PENDING'
      )
    `

    projectCreated = true

    // 15. Upload original ZIP to S3
    await s3.send(
      new PutObjectCommand({
        Bucket: BUCKET,
        Key: fileKey,
        Body: buffer,
        ContentType: "application/zip",
      })
    )

    uploadedKeys.push(fileKey)

    // 16. Upload normalized website files
    let totalSize = 0
    let fileCount = 0

    for (const file of normalizedFiles) {
      const { entry, path } = file

      // Check expected uncompressed size
      const expectedSize = Number(entry.uncompressedSize)

      if (
        !Number.isFinite(expectedSize) ||
        expectedSize < 0 ||
        expectedSize > MAX_UNCOMPRESSED_SIZE ||
        totalSize + expectedSize > MAX_UNCOMPRESSED_SIZE
      ) {
        throw new Error(
          "Extracted project exceeds allowed size"
        )
      }

      // Check file count
      if (fileCount >= MAX_FILES) {
        throw new Error("Too many files in project")
      }

      // Extract file buffer
      const fileBuffer = await entry.buffer()

      totalSize += fileBuffer.length
      fileCount++

      if (totalSize > MAX_UNCOMPRESSED_SIZE) {
        throw new Error(
          "Extracted project exceeds allowed size"
        )
      }

      // S3 key with normalized path
      const extractedFileKey = `${projectPrefix}${path}`

      // Detect MIME type
      const contentType =
        mime.lookup(path) || "application/octet-stream"

      // Upload extracted file
      await s3.send(
        new PutObjectCommand({
          Bucket: BUCKET,
          Key: extractedFileKey,
          Body: fileBuffer,
          ContentType: contentType,
        })
      )

      uploadedKeys.push(extractedFileKey)
    }

    // 17. Update project status
    await sql`
      UPDATE projects
      SET status = 'DEPLOYED'
      WHERE id = ${projectId}
    `

    // 18. Return success
    return NextResponse.json(
      {
        success: true,
        message: "Project extracted and uploaded successfully",

        data: {
          id: projectId,
          name: projectName,
          slug: projectSlug,
          status: "DEPLOYED",

          totalFiles: fileCount,
          totalSize,

          fileKey,
          extractedPrefix: projectPrefix,
          deployedURL,
        },
      },
      { status: 201 }
    )

  } catch (error) {
    console.error("Project upload error:", error)

    // 19. Cleanup uploaded S3 objects
    if (uploadedKeys.length > 0 && BUCKET) {
      try {
        for (
          let i = 0;
          i < uploadedKeys.length;
          i += 1000
        ) {
          const keys = uploadedKeys.slice(i, i + 1000)

          await s3.send(
            new DeleteObjectsCommand({
              Bucket: BUCKET,
              Delete: {
                Objects: keys.map(Key => ({ Key })),
                Quiet: true,
              },
            })
          )
        }
      } catch (cleanupError) {
        console.error(
          "S3 cleanup error:",
          cleanupError
        )
      }
    }

    // 20. Mark project as failed
    if (projectCreated && projectId) {
      try {
        await sql`
          UPDATE projects
          SET status = 'FAILED'
          WHERE id = ${projectId}
        `
      } catch (dbError) {
        console.error(
          "Project status update error:",
          dbError
        )
      }
    }

    // 21. Handle duplicate slug
    if (error.code === "23505") {
      return NextResponse.json(
        {
          success: false,
          message: "A project with this slug already exists",
        },
        { status: 409 }
      )
    }

    // 22. Return error
    return NextResponse.json(
      {
        success: false,
        message:
          error.message || "Failed to upload project",
      },
      { status: 500 }
    )
  }
}
