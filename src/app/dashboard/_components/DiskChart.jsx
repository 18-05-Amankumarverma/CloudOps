
"use client"
import React from 'react'
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const data = [
  { name: "Used", value: 32, color: "#EAB308" },
  { name: "Available", value: 68, color: "#000" },
];

/*

One important distinction: S3 doesn't provide a fixed storage capacity for your bucket by default. So, for a real dashboard, calculate the percentage against a storage quota that your platform defines for each user.

For example, if a user has a 1 GB storage limit and has used 320 MB, the chart shows 32%.
*/

const DiskChart = () => {
  return (
    <div className="w-full rounded-md bg-white p-5">
      <div className="justify-between items-start">
        <div className="h-[200px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={65}
                outerRadius={100}
                paddingAngle={3}
                dataKey="value"
                nameKey="name"
              >
                {data.map((entry, index) => (
                  <Cell key={index} fill={entry.color} />
                ))}
              </Pie>

              <Tooltip
                wrapperStyle={{ outline: "none" }}
                contentStyle={{
                  backgroundColor: "#fff",
                  borderRadius: "8px",
                  color: "#000",
                }}
                formatter={(value, name) => [`${value}%`, name]}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}

export default DiskChart
