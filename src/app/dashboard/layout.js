"use client"
import React from 'react'
import DashboardSidebar from './_components/DashboardSidebar'
import SyncUser from './_components/SyncUser'
import { Toaster } from 'sonner'

const Layout = ({ children }) => {
   
    return (
        <div className='flex h-full w-screen'>
            <Toaster position="top-center" />
            <DashboardSidebar/>
            <div className='w-full'>
                {/* sync user to database */}
                <SyncUser/>
                {children}
            </div>
        </div>
    )
}

export default Layout
