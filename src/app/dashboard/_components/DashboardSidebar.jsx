"use client"
import React from 'react'
import Link from 'next/link'
import { LayoutDashboard, Activity, Plus, LogOut } from 'lucide-react'
import { usePathname } from 'next/navigation'

const pageLinks = [
    {
        title: "Dashboard",
        link: "/dashboard",
        icon: <LayoutDashboard />,
    }, {
        title: "Health Check",
        link: "/dashboard/health-check",
        icon: <Activity />,
    }, {
        title: "Apps",
        link: "/dashboard/apps",
        icon: <Plus />,
    },
    {
        title: "Log out",
        link: "/dashboard/logout",
        icon: <LogOut />,
    },
]

const DashboardSidebar = () => {
    const path = usePathname()
    console.log(path)
    return (
        <div className='h-screen bg-[#0F1110] w-70 '>
            <div className="border-b  border-gray-800">
                <div className="flex flex-col py-3 px-5">
                    <h5 className="text-white text-xl font-semibold">
                        CloudOps
                    </h5>
                    <span className="text-gray-400 text-xs">
                        Infrastructure management
                    </span>
                </div>
            </div>
            <ul className='mt-3 p-4'>
                {
                    pageLinks.map((pageLink, index) => (
                        <li key={index} className='py-1'>
                            <Link href={pageLink.link} className={` ${path === pageLink.link ? "bg-[#1AD183] text-[#0F1110]!" : ""} flex gap-3 text-sm items-center py-2.5 px-3 rounded-md hover:bg-[#1AD183] hover:text-[#0F1110] text-gray-300 transition-all`}>
                                {pageLink.icon}
                                {pageLink.title}
                            </Link>
                        </li>
                    ))
                }
            </ul>
        </div>
    )
}

export default DashboardSidebar
