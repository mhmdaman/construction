"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  XAxis,
  YAxis,
} from "recharts";

type ReportsPerDay = {
  date: string;
  count: number;
};

type StatusBreakdown = {
  status: string;
  count: number;
};

const statusColors: Record<string, string> = {
  APPROVED: "#ffffff",
  SUBMITTED: "#888888",
  REJECTED: "#555555",
  DRAFT: "#333333",
};

export function DashboardCharts({
  reportsPerDay,
  statusBreakdown,
}: {
  reportsPerDay: ReportsPerDay[];
  statusBreakdown: StatusBreakdown[];
}) {
  const dayData = reportsPerDay.map((item) => ({
    day: new Date(item.date).toLocaleDateString("en-US", { weekday: "short" }),
    count: item.count,
  }));

  return (
    <div className="grid gap-4 xl:grid-cols-3">
      <section className="border border-[#222] bg-[#111] p-4 xl:col-span-2">
        <h2 className="mb-4 text-xs uppercase tracking-widest text-[#666]">
          SUBMISSIONS - LAST 7 DAYS
        </h2>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={dayData}>
              <CartesianGrid stroke="#1a1a1a" vertical={false} />
              <XAxis dataKey="day" tick={{ fill: "#666", fontSize: 12 }} axisLine={{ stroke: "#222" }} />
              <YAxis tick={{ fill: "#666", fontSize: 12 }} axisLine={{ stroke: "#222" }} />
              <Bar dataKey="count" fill="#ffffff" background={{ fill: "#0a0a0a" }} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>
      <section className="border border-[#222] bg-[#111] p-4">
        <h2 className="mb-4 text-xs uppercase tracking-widest text-[#666]">
          STATUS BREAKDOWN
        </h2>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={statusBreakdown} dataKey="count" nameKey="status" outerRadius={88}>
                {statusBreakdown.map((entry) => (
                  <Cell key={entry.status} fill={statusColors[entry.status] ?? "#333333"} />
                ))}
              </Pie>
              <Legend
                formatter={(value) => (
                  <span className="text-xs uppercase tracking-widest text-[#666]">{value}</span>
                )}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </section>
    </div>
  );
}

