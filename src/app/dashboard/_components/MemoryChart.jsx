
"use client"
import React from 'react'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from "recharts";

const data = [
  { time: "10:00 AM", bandwidth: 120 },
  { time: "10:05 AM", bandwidth: 180 },
  { time: "10:10 AM", bandwidth: 150 },
  { time: "10:15 AM", bandwidth: 240 },
  { time: "10:20 AM", bandwidth: 210 },
  { time: "10:25 AM", bandwidth: 320 },
  { time: "10:30 AM", bandwidth: 280 },
  { time: "10:35 AM", bandwidth: 390 },
  { time: "10:40 AM", bandwidth: 340 },
  { time: "10:45 AM", bandwidth: 260 },
];

const MemoryChart = () => {
  return (
    <div className="w-full rounded-md bg-white p-5">
      <div className="h-[200px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid stroke="#303735" strokeDasharray="3 3" vertical={false} />

            <XAxis
              dataKey="time"
              stroke="#777"
              tick={{ fill: "#999", fontSize: 12 }}
              axisLine={false}
              tickLine={false}
            />

            <YAxis
              domain={[0, 'auto']}
              tickFormatter={(value) => `${value} MB`}
              stroke="#777"
              tick={{ fill: "#999", fontSize: 12 }}
              axisLine={false}
              tickLine={false}
            />

            <Tooltip
              wrapperStyle={{ outline: "none" }}
              contentStyle={{
                backgroundColor: "#fff",
                borderRadius: "8px",
                color: "#000"
              }}
              formatter={(value) => [`${value} MB`, "Bandwidth"]}
            />

            <Line
              type="monotone"
              dataKey="bandwidth"
              stroke="#22C55E"
              strokeWidth={2.5}
              dot={false}
              activeDot={{
                r: 5,
                fill: "#22C55E",
                stroke: "#fff",
                strokeWidth: 2
              }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}

export default MemoryChart
