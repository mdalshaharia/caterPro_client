"use client";

import {
  Bar,
  BarChart,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { MonthlyRevenueRow, StatusDistributionRow } from "@/lib/types";
import { formatBDT } from "@/lib/utils";

const STATUS_COLORS: Record<string, string> = {
  pending: "#f59e0b",
  confirmed: "#166534",
  preparation: "#0284c7",
  in_progress: "#7c3aed",
  completed: "#059669",
  rejected: "#dc2626",
  cancelled: "#78716c",
};

export function MonthlyRevenueChart({ data }: { data: MonthlyRevenueRow[] }) {
  if (data.length === 0) {
    return <p className="py-10 text-center text-sm text-stone-500">No revenue yet — payments will appear here.</p>;
  }
  return (
    <div className="h-64 w-full" role="img" aria-label="Monthly revenue chart">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: 8, bottom: 0 }}>
          <XAxis dataKey="month" tick={{ fontSize: 12 }} />
          <YAxis tick={{ fontSize: 12 }} tickFormatter={(v: number) => formatBDT(v)} width={72} />
          <Tooltip formatter={(value) => [formatBDT(Number(value ?? 0)), "Revenue"]} />
          <Bar dataKey="revenue" fill="#166534" radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function StatusDistributionChart({ data }: { data: StatusDistributionRow[] }) {
  if (data.length === 0) {
    return <p className="py-10 text-center text-sm text-stone-500">No bookings yet.</p>;
  }
  return (
    <div className="h-64 w-full" role="img" aria-label="Booking status distribution chart">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            dataKey="count"
            nameKey="status"
            innerRadius={55}
            outerRadius={85}
            paddingAngle={2}
          >
            {data.map((row) => (
              <Cell key={row.status} fill={STATUS_COLORS[row.status] ?? "#78716c"} />
            ))}
          </Pie>
          <Tooltip />
          <Legend formatter={(value: string) => value.replace("_", " ")} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
