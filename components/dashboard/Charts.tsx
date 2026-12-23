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

/** §7.8 chart palette — status tokens from globals.css (ink at 60% via --muted axis). */
const STATUS_COLORS: Record<string, string> = {
  pending: "#b7791f",
  confirmed: "#2f6f8f",
  preparation: "#7a5ba8",
  in_progress: "#a34724",
  completed: "#4f5b3a",
  rejected: "#b3382c",
  cancelled: "#6b6b6b",
};

const ACCENT = "#523d2d";
const INK_2 = "#4a433a";
const MUTED = "#6e6557"; // matches --muted token (§10 contrast-verified)
const LINE = "#ddd4c3";
const TOOLTIP_STYLE = {
  backgroundColor: "#fbf8f2",
  border: `1px solid ${LINE}`,
  borderRadius: 8,
  fontSize: 12,
  color: INK_2,
};

const MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "2026-12" -> "Dec 2026" (falls back to the raw value when unparsable). */
function formatMonth(v: string): string {
  const [y, m] = v.split("-").map(Number);
  return y && m >= 1 && m <= 12 ? `${MONTH_NAMES[m - 1]} ${y}` : v;
}

export function MonthlyRevenueChart({ data }: { data: MonthlyRevenueRow[] }) {
  if (data.length === 0) {
    return <p className="py-10 text-center text-sm text-muted">No revenue yet — payments will appear here.</p>;
  }
  return (
    <div className="h-64 w-full" role="img" aria-label="Monthly revenue chart">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: 8, bottom: 0 }}>
          <XAxis dataKey="month" tick={{ fontSize: 12, fill: MUTED }} axisLine={{ stroke: LINE }} tickLine={false} tickFormatter={(v: string) => formatMonth(v)} />
          <YAxis
            tick={{ fontSize: 12, fill: MUTED }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v: number) => formatBDT(v)}
            width={72}
          />
          <Tooltip
            contentStyle={TOOLTIP_STYLE}
            formatter={(value) => [formatBDT(Number(value ?? 0)), "Revenue"]}
            labelFormatter={(label) => formatMonth(String(label))}
          />
          <Bar dataKey="revenue" fill={ACCENT} radius={[4, 4, 0, 0]} maxBarSize={48} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function StatusDistributionChart({ data }: { data: StatusDistributionRow[] }) {
  if (data.length === 0) {
    return <p className="py-10 text-center text-sm text-muted">No bookings yet.</p>;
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
          <Tooltip contentStyle={TOOLTIP_STYLE} />
          <Legend wrapperStyle={{ fontSize: 12 }} formatter={(value: string) => value.replace("_", " ")} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
