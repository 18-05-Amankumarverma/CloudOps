
"use client"
import React from 'react'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const data = [
  { time: "10:00 AM", requests: 120 },
  { time: "10:05 AM", requests: 180 },
  { time: "10:10 AM", requests: 150 },
  { time: "10:15 AM", requests: 240 },
  { time: "10:20 AM", requests: 210 },
  { time: "10:25 AM", requests: 320 },
  { time: "10:30 AM", requests: 280 },
  { time: "10:35 AM", requests: 390 },
  { time: "10:40 AM", requests: 340 },
  { time: "10:45 AM", requests: 260 },
];

const CPUChart = () => {
  return (
    <div className="w-full rounded-md bg-white p-5">
      <div className="h-[200px] w-full outline-none">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={data}
            margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
          >
            <CartesianGrid
              stroke="#303735"
              strokeDasharray="3 3"
              vertical={false}
            />

            <XAxis
              dataKey="time"
              stroke="#777"
              tick={{ fill: "#999", fontSize: 12 }}
              axisLine={false}
              tickLine={false}
            />

            <YAxis
              domain={[0, 'auto']}
              tickFormatter={(value) => value}
              stroke="#777"
              tick={{ fill: "#999", fontSize: 12 }}
              axisLine={false}
              tickLine={false}
            />

            <Tooltip
              wrapperStyle={{ outline: "none" }}
              contentStyle={{
                backgroundColor: "#fff",
                // border: "1px solid #37413d",
                borderRadius: "8px",
                color: "#000",
              }}
              formatter={(value) => [`${value} requests`, "Website Requests"]}
            />

            <Line
              type="monotone"
              dataKey="requests"
              stroke="#1AD183"
              strokeWidth={2.5}
              dot={false}
              activeDot={{
                r: 5,
                fill: "#1AD183",
                stroke: "#fff",
                strokeWidth: 2,
              }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}

export default CPUChart
