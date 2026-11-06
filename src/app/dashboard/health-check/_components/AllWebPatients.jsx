
"use client"

import React, { useEffect, useState } from "react"
import { toast } from "sonner"
import {
    Loader2,
    Globe,
    RefreshCw,
    CheckCircle2,
    XCircle,
    Clock,
} from "lucide-react"
import { Button } from "@/components/ui/button"

const AllWebPatients = () => {
    const [websites, setWebsites] = useState([])
    const [loading, setLoading] = useState(true)

    const fetchWebsites = async () => {
        try {
            setLoading(true)

            const response = await fetch("/api/health-check", {
                cache: "no-store",
            })

            const result = await response.json()

            if (!response.ok) {
                throw new Error(result.message || "Failed to fetch websites.")
            }

            setWebsites(result.data || [])

        } catch (error) {
            toast.error(error.message || "Something went wrong.")
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchWebsites()
    }, [])

    const getAppName = (url) => {
        try {
            return new URL(url).hostname.replace(/^www\./, "")
        } catch {
            return url
        }
    }

    const formatDate = (date) => {
        if (!date) return "Never"

        return new Date(date).toLocaleString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        })
    }

    const getStatus = (status) => {
        switch (status) {
            case "UP":
                return {
                    label: "UP",
                    className: "bg-green-100 text-green-700",
                    icon: CheckCircle2,
                }

            case "DOWN":
                return {
                    label: "DOWN",
                    className: "bg-red-100 text-red-700",
                    icon: XCircle,
                }

            default:
                return {
                    label: "UNKNOWN",
                    className: "bg-yellow-100 text-yellow-700",
                    icon: Clock,
                }
        }
    }

    const upCount = websites.filter(
        (website) => website.status === "UP"
    ).length

    const downCount = websites.filter(
        (website) => website.status === "DOWN"
    ).length

    const unknownCount = websites.filter(
        (website) => !["UP", "DOWN"].includes(website.status)
    ).length

    return (
        <div className="w-full flex flex-col lg:flex-row gap-4 mt-5">

            {/* Table Section */}
            <div className="w-full lg:w-[75%] bg-white p-3 rounded-sm shadow-md shadow-gray-200 overflow-x-auto">

                <div className="flex justify-between items-center mb-4">
                    <h4 className="font-semibold text-base">
                        Registered Websites
                    </h4>

                    <Button
                        variant="outline"
                        size="sm"
                        onClick={fetchWebsites}
                        disabled={loading}
                    >
                        <RefreshCw
                            className={`size-4 ${loading ? "animate-spin" : ""}`}
                        />
                        Refresh
                    </Button>
                </div>

                <table className="w-full text-left border-collapse">

                    <thead className="text-sm text-[#0F1110] border-b">
                        <tr>
                            <th className="p-3">Website</th>
                            <th className="p-3">Website URL</th>
                            <th className="p-3">Response Time</th>
                            <th className="p-3">HTTP</th>
                            <th className="p-3">Last Checked</th>
                            <th className="p-3">Status</th>
                        </tr>
                    </thead>

                    <tbody className="text-sm">

                        {loading ? (
                            <tr>
                                <td colSpan={6} className="p-8 text-center">
                                    <Loader2 className="size-5 animate-spin mx-auto mb-2" />
                                    <span className="text-gray-500">
                                        Loading websites...
                                    </span>
                                </td>
                            </tr>
                        ) : websites.length === 0 ? (
                            <tr>
                                <td colSpan={6} className="p-8 text-center text-gray-500">
                                    No websites registered yet.
                                </td>
                            </tr>
                        ) : (
                            websites.map((website) => {
                                const status = getStatus(website.status)
                                const StatusIcon = status.icon

                                return (
                                    <tr
                                        key={website.id}
                                        className="border-b hover:bg-gray-50 transition-colors"
                                    >
                                        <td className="p-3 font-medium whitespace-nowrap">
                                            {getAppName(website.website_url)}
                                        </td>

                                        <td className="p-3 min-w-[180px]">
                                            <a
                                                href={website.website_url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="text-blue-600 hover:underline break-all"
                                            >
                                                {website.website_url}
                                            </a>
                                        </td>

                                        <td className="p-3 whitespace-nowrap">
                                            {website.response_time != null
                                                ? `${website.response_time} ms`
                                                : "N/A"}
                                        </td>

                                        <td className="p-3">
                                            {website.http_status ?? "N/A"}
                                        </td>

                                        <td className="p-3 whitespace-nowrap text-gray-600">
                                            {formatDate(website.last_checked)}
                                        </td>

                                        <td className="p-3">
                                            <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${status.className}`}>
                                                <StatusIcon className="size-3" />
                                                {status.label}
                                            </span>
                                        </td>
                                    </tr>
                                )
                            })
                        )}

                    </tbody>
                </table>
            </div>

            {/* Sidebar */}
            <div className="w-full lg:w-[25%] bg-white p-4 rounded-sm shadow-md shadow-gray-200">

                <h4 className="font-semibold text-base mb-4">
                    Website Overview
                </h4>

                <div className="flex items-center gap-3 mb-5">
                    <div className="p-3 bg-gray-100 rounded-md">
                        <Globe className="size-5 text-gray-700" />
                    </div>

                    <div>
                        <p className="text-sm text-gray-500">
                            Total Websites
                        </p>

                        <h3 className="text-2xl font-semibold">
                            {loading ? "..." : websites.length}
                        </h3>
                    </div>
                </div>

                <div className="space-y-4">

                    <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-600 flex items-center gap-2">
                            <CheckCircle2 className="size-4 text-green-600" />
                            Websites UP
                        </span>
                        <span className="font-semibold">{loading ? "..." : upCount}</span>
                    </div>

                    <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-600 flex items-center gap-2">
                            <XCircle className="size-4 text-red-600" />
                            Websites DOWN
                        </span>
                        <span className="font-semibold">{loading ? "..." : downCount}</span>
                    </div>

                    <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-600 flex items-center gap-2">
                            <Clock className="size-4 text-yellow-600" />
                            Not Checked
                        </span>
                        <span className="font-semibold">{loading ? "..." : unknownCount}</span>
                    </div>

                </div>

            </div>

        </div>
    )
}

export default AllWebPatients
