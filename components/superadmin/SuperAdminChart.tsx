"use client";

import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

type ReportsChartPoint = {
  month: string;
  count: number;
};

export function ReportsLineChart({ data }: { data: ReportsChartPoint[] }) {
  return (
    <section className="border border-[#222] bg-[#111] p-4">
      <h2 className="mb-4 text-xs uppercase tracking-widest text-[#666]">
        REPORTS — LAST 6 MONTHS
      </h2>
      <div className="h-72">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data}>
            <CartesianGrid stroke="#1a1a1a" vertical={false} />
            <XAxis
              dataKey="month"
              stroke="#666"
              tick={{ fill: "#666", fontSize: 12 }}
              tickLine={false}
              axisLine={{ stroke: "#222" }}
            />
            <YAxis
              stroke="#666"
              allowDecimals={false}
              tick={{ fill: "#666", fontSize: 12 }}
              tickLine={false}
              axisLine={{ stroke: "#222" }}
            />
            <Tooltip
              cursor={{ stroke: "#333" }}
              contentStyle={{
                background: "#0a0a0a",
                border: "1px solid #222",
                borderRadius: 0,
                color: "#ccc",
              }}
              labelStyle={{ color: "#fff" }}
            />
            <Line
              type="monotone"
              dataKey="count"
              stroke="#ffffff"
              strokeWidth={2}
              dot={{ fill: "#ffffff", r: 3 }}
              activeDot={{ fill: "#ffffff", r: 4 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
