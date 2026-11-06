"use client"
import React from 'react'
import CPUChart from './CPUChart'
import MemoryChart from "./MemoryChart";
import DiskChart from "./DiskChart";
import NetworkChart from "./NetworkChart";

const performances = [
    {
        name: "CPU Usage",
        chart: <CPUChart />,
        description: "Processor utilization over time"
    },
    {
        name: "Memory Usage",
        chart: <MemoryChart />,
        description: "Memory utilization over time"
    },
    {
        name: "Disk Usage",
        chart: <DiskChart />,
        description: "Disk utilization over time"
    },
    {
        name: "Network Usage",
        chart: <NetworkChart />,
        description: "Incoming and outgoing network traffic"
    },
];

const Statistics = () => {
    return (
        <div className='flex gap-4 mt-4'>
            {
                performances.map((performance, index) => (
                    <div className='bg-white rounded-sm w-[33%]' key={index}>
                        <div className='border-b border-gray-300 p-2'>
                            <h5 className='border-b-gray-800'>{performance.name}</h5>
                        <p className='text-xs'>{performance.description}</p>
                        </div>
                        {performance.chart}
                    </div>
                ))
            }
            <div>
            </div>
        </div>
    )
}

export default Statistics
