
"use client"

import React, { useEffect, useState } from "react"
import {
  SquareArrowOutUpRight,
  Loader2,
  Copy,
  Check,
  ExternalLink,
} from "lucide-react"

import { toast } from "sonner"
import Statistics from "./_components/Statistics"
import Header from "./_components/Header"
import { ProjectAddForm } from "./_components/ProjectAddForm"

const Dashboard = () => {
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [copiedId, setCopiedId] = useState(null)

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        setLoading(true)
        setError("")

        const response = await fetch("/api/project")
        const result = await response.json()

        if (!response.ok) {
          throw new Error(result.message || "Failed to fetch projects")
        }

        setProjects(result.data || [])
      } catch (err) {
        console.error("Projects fetch error:", err)
        setError(err.message || "Something went wrong")
      } finally {
        setLoading(false)
      }
    }

    fetchProjects()
  }, [])

  const getStatusStyle = (status) => {
    switch (status?.toLowerCase()) {
      case "deployed":
        return "bg-green-100 text-green-700"

      case "processing":
      case "deploying":
        return "bg-blue-100 text-blue-700"

      case "pending":
        return "bg-yellow-100 text-yellow-700"

      case "failed":
        return "bg-red-100 text-red-700"

      default:
        return "bg-gray-100 text-gray-700"
    }
  }

  const copyURL = async (url, projectId) => {
    if (!url) {
      toast.error("Deployment URL not available")
      return
    }

    try {
      await navigator.clipboard.writeText(url)

      setCopiedId(projectId)
      toast.success("Deployment URL copied!")

      setTimeout(() => {
        setCopiedId(null)
      }, 2000)
    } catch (err) {
      console.error("Copy URL error:", err)
      toast.error("Failed to copy URL")
    }
  }

  return (
    <div className="p-5 w-full">
      <Header FormToRender={<ProjectAddForm/>} FormTitle={" Add New Project"} FormDescription={"                Upload your project ZIP file to create a new application and get it ready for hosting on CloudOps."}/>

      <div>
        <Statistics />
      </div>

      <div className="w-full flex gap-4 mt-5">

        {/* Table Section */}
        <div className="w-full lg:w-[70%] bg-white p-3 rounded-sm shadow-md shadow-gray-200 overflow-x-auto">
          <h4 className="text-lg font-semibold text-[#0F1110] mb-3 px-1">
            Hosted Projects
          </h4>          <table className="w-full text-left border-collapse">

            <thead className="text-sm text-[#0F1110] border-b">
              <tr>
                <th className="p-3">App Name</th>
                <th className="p-3">Slug</th>
                <th className="p-3">Deployed URL</th>
                <th className="p-3">Created At</th>
                <th className="p-3">Status</th>
              </tr>
            </thead>

            <tbody className="text-sm">

              {/* Loading State */}
              {loading && (
                <tr>
                  <td colSpan="5" className="text-center p-8">
                    <div className="flex justify-center items-center gap-2 text-gray-500">
                      <Loader2 className="animate-spin" size={18} />
                      Loading projects...
                    </div>
                  </td>
                </tr>
              )}

              {/* Error State */}
              {!loading && error && (
                <tr>
                  <td colSpan="5" className="text-center p-8 text-red-500">
                    {error}
                  </td>
                </tr>
              )}

              {/* Empty State */}
              {!loading && !error && projects.length === 0 && (
                <tr>
                  <td colSpan="5" className="text-center p-8 text-gray-500">
                    No projects found. Create your first project!
                  </td>
                </tr>
              )}

              {/* Projects Data */}
              {!loading && !error && projects.map((project) => (
                <tr
                  key={project.id}
                  className="border-b hover:bg-gray-50 transition"
                >
                  {/* App Name */}
                  <td className="p-3 font-medium whitespace-nowrap">
                    {project.name}
                  </td>

                  {/* Slug */}
                  <td className="p-3 text-gray-600">
                    {project.slug}
                  </td>

                  {/* Deployed URL */}
                  <td className="p-3">
                    {project.deployed_url ? (
                      <div className="flex items-center gap-2 min-w-[230px]">

                        <a
                          href={project.deployed_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          title={project.deployed_url}
                          className="text-blue-600 hover:text-blue-800 flex items-center gap-1 max-w-[190px]"
                        >
                          <span className="truncate">
                            {project.deployed_url}
                          </span>
                          <ExternalLink size={13} className="shrink-0" />
                        </a>

                        <button
                          type="button"
                          onClick={() => copyURL(project.deployed_url, project.id)}
                          title="Copy deployment URL"
                          aria-label="Copy deployment URL"
                          className="p-1.5 rounded-md text-gray-500 hover:text-black hover:bg-gray-100 transition"
                        >
                          {copiedId === project.id ? (
                            <Check size={16} className="text-green-600" />
                          ) : (
                            <Copy size={16} />
                          )}
                        </button>

                      </div>
                    ) : (
                      <span className="text-gray-400">Not available</span>
                    )}
                  </td>

                  {/* Created At */}
                  <td className="p-3 text-gray-600 whitespace-nowrap">
                    {new Date(project.created_at).toLocaleDateString("en-IN", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    })}
                  </td>

                  {/* Status */}
                  <td className="p-3">
                    <span
                      className={`px-2.5 py-1 rounded-sm text-xs font-medium whitespace-nowrap ${getStatusStyle(project.status)}`}
                    >
                      {project.status}
                    </span>
                  </td>
                </tr>
              ))}

            </tbody>
          </table>
        </div>

        {/* Sidebar Section */}
        <div className="hidden lg:block w-[30%] bg-white p-3 rounded-sm shadow-md shadow-gray-200">
          {/* Add sidebar content here */}
        </div>

      </div>
    </div>
  )
}

export default Dashboard
