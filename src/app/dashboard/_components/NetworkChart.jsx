
"use client"
import React from 'react'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from "recharts";

const data = [
  { time: "10:00 AM", success: 120, clientError: 5, serverError: 1 },
  { time: "10:05 AM", success: 180, clientError: 8, serverError: 2 },
  { time: "10:10 AM", success: 150, clientError: 6, serverError: 1 },
  { time: "10:15 AM", success: 240, clientError: 10, serverError: 3 },
  { time: "10:20 AM", success: 210, clientError: 7, serverError: 2 },
  { time: "10:25 AM", success: 320, clientError: 12, serverError: 4 },
  { time: "10:30 AM", success: 280, clientError: 9, serverError: 2 },
  { time: "10:35 AM", success: 390, clientError: 15, serverError: 5 },
  { time: "10:40 AM", success: 340, clientError: 11, serverError: 3 },
  { time: "10:45 AM", success: 260, clientError: 8, serverError: 1 },
];

const NetworkChart = () => {
  return (
    <div className="w-full rounded-md bg-white p-5">
      <div className="h-[200px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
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
              tick={{ fill: "#999", fontSize: 12 }}
              stroke="#777"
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
              formatter={(value, name) => [
                `${value} requests`,
                name === "success"
                  ? "Successful (2xx)"
                  : name === "clientError"
                  ? "Client Errors (4xx)"
                  : "Server Errors (5xx)"
              ]}
            />

            <Line
              type="monotone"
              dataKey="success"
              name="success"
              stroke="#22C55E"
              strokeWidth={2.5}
              dot={false}
              activeDot={{ r: 5 }}
            />

            <Line
              type="monotone"
              dataKey="clientError"
              name="clientError"
              stroke="#EAB308"
              strokeWidth={2.5}
              dot={false}
              activeDot={{ r: 5 }}
            />

            <Line
              type="monotone"
              dataKey="serverError"
              name="serverError"
              stroke="#EF4444"
              strokeWidth={2.5}
              dot={false}
              activeDot={{ r: 5 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}

export default NetworkChart
